export const IMAGEN_RESERVA = "/placeholder-producto.svg";

// Dominios que next.config.mjs tiene autorizados para optimizar imágenes.
// Si agregas uno allá, agrégalo también aquí.
const HOSTS_OPTIMIZABLES = [/\.supabase\.co$/, /^images\.unsplash\.com$/, /^res\.cloudinary\.com$/];

// Una imagen de un dominio NO autorizado haría fallar next/image y romper la
// página completa. Para esas imágenes se salta el optimizador (se muestran tal
// cual) en vez de romper la tienda.
export function sePuedeOptimizar(src: string): boolean {
  if (src.startsWith("/")) return !src.toLowerCase().endsWith(".svg");
  try {
    const url = new URL(src);
    return (
      url.protocol === "https:" &&
      !url.pathname.toLowerCase().endsWith(".svg") &&
      HOSTS_OPTIMIZABLES.some((patron) => patron.test(url.hostname))
    );
  } catch {
    return false;
  }
}
