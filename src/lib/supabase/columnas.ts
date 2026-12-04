// Columnas de "products" que la tienda lee. Las dos últimas (video_url y
// web_visible) se agregan con supabase-panel-tienda.sql. Mientras ese SQL no se
// haya ejecutado, la tienda sigue funcionando con las columnas de siempre.
export const COLUMNAS_BASE =
  "id, name, description, category, image_url, sale_price, quantity, barcode, provider, has_iva";
export const COLUMNAS_COMPLETAS = `${COLUMNAS_BASE}, video_url, web_visible`;

type Respuesta<T> = { data: T | null; error: { code?: string; message: string } | null };

// ¿El error es "esa columna no existe"? (Postgres 42703; PostgREST PGRST204/PGRST200 según el caso.)
export function faltaColumna(error: { code?: string; message: string } | null): boolean {
  if (!error) return false;
  return error.code === "42703" || error.code === "PGRST204" || /column .* does not exist/i.test(error.message);
}

// Ejecuta la consulta con las columnas nuevas y, si la base aún no las tiene,
// la repite con las de siempre. Devuelve también si faltó el SQL.
export async function consultarConFallback<T>(
  consulta: (columnas: string) => PromiseLike<Respuesta<T>>
): Promise<Respuesta<T> & { faltaSql: boolean }> {
  const completa = await consulta(COLUMNAS_COMPLETAS);
  if (!faltaColumna(completa.error)) return { ...completa, faltaSql: false };
  const base = await consulta(COLUMNAS_BASE);
  return { ...base, faltaSql: true };
}
