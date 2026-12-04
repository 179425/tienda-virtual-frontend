import type { Metadata } from "next";
import Link from "next/link";
import { getProductosConVideo } from "@/features/catalogo/data";
import { FeedVideos, ItemVideo } from "@/features/videos/FeedVideos";
import { urlPosterVideo, urlVideoOptimizado } from "@/lib/cloudinary";
import { NOMBRE_TIENDA } from "@/lib/sitio";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Videos",
  description: `Mira nuestros productos en video y agrégalos al carrito. ${NOMBRE_TIENDA}.`,
};

export default async function PaginaVideos() {
  const productos = await getProductosConVideo();

  if (productos.length === 0) {
    return (
      <div className="mx-auto max-w-md px-5 py-24 text-center">
        <h1 className="font-display text-3xl text-textoPrincipal">Aún no hay videos</h1>
        <p className="mt-3 font-body text-textoEtiqueta">Muy pronto verás aquí nuestros productos en video.</p>
        <Link
          href="/"
          className="mt-8 inline-flex rounded-sm bg-botonPrimarioFondo px-6 py-3 font-body text-sm text-botonPrimarioTexto ring-1 ring-inset ring-acentoOro hover:bg-botonPrimarioFondoHover hover:text-botonPrimarioTextoHover"
        >
          Volver al catálogo
        </Link>
      </div>
    );
  }

  // El navegador recibe el video ya optimizado (más liviano) y su primer cuadro como portada.
  const items: ItemVideo[] = productos.map((p) => ({
    producto: { id: p.id, slug: p.slug, nombre: p.nombre, precio: p.precio, imagen: p.imagen, stock: p.stock },
    categoria: p.categoria,
    video: urlVideoOptimizado(p.video as string),
    poster: urlPosterVideo(p.video as string),
  }));

  return <FeedVideos items={items} />;
}
