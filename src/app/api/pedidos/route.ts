import { NextResponse } from "next/server";
import { getSupabaseFresco } from "@/lib/supabase/server";
import { obtenerProductosFrescos } from "@/features/catalogo/servidor";
import { aProductoCarrito } from "@/lib/producto";
import { Producto, ProductoCarrito } from "@/lib/supabase/types";
import { formatearPrecio } from "@/lib/formato";
import { calcularTotales } from "@/features/checkout/totales";
import { GUARDAR_DATOS_CLIENTE_EN_PEDIDO, PEDIDO_MINIMO } from "@/features/checkout/config";
import {
  DatosCliente,
  limpiarDatosCliente,
  validarDatosCliente,
} from "@/features/checkout/validacion";
import { esNumeroPedidoValido, nuevoNumeroPedido } from "@/features/checkout/numero";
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

// Solo estos dos códigos significan "esa columna no existe" (PostgREST y Postgres).
// Antes se buscaba la palabra "column" en el mensaje, y un error distinto (por ejemplo un campo
// obligatorio vacío) también lo activaba y el pedido se guardaba sin los datos del cliente.
function esErrorDeColumna(e: { code?: string }): boolean {
  return e.code === "PGRST204" || e.code === "42703";
}

function esFuncionInexistente(e: { code?: string; message: string }): boolean {
  return e.code === "PGRST202" || e.code === "42883" || /could not find the function/i.test(e.message);
}

type FilaPedido = {
  order_number: string;
  items: { product_id: number; quantity: number; name: string; price?: number }[];
  subtotal: number;
  total: number;
};

