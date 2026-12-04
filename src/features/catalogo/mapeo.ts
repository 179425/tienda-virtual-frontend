import { Producto, ProductoDB } from "@/lib/supabase/types";
import { IMAGEN_RESERVA } from "@/lib/imagenes";
import { slugify } from "@/lib/formato";

// Un producto oculto desde el panel no se muestra ni se puede pedir.
// (null o columna inexistente = visible, como siempre.)
export function estaVisible(fila: ProductoDB): boolean {
  return fila.web_visible !== false;
}

// Convierte una fila de la tabla "products" al tipo que usa la interfaz.
// El slug lleva el id al final ("jabon-liquido-12"): así la URL no se rompe si
// cambias el nombre del producto y dos productos parecidos nunca chocan.
export function mapearProducto(fila: ProductoDB): Producto {
  const descripcion = fila.description ?? "";
  return {
    id: String(fila.id),
    slug: `${slugify(fila.name) || "producto"}-${fila.id}`,
    nombre: fila.name,
    categoria: fila.category ?? "Otros",
    precio: Number(fila.sale_price ?? 0),
    descripcion,
    descripcion_corta:
      descripcion.length > 110 ? `${descripcion.slice(0, 110).trim()}…` : descripcion,
    imagen: fila.image_url?.trim() || IMAGEN_RESERVA,
    stock: Math.max(0, fila.quantity ?? 0),
    video: fila.video_url?.trim() || null,
  };
}
