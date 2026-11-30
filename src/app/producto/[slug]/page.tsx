import { notFound, permanentRedirect } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getProductoPorSlug, getProductosRelacionados } from "@/features/catalogo/data";
import { ProductDetail } from "@/features/producto/ProductDetail";
import { ProductGrid } from "@/features/catalogo/ProductGrid";
import { slugify } from "@/lib/formato";
import { NOMBRE_TIENDA, SITIO_URL } from "@/lib/sitio";

// El inventario cambia desde otra app (gestión de inventario/ventas), así que
// esta página se revalida cada 60 segundos en vez de quedar fija desde el build.
export const revalidate = 60;

// Sin páginas generadas de antemano: cada producto se crea la primera vez que alguien
// lo visita y queda guardado (se renueva cada 60 s). Así el build no depende del tamaño
// del catálogo y las visitas siguientes salen del caché.
export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

const esUrlAbsoluta = (url: string) => /^https?:\/\//.test(url);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const producto = await getProductoPorSlug(slug);
  if (!producto) return { title: "Producto no encontrado", robots: { index: false } };

  const titulo = `${producto.nombre} — ${NOMBRE_TIENDA}`;
  const descripcion =
    producto.descripcion_corta || `Compra ${producto.nombre} en ${NOMBRE_TIENDA} y pídelo por WhatsApp.`;
  const ruta = `/producto/${producto.slug}`;

  return {
    title: producto.nombre,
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
  const { slug } = await params;
  const producto = await getProductoPorSlug(slug);
  if (!producto) notFound();

  // Si llegaron por un enlace antiguo (sin id) o el nombre cambió, se lleva al
  // enlace actual del producto: Google y los enlaces compartidos siguen funcionando.
  if (producto.slug !== slug) permanentRedirect(`/producto/${producto.slug}`);

  const relacionados = await getProductosRelacionados(producto, 8);

  // Datos estructurados: permiten que Google muestre precio y disponibilidad.
  const urlCategoria = `${SITIO_URL}/categoria/${slugify(producto.categoria)}`;
  const datosEstructurados = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: producto.nombre,
        description: producto.descripcion || producto.descripcion_corta || undefined,
        sku: producto.id,
        category: producto.categoria,
        image: esUrlAbsoluta(producto.imagen) ? producto.imagen : undefined,
        offers: {
          "@type": "Offer",
          url: `${SITIO_URL}/producto/${producto.slug}`,
          priceCurrency: "COP",
          price: producto.precio,
          itemCondition: "https://schema.org/NewCondition",
          availability:
            producto.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          seller: { "@type": "Organization", name: NOMBRE_TIENDA },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: SITIO_URL },
          { "@type": "ListItem", position: 2, name: producto.categoria, item: urlCategoria },
          { "@type": "ListItem", position: 3, name: producto.nombre },
        ],
      },
    ],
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
            <h2 className="font-display text-2xl font-extrabold text-textoPrincipal">Sigue explorando</h2>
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
