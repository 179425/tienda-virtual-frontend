import { Suspense } from "react";
import { getProductosLista, getCategorias, getProductosConVideo } from "@/features/catalogo/data";
import { CatalogoCliente } from "@/features/catalogo/CatalogoCliente";
import { ProductGrid } from "@/features/catalogo/ProductGrid";
import { ordenarProductos } from "@/features/catalogo/orden";
import { getAnuncios } from "@/features/anuncios/data";
import { AnunciosBanner } from "@/features/anuncios/AnunciosBanner";
import { Hero } from "@/features/inicio/Hero";
import { CategoriasRapidas } from "@/features/inicio/CategoriasRapidas";
import { InfoEntrega } from "@/features/checkout/InfoEntrega";
import { WHATSAPP_NUMERO } from "@/features/checkout/config";
import { DatosEstructurados } from "@/components/ui/DatosEstructurados";
import { NOMBRE_TIENDA, SITIO_URL } from "@/lib/sitio";

// El catálogo depende del inventario real en Supabase, así que se revalida
// cada 60 segundos en vez de quedar fijo desde el build.
export const revalidate = 60;

const POR_PAGINA = 24;

export default async function Home() {
  // Los productos se consultan una sola vez: las categorías salen del mismo resultado.
  const [productos, categorias, anuncios, conVideo] = await Promise.all([
    getProductosLista(),
    getCategorias(),
    getAnuncios(),
    getProductosConVideo(),
  ]);

  // Datos estructurados de la tienda y de su buscador (para Google).
  const datosEstructurados = [
    {
      "@context": "https://schema.org",
      "@type": "Store",
      name: NOMBRE_TIENDA,
      url: SITIO_URL,
      telephone: `+${WHATSAPP_NUMERO}`,
      description: "Aseo del hogar, cuidado personal, alimentos, bebidas, mecatos y productos para mascotas.",
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: NOMBRE_TIENDA,
      url: SITIO_URL,
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITIO_URL}/?buscar={termino}`,
        "query-input": "required name=termino",
      },
    },
  ];

  return (
    <div>
      <DatosEstructurados datos={datosEstructurados} />

      <Hero hayVideos={conVideo.length > 0} />
      <InfoEntrega />
      <AnunciosBanner anuncios={anuncios} />
      <CategoriasRapidas categorias={categorias} />

      <section id="catalogo" className="mx-auto max-w-6xl scroll-mt-32 px-5 py-10">
        <h2 className="mb-6 font-display text-3xl font-extrabold tracking-tight text-textoPrincipal">
          Catálogo
        </h2>
        {/* useSearchParams obliga a pintar el catálogo en el navegador. Mientras carga,
            se envía ya listo en el HTML el primer bloque de productos: Google y el
            cliente lo ven al instante, sin esperar a JavaScript. */}
        <Suspense
          fallback={<ProductGrid productos={ordenarProductos(productos).slice(0, POR_PAGINA)} prioridad={4} />}
        >
          <CatalogoCliente productos={productos} categorias={categorias} />
        </Suspense>
      </section>

      <section id="nosotros" className="diferir mx-auto max-w-6xl px-5 pb-20">
        <div className="rounded-2xl bg-fondoSuave p-8 md:p-12">
          <h2 className="font-display text-2xl font-extrabold text-textoPrincipal">¿Por qué comprar en SeArys?</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            <div>
              <h3 className="font-display text-lg font-bold text-textoSubtitulo">Precios claros</h3>
              <p className="mt-1 text-sm leading-relaxed text-textoPrincipal/80">
                Precios de barrio, sin sorpresas al momento de pagar.
              </p>
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-textoSubtitulo">Todo en un pedido</h3>
              <p className="mt-1 text-sm leading-relaxed text-textoPrincipal/80">
                Aseo, alimentos, bebidas, mecatos y mascotas juntos.
              </p>
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-textoSubtitulo">Confirmación por WhatsApp</h3>
              <p className="mt-1 text-sm leading-relaxed text-textoPrincipal/80">
                Cada pedido se confirma contigo antes de despachar.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
