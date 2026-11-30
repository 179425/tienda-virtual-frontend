import type { MetadataRoute } from "next";
import { getCategorias, getProductos } from "@/features/catalogo/data";
import { slugify } from "@/lib/formato";
import { SITIO_URL } from "@/lib/sitio";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [productos, categorias] = await Promise.all([getProductos(), getCategorias()]);
  const ahora = new Date();

  return [
    { url: SITIO_URL, lastModified: ahora, changeFrequency: "daily", priority: 1 },
    ...categorias.map((c) => ({
      url: `${SITIO_URL}/categoria/${slugify(c)}`,
      lastModified: ahora,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...productos.map((p) => ({
      url: `${SITIO_URL}/producto/${p.slug}`,
      lastModified: ahora,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
