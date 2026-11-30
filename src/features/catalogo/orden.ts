import { ProductoLista } from "@/lib/supabase/types";

export type Orden = "nombre" | "precio-asc" | "precio-desc";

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