// Arma la respuesta a partir de un pedido que YA estaba guardado (reintento del cliente).
function respuestaDesdePedido(fila: FilaPedido): PedidoOk {
  const subtotal = Number(fila.subtotal);
  const total = Number(fila.total);
  return {
    ok: true,
    numeroPedido: fila.order_number,
    subtotal,
    domicilio: Math.max(0, total - subtotal),
    total,
    lineas: (fila.items ?? []).map((i) => ({
      nombre: i.name,
      cantidad: Number(i.quantity),
      precio: Number(i.price ?? 0),
    })),
  };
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

  const items = leerItems(cuerpo.items);
  if (!items) return error(400, "DATOS", "El carrito está vacío o tiene datos inválidos.");

  let numeroPedido = esNumeroPedidoValido(cuerpo.numeroPedido) ? cuerpo.numeroPedido : nuevoNumeroPedido();
  const totalEsperadoCliente = Number(cuerpo.totalEsperado);

  // ¿Es el reintento de un pedido que ya quedó guardado? Se responde con ese mismo pedido,
  // sin validar stock otra vez (puede haber cambiado) y sin gastar el límite por IP.
  const dbPrevia = getSupabaseFresco();
  if (dbPrevia) {
    const { data: previo } = await dbPrevia
      .from("pending_orders")
      .select("order_number, items, subtotal, total")
      .eq("order_number", numeroPedido)
      .maybeSingle();
    if (previo) {
      if (!Number.isFinite(totalEsperadoCliente) || Number(previo.total) === totalEsperadoCliente) {
        return NextResponse.json(respuestaDesdePedido(previo as FilaPedido));
      }
      numeroPedido = nuevoNumeroPedido(); // mismo número pero otro contenido: es un pedido nuevo
    }
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "desconocida";
  if (excedeLimite(ip)) {
    return error(429, "LIMITE", "Hiciste varios pedidos seguidos. Espera unos minutos e inténtalo de nuevo.");
  }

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
  const filasItems: { product_id: number; quantity: number; name: string; price: number }[] = [];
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
    filasItems.push({ product_id: id, quantity: cantidad, name: p.nombre, price: p.precio });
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

  // Se guarda el precio de cada línea: el POS lo compara con el vigente al cobrar.
  const base = {
    order_number: numeroPedido,
    items: filasItems,
    subtotal: totales.subtotal,
    total: totales.total,
    status: "pending",
  };

  // Camino principal: web_create_order (SQL en el POS) hace TODO en una sola operación:
  // reserva el stock descontando lo apartado por otros pedidos, evita duplicados y confirma
  // que el precio siga vigente. Si aún no la instalaste, se usa el guardado directo de siempre.
  const { data: creado, error: eRpc } = await db.rpc("web_create_order", {
    p_order_number: numeroPedido,
    p_items: filasItems,
    p_subtotal: totales.subtotal,
    p_total: totales.total,
    p_customer: {
      name: cliente.nombre,
      phone: cliente.telefono,
      address: cliente.direccion,
      notes: cliente.notas,
    },
  });

  if (!eRpc) {
    const fila = (creado as { order: FilaPedido }).order;
    return NextResponse.json(respuestaDesdePedido(fila));
  }

  if (!esFuncionInexistente(eRpc)) {
    return await responderErrorRpc(eRpc.message, filasItems, actuales);
  }

  console.warn(
    "No existe web_create_order en Supabase: ejecuta supabase-pedidos-web.sql (viene en el repo del POS). Guardando sin reserva de stock."
  );
  const fallo = await guardarDirecto(db, base, cliente);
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

type Base = {
  order_number: string;
  items: { product_id: number; quantity: number; name: string; price: number }[];
  subtotal: number;
  total: number;
  status: string;
};

// Guardado sin la función SQL (instalaciones antiguas).
async function guardarDirecto(
  db: NonNullable<ReturnType<typeof getSupabaseFresco>>,
  base: Base,
  cliente: DatosCliente
): Promise<{ code?: string; message: string } | null> {
  if (!GUARDAR_DATOS_CLIENTE_EN_PEDIDO) {
    const { error: e } = await db.from("pending_orders").insert(base);
    return e;
  }

  const { error: e1 } = await db.from("pending_orders").insert({
    ...base,
    customer_name: cliente.nombre,
    customer_phone: cliente.telefono,
    customer_address: cliente.direccion,
    notes: cliente.notas || null,
  });
  if (!e1 || !esErrorDeColumna(e1)) return e1;

  console.error(
    "pending_orders no tiene las columnas del cliente (customer_name, customer_phone, customer_address, notes): el pedido " +
      base.order_number +
      " se guardó SIN los datos del cliente. Ejecuta supabase-pedidos-web.sql."
  );
  const { error: e2 } = await db.from("pending_orders").insert(base);
  return e2;
}

// Traduce los errores de web_create_order a respuestas que el cliente sabe mostrar.
async function responderErrorRpc(
  mensaje: string,
  filas: { product_id: number; name: string }[],
  actuales: ProductoCarrito[]
) {
  const nombreDe = (id: string) => filas.find((f) => String(f.product_id) === id)?.name ?? "Un producto";

  const sinStock = mensaje.match(/OUT_OF_STOCK:(\d+):(\d+(?:\.\d+)?)/);
  if (sinStock) {
    const [, id, quedan] = sinStock;
    const disponibles = Math.floor(Number(quedan));
    // El carrito se actualiza con lo realmente disponible (stock menos lo apartado por otros).
    const productos = actuales.map((p) => (p.id === id ? { ...p, stock: disponibles } : p));
    const texto =
      disponibles <= 0
        ? `${nombreDe(id)} ya no está disponible.`
        : `De ${nombreDe(id)} solo quedan ${disponibles}.`;
    return error(409, "CAMBIOS", `Actualizamos tu carrito: ${texto}`, { productos });
  }

  const precio = mensaje.match(/PRICE_CHANGED:(\d+)/);
  if (precio) {
    let productos = actuales;
    try {
      productos = (await obtenerProductosFrescos(filas.map((f) => f.product_id))).map(aProductoCarrito);
    } catch {
      /* se usa la lista que ya teníamos */
    }
    return error(409, "CAMBIOS", "Los precios cambiaron. Revisa tu carrito y confirma de nuevo.", { productos });
  }

  const faltante = mensaje.match(/PRODUCT_NOT_FOUND:(\d+)/);
  if (faltante) {
    return error(409, "CAMBIOS", `Actualizamos tu carrito: ${nombreDe(faltante[1])} ya no está disponible.`, {
      productos: actuales.filter((p) => p.id !== faltante[1]),
    });
  }

  if (/INVALID_ORDER|INVALID_TOTAL/.test(mensaje)) {
    return error(400, "DATOS", "El pedido no es válido. Revisa tu carrito.");
  }

  console.error("Error creando pedido en Supabase:", mensaje);
  return error(500, "SERVIDOR", "No pudimos registrar tu pedido.");
}
