import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { getSupabaseFresco } from "@/lib/supabase/server";
import { obtenerProductosFrescos } from "@/features/catalogo/servidor";
import { aProductoCarrito } from "@/lib/producto";
import { Producto } from "@/lib/supabase/types";
import { formatearPrecio } from "@/lib/formato";
import { calcularTotales } from "@/features/checkout/totales";
import { GUARDAR_DATOS_CLIENTE_EN_PEDIDO, PEDIDO_MINIMO } from "@/features/checkout/config";
import {
  DatosCliente,
  limpiarDatosCliente,
  validarDatosCliente,
} from "@/features/checkout/validacion";
import { LineaPedido, PedidoError, PedidoOk } from "@/features/checkout/tipos";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_LINEAS = 60;
const MAX_CANTIDAD_POR_LINEA = 99;

// ---- Limitador básico de pedidos por IP ----
// Frena el spam más simple. Vive en la memoria de cada instancia del servidor,
// así que en Vercel es una ayuda parcial, no una garantía (cuando actives RLS
// y quieras más protección, el siguiente paso es un limitador con Upstash/Redis
// o un captcha como Cloudflare Turnstile).
const VENTANA_MS = 10 * 60 * 1000;
const MAX_PEDIDOS_POR_VENTANA = 6;
const intentos = new Map<string, number[]>();

function excedeLimite(ip: string): boolean {
  const ahora = Date.now();
  const recientes = (intentos.get(ip) ?? []).filter((t) => ahora - t < VENTANA_MS);

  if (recientes.length >= MAX_PEDIDOS_POR_VENTANA) {
    intentos.set(ip, recientes);
    return true;
  }

  recientes.push(ahora);
  intentos.set(ip, recientes);

  if (intentos.size > 5000) {
    for (const [clave, marcas] of intentos) {
      if (marcas.every((t) => ahora - t >= VENTANA_MS)) intentos.delete(clave);
    }
  }
  return false;
}

function error(
  status: number,
  codigo: PedidoError["codigo"],
  mensaje: string,
  extra: Partial<PedidoError> = {}
) {
  const cuerpo: PedidoError = { ok: false, codigo, error: mensaje, ...extra };
  return NextResponse.json(cuerpo, { status });
}

function leerItems(bruto: unknown): { id: number; cantidad: number }[] | null {
  if (!Array.isArray(bruto) || bruto.length === 0 || bruto.length > MAX_LINEAS) return null;

  const acumulado = new Map<number, number>();
  for (const x of bruto) {
    if (typeof x !== "object" || x === null) return null;
    const id = Number((x as { id?: unknown }).id);
    const cantidad = Number((x as { cantidad?: unknown }).cantidad);
    if (!Number.isInteger(id) || id <= 0) return null;
    if (!Number.isInteger(cantidad) || cantidad <= 0 || cantidad > MAX_CANTIDAD_POR_LINEA) return null;
    acumulado.set(id, (acumulado.get(id) ?? 0) + cantidad);
  }
  return Array.from(acumulado, ([id, cantidad]) => ({ id, cantidad }));
}

function leerCliente(bruto: unknown): DatosCliente {
  const c = (typeof bruto === "object" && bruto !== null ? bruto : {}) as Record<string, unknown>;
  const texto = (v: unknown) => (typeof v === "string" ? v : "");
  return limpiarDatosCliente({
    nombre: texto(c.nombre),
    telefono: texto(c.telefono),
    direccion: texto(c.direccion),
    notas: texto(c.notas),
  });
}

function generarNumeroPedido(): string {
  return `V-${Date.now().toString(36).toUpperCase()}${randomBytes(2).toString("hex").toUpperCase()}`;
}

function esErrorDeColumna(e: { code?: string; message: string }): boolean {
  return e.code === "PGRST204" || e.code === "42703" || /column/i.test(e.message);
}

