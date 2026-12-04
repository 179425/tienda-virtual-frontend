// Tipo que usa toda la interfaz (producto).
export type Producto = {
  id: string;
  slug: string;
  nombre: string;
  descripcion: string;
  descripcion_corta: string;
  precio: number;
  categoria: string;
  imagen: string;
  stock: number;
  video: string | null; // enlace de Cloudinary; solo lo usa el feed de videos
};

// Versión liviana para listados (sin la descripción completa ni el video): es lo que
// se envía al navegador en el catálogo, para que la página pese menos.
export type ProductoLista = Omit<Producto, "descripcion" | "video">;

// Lo mínimo que guarda el carrito de cada producto.
export type ProductoCarrito = Pick<
  Producto,
  "id" | "slug" | "nombre" | "precio" | "imagen" | "stock"
>;

// Forma real de la tabla "products" en Supabase (proyecto ya existente,
// compartido con un sistema de inventario/ventas).
export type ProductoDB = {
  id: number;
  name: string;
  description: string | null;
  category: string | null;
  image_url: string | null;
  sale_price: number;
  quantity: number;
  barcode: string | null;
  provider: string | null;
  has_iva: boolean | null;
  // Se agregan con supabase-panel-tienda.sql; pueden no existir todavía.
  video_url?: string | null;
  web_visible?: boolean | null;
};

// Fila de la tabla "anuncios" (banners de la home: imagen o video).
export type Anuncio = {
  id: number;
  tipo: "imagen" | "video";
  media_url: string;
  link_url: string | null;
  orden: number;
};
