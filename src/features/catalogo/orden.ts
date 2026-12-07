import { ProductoLista } from "@/lib/supabase/types";

export type Orden = "relevancia" | "nombre" | "precio-asc" | "precio-desc";

// Los productos agotados siempre van al final, sea cual sea el orden elegido.
export function ordenarProductos(lista: ProductoLista[], orden: Orden = "nombre"): ProductoLista[] {
  return [...lista].sort((a, b) => {
    const agotados = Number(a.stock <= 0) - Number(b.stock <= 0);
    if (agotados !== 0) return agotados;
    if (orden === "precio-asc") return a.precio - b.precio;
    if (orden === "precio-desc") return b.precio - a.precio;
    return a.nombre.localeCompare(b.nombre, "es");
  });
}

// Qué tan buena es una coincidencia (menor = mejor), según dónde aparece cada palabra buscada:
//   0 el nombre empieza con ella · 1 una palabra del nombre empieza con ella
//   2 aparece dentro del nombre   · 3 solo aparece en la descripción o la categoría
export function puntuarCoincidencia(nombreNormalizado: string, terminos: string[]): number {
  const palabras = nombreNormalizado.split(/[^a-z0-9ñ]+/).filter(Boolean);
  let total = 0;
  for (const t of terminos) {
    if (nombreNormalizado.startsWith(t)) total += 0;
    else if (palabras.some((p) => p.startsWith(t))) total += 1;
    else if (nombreNormalizado.includes(t)) total += 2;
    else total += 3;
  }
  return total;
}

export function ordenarPorRelevancia<T extends { producto: ProductoLista; nombre: string }>(
  lista: T[],
  terminos: string[]
): ProductoLista[] {
  return lista
    .map((x) => ({ x, puntos: puntuarCoincidencia(x.nombre, terminos) }))
    .sort((a, b) => {
      const agotados = Number(a.x.producto.stock <= 0) - Number(b.x.producto.stock <= 0);
      if (agotados !== 0) return agotados;
      if (a.puntos !== b.puntos) return a.puntos - b.puntos;
      return a.x.producto.nombre.localeCompare(b.x.producto.nombre, "es");
    })
    .map(({ x }) => x.producto);
}