export async function POST(request: Request) {
  let cuerpo: Record<string, unknown>;
  try {
    cuerpo = (await request.json()) as Record<string, unknown>;
  } catch {
    return error(400, "DATOS", "Solicitud inválida.");
  }

  // Campo trampa: un humano nunca lo ve ni lo llena; los bots de spam sí.
  // Se responde "todo bien" sin guardar nada para no darles pistas.
  if (typeof cuerpo.website === "string" && cuerpo.website.trim() !== "") {
    return NextResponse.json({ ok: true, numeroPedido: "V-OK", subtotal: 0, domicilio: 0, total: 0, lineas: [] });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "desconocida";
  if (excedeLimite(ip)) {
    return error(429, "LIMITE", "Hiciste varios pedidos seguidos. Espera unos minutos e inténtalo de nuevo.");
  }

  const items = leerItems(cuerpo.items);
  if (!items) return error(400, "DATOS", "El carrito está vacío o tiene datos inválidos.");

  const cliente = leerCliente(cuerpo.cliente);
  const errores = validarDatosCliente(cliente);
  if (Object.keys(errores).length > 0) {
    return error(400, "DATOS", "Revisa tus datos de entrega.", { campos: errores });
  }

  // Precios y stock reales, leídos ahora mismo de la base de datos.
  let productos: Producto[];
  try {
    productos = await obtenerProductosFrescos(items.map((i) => i.id));
  } catch (e) {
    console.error("Error leyendo productos para el pedido:", e);
    return error(500, "SERVIDOR", "No pudimos validar tu pedido en este momento.");
  }
  const porId = new Map(productos.map((p) => [Number(p.id), p]));
  const actuales = productos.map(aProductoCarrito);

  const lineas: LineaPedido[] = [];
  const filasItems: { product_id: number; quantity: number; name: string }[] = [];
  const problemas: string[] = [];
  let subtotal = 0;

  for (const { id, cantidad } of items) {
    const p = porId.get(id);
    if (!p || p.stock <= 0) {
      problemas.push(`${p?.nombre ?? "Un producto"} ya no está disponible.`);
      continue;
    }
    if (cantidad > p.stock) {
      problemas.push(`De ${p.nombre} solo quedan ${p.stock}.`);
      continue;
    }
    subtotal += p.precio * cantidad;
    lineas.push({ nombre: p.nombre, cantidad, precio: p.precio });
    filasItems.push({ product_id: id, quantity: cantidad, name: p.nombre });
  }

  if (problemas.length > 0) {
    return error(409, "CAMBIOS", `Actualizamos tu carrito: ${problemas.join(" ")}`, {
      productos: actuales,
    });
  }

  const totales = calcularTotales(subtotal);

  // Si el total que vio el cliente no coincide con el real (cambió un precio
  // mientras compraba), se le avisa y confirma de nuevo con los precios vigentes.
  const totalEsperado = Number(cuerpo.totalEsperado);
  if (Number.isFinite(totalEsperado) && totalEsperado !== totales.total) {
    return error(
      409,
      "CAMBIOS",
      `Los precios cambiaron. El total ahora es ${formatearPrecio(totales.total)}. Revisa y confirma de nuevo.`,
      { productos: actuales }
    );
  }

  if (totales.faltaParaMinimo > 0) {
    return error(400, "MINIMO", `El pedido mínimo es de ${formatearPrecio(PEDIDO_MINIMO)}.`);
  }

  const db = getSupabaseFresco();
  if (!db) return error(500, "SERVIDOR", "La tienda no está configurada para recibir pedidos.");

  const numeroPedido = generarNumeroPedido();

  // Forma que espera el POS de facturación: { product_id, quantity, name }
  const base = {
    order_number: numeroPedido,
    items: filasItems,
    subtotal: totales.subtotal,
    total: totales.total,
    status: "pending",
  };

  let fallo: { code?: string; message: string } | null;

  if (GUARDAR_DATOS_CLIENTE_EN_PEDIDO) {
    const { error: e1 } = await db.from("pending_orders").insert({
      ...base,
      customer_name: cliente.nombre,
      customer_phone: cliente.telefono,
      customer_address: cliente.direccion,
      notes: cliente.notas || null,
    });
    fallo = e1;

    // Si la tabla aún no tiene las columnas del cliente, guarda el pedido sin ellas.
    if (e1 && esErrorDeColumna(e1)) {
      console.warn(
        "pending_orders no tiene las columnas del cliente (customer_name, customer_phone, customer_address, notes). Guardando sin ellas."
      );
      const { error: e2 } = await db.from("pending_orders").insert(base);
      fallo = e2;
    }
  } else {
    const { error: e3 } = await db.from("pending_orders").insert(base);
    fallo = e3;
  }

  if (fallo) {
    console.error("Error creando pedido en Supabase:", fallo.message);
    return error(500, "SERVIDOR", "No pudimos registrar tu pedido.");
  }

  const respuesta: PedidoOk = {
    ok: true,
    numeroPedido,
    subtotal: totales.subtotal,
    domicilio: totales.domicilio,
    total: totales.total,
    lineas,
  };
  return NextResponse.json(respuesta);
}
