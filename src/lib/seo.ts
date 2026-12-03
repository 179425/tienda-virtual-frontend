import { SITIO_URL } from "@/lib/sitio";

// Migas de pan para Google (BreadcrumbList). `ruta` va sin el dominio; el último elemento puede no llevarla.
export function migasJsonLd(migas: { nombre: string; ruta?: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: migas.map((m, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: m.nombre,
      ...(m.ruta !== undefined ? { item: `${SITIO_URL}${m.ruta}` } : {}),
    })),
  };
}
