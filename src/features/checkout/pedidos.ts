import { ItemCarrito } from "@/features/carrito/store";
import { ProductoCarrito } from "@/lib/supabase/types";
import { DatosCliente } from "./validacion";
import { ResultadoPedido } from "./tipos";

// El navegador SOLO manda qué productos y cuántos (más los datos de entrega).
// Los precios, el stock y el total los decide el servidor (/api/pedidos).
export async function crearPedido(
  items: ItemCarrito[],
  cliente: DatosCliente,
  totalEsperado: number,
  trampa = ""
): Promise<ResultadoPedido> {
  try {
    const respuesta = await fetch("/api/pedidos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((i) => ({ id: i.producto.id, cantidad: i.cantidad })),
        cliente,
        totalEsperado,
        website: trampa,
      }),
    });

    const datos = (await respuesta.json().catch(() => null)) as ResultadoPedido | null;
    if (datos && typeof datos.ok === "boolean") return datos;

    return { ok: false, codigo: "SERVIDOR", error: "Respuesta inesperada del servidor." };
  } catch {
    return { ok: false, codigo: "RED", error: "No hay conexión con la tienda." };
  }
}

// Trae precio y stock actuales de lo que hay en el carrito. Devuelve null si
// no se pudo consultar (en ese caso el carrito se deja como está).
export async function sincronizarProductos(ids: string[]): Promise<ProductoCarrito[] | null> {
  try {
    const respuesta = await fetch("/api/carrito/sincronizar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    });
    if (!respuesta.ok) return null;
    const datos = (await respuesta.json()) as { ok: boolean; productos?: ProductoCarrito[] };
    return datos.ok && datos.productos ? datos.productos : null;
  } catch {
    return null;
  }
}
