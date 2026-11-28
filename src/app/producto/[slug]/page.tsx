import { notFound, permanentRedirect } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getProductoPorSlug, getProductosRelacionados } from "@/features/catalogo/data";
import { ProductDetail } from "@/features/producto/ProductDetail";
import { ProductGrid } from "@/features/catalogo/ProductGrid";
import { NOMBRE_TIENDA, SITIO_URL } from "@/lib/sitio";

// El inventario cambia desde otra app (gestión de inventario/ventas), así que
// esta página se revalida cada 60 segundos en vez de quedar fija desde el build.
export const revalidate = 60;

type Props = { params: { slug: string } };

const esUrlAbsoluta = (url: string) => /^https?:\/\//.test(url);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const producto = await getProductoPorSlug(params.slug);
  if (!producto) return { title: `Producto no encontrado — ${NOMBRE_TIENDA}`, robots: { index: false } };

  const titulo = `${producto.nombre} — ${NOMBRE_TIENDA}`;
  const descripcion =
    producto.descripcion_corta || `Compra ${producto.nombre} en ${NOMBRE_TIENDA} y pídelo por WhatsApp.`;
  const ruta = `/producto/${producto.slug}`;

  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: ruta },
    openGraph: {
      type: "website",
      siteName: NOMBRE_TIENDA,
      locale: "es_CO",
      title: titulo,
      description: descripcion,
      url: ruta,
      // Sin foto propia se usa la imagen general de la tienda (opengraph-image).
      ...(esUrlAbsoluta(producto.imagen) ? { images: [{ url: producto.imagen }] } : {}),
    },
  };
}

export default async function ProductoPage({ params }: Props) {
  const producto = await getProductoPorSlug(params.slug);
  if (!producto) notFound();

  // Si llegaron por un enlace antiguo (sin id) o el nombre cambió, se lleva al
  // enlace actual del producto: Google y los enlaces compartidos siguen funcionando.
  if (producto.slug !== params.slug) permanentRedirect(`/producto/${producto.slug}`);

  const relacionados = await getProductosRelacionados(producto, 8);

  // Datos estructurados: permiten que Google muestre precio y disponibilidad.
  const datosEstructurados = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: producto.nombre,
    description: producto.descripcion || undefined,
    sku: producto.id,
    category: producto.categoria,
    image: esUrlAbsoluta(producto.imagen) ? producto.imagen : undefined,
    offers: {
      "@type": "Offer",
      url: `${SITIO_URL}/producto/${producto.slug}`,
      priceCurrency: "COP",
      price: producto.precio,
      availability:
        producto.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(datosEstructurados).replace(/</g, "\\u003c"),
        }}
      />

      <ProductDetail producto={producto} />

      {relacionados.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 pb-20 pt-4">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl text-textoSubtitulo">Sigue explorando</h2>
            <Link href="/#catalogo" className="font-body text-sm text-textoSubtitulo underline underline-offset-4">
              Ver todo el catálogo
            </Link>
          </div>
          <ProductGrid productos={relacionados} />
        </section>
      )}
    </div>
  );
}
