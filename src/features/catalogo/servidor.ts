import { getSupabaseFresco } from "@/lib/supabase/server";
import { Producto, ProductoDB } from "@/lib/supabase/types";
import { consultarConFallback } from "@/lib/supabase/columnas";
import { estaVisible, mapearProducto } from "./mapeo";

// Productos con precio y stock de ESTE instante (sin caché). Solo para las
// rutas /api: la validación de un pedido no puede usar datos de hace un minuto.
export async function obtenerProductosFrescos(ids: number[]): Promise<Producto[]> {
  const db = getSupabaseFresco();
  if (!db) throw new Error("Supabase no está configurado en el servidor.");
  if (ids.length === 0) return [];

  const { data, error } = await consultarConFallback((columnas) =>
    db.from("products").select(columnas).in("id", ids)
  );
  if (error) throw new Error(error.message);

  // Un producto oculto cuenta como no disponible: el pedido lo marca como removido.
  return (data as unknown as ProductoDB[]).filter(estaVisible).map(mapearProducto);
}
