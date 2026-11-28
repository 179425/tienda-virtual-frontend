import { getSupabaseFresco } from "@/lib/supabase/server";
import { Producto, ProductoDB } from "@/lib/supabase/types";
import { COLUMNAS_PRODUCTO, mapearProducto } from "./mapeo";

// Productos con precio y stock de ESTE instante (sin caché). Solo para las
// rutas /api: la validación de un pedido no puede usar datos de hace un minuto.
export async function obtenerProductosFrescos(ids: number[]): Promise<Producto[]> {
  const db = getSupabaseFresco();
  if (!db) throw new Error("Supabase no está configurado en el servidor.");
  if (ids.length === 0) return [];

  const { data, error } = await db.from("products").select(COLUMNAS_PRODUCTO).in("id", ids);
  if (error) throw new Error(error.message);

  return (data as ProductoDB[]).map(mapearProducto);
}
