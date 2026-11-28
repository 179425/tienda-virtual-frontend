import { ProductoCarrito } from "@/lib/supabase/types";

// Deja SOLO los campos que el carrito necesita guardar en el navegador
// (aunque reciba un producto completo con descripción, etc.).
export function aProductoCarrito(p: ProductoCarrito): ProductoCarrito {
  return {
    id: p.id,
    slug: p.slug,
    nombre: p.nombre,
    precio: p.precio,
    imagen: p.imagen,
    stock: p.stock,
  };
}
