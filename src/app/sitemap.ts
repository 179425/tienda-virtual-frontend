import type { MetadataRoute } from "next";
import { getProductos } from "@/features/catalogo/data";
import { SITIO_URL } from "@/lib/sitio";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const productos = await getProductos();

  return [
    { url: SITIO_URL, changeFrequency: "daily", priority: 1 },
    ...productos.map((p) => ({
      url: `${SITIO_URL}/producto/${p.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
