// URL pública de la tienda (para enlaces canónicos, sitemap y datos de SEO).
// Define NEXT_PUBLIC_SITE_URL en producción, p. ej. https://searys.com
function calcularUrl(): string {
  const manual = process.env.NEXT_PUBLIC_SITE_URL;
  if (manual) return manual.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const SITIO_URL = calcularUrl();
export const NOMBRE_TIENDA = "SeArys";
