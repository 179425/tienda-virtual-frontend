import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getCategorias, getProductosLista } from "@/features/catalogo/data";
import { ProductGrid } from "@/features/catalogo/ProductGrid";
import { ordenarProductos } from "@/features/catalogo/orden";
import { slugify } from "@/lib/formato";
import { NOMBRE_TIENDA, SITIO_URL } from "@/lib/sitio";

export const revalidate = 60;

const MAXIMO = 60;

type Props = { params: Promise<{ slug: string }> };

async function buscarCategoria(slug: string): Promise<string | undefined> {
  const categorias = await getCategorias();
  return categorias.find((c) => slugify(c) === slug);
}

export async function generateStaticParams() {
  const categorias = await getCategorias();
  return categorias.map((c) => ({ slug: slugify(c) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const categoria = await buscarCategoria(slug);
  if (!categoria) return { title: "Categoría no encontrada", robots: { index: false } };

  const descripcion = `Compra ${categoria.toLowerCase()} en ${NOMBRE_TIENDA}: precios de barrio y pedido confirmado por WhatsApp.`;
  return {
    title: categoria,
    description: descripcion,
    alternates: { canonical: `/categoria/${slug}` },
    openGraph: {
      type: "website",
      siteName: NOMBRE_TIENDA,
      locale: "es_CO",
      title: `${categoria} — ${NOMBRE_TIENDA}`,
      description: descripcion,
      url: `/categoria/${slug}`,
    },
  };
}

export default async function CategoriaPage({ params }: Props) {
  const { slug } = await params;
  const categoria = await buscarCategoria(slug);
  if (!categoria) notFound();

  const todos = await getProductosLista();
  const delaCategoria = ordenarProductos(todos.filter((p) => p.categoria === categoria));
  const mostrados = delaCategoria.slice(0, MAXIMO);

  const datosEstructurados = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: SITIO_URL },
          { "@type": "ListItem", position: 2, name: categoria, item: `${SITIO_URL}/categoria/${slug}` },
        ],
      },
      {
        "@type": "ItemList",
        itemListElement: mostrados.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: `${SITIO_URL}/producto/${p.slug}`,
          name: p.nombre,
        })),
      },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(datosEstructurados).replace(/</g, "\\u003c") }}
      />

      <nav aria-label="Ruta" className="text-sm text-textoEtiqueta">
        <Link href="/" className="hover:text-textoSubtitulo hover:underline">
          Inicio
        </Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{categoria}</span>
      </nav>

      <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-textoPrincipal">{categoria}</h1>
      <p className="mt-2 text-sm text-textoPrincipal/70">
        {delaCategoria.length} {delaCategoria.length === 1 ? "producto" : "productos"}
      </p>

      <div className="mt-8">
        <ProductGrid productos={mostrados} prioridad={4} />
      </div>

      {delaCategoria.length > MAXIMO && (
        <div className="mt-10 text-center">
          <Link
            href={`/?categoria=${encodeURIComponent(categoria)}#catalogo`}
            className="inline-flex rounded-full border border-bordeSuave px-6 py-3 text-sm font-medium text-botonTercerioTexto hover:bg-fondoSuave"
          >
            Ver los {delaCategoria.length} productos
          </Link>
        </div>
      )}
    </div>
  );
}
