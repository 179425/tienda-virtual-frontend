import Link from "next/link";
import { ProductoLista } from "@/lib/supabase/types";
import { formatearPrecio, trocearCoincidencias } from "@/lib/formato";
import { ImagenProducto } from "@/components/ui/ImagenProducto";
import { BotonAgregarRapido } from "./BotonAgregarRapido";

export function ProductCard({
  producto,
  prioridad = false,
  terminos = [],
}: {
  producto: ProductoLista;
  prioridad?: boolean;
  terminos?: string[];
}) {
  const agotado = producto.stock <= 0;

  return (
    <article className="group relative overflow-hidden rounded-2xl bg-white ring-1 ring-bordeSuave/25 transition-shadow hover:ring-acentoOro hover:shadow-md">
      <Link href={`/producto/${producto.slug}`} className="block">
        <div className="relative aspect-square overflow-hidden bg-white">
          <ImagenProducto
            src={producto.imagen}
            alt={producto.nombre}
            sizes="(max-width: 768px) 50vw, (max-width: 1152px) 33vw, 276px"
            priority={prioridad}
            className={`object-contain p-3 transition-transform duration-300 group-hover:scale-105 ${
              agotado ? "grayscale opacity-60" : ""
            }`}
          />
          {agotado ? (
            <span className="absolute left-3 top-3 rounded-sm bg-botonPrimarioFondo px-3 py-1 text-xs font-medium text-botonPrimarioTexto">
              Agotado
            </span>
          ) : (
            producto.stock <= 5 && (
              <span className="absolute left-3 top-3 rounded-sm bg-insigniaOfertaFondo px-3 py-1 text-xs font-semibold text-insigniaOfertaTexto">
                Últimas unidades
              </span>
            )
          )}
        </div>
        <div className={`p-4 pb-5 ${agotado ? "opacity-70" : ""}`}>
          <p className="text-xs text-textoEtiqueta">{producto.categoria}</p>
          <h3 className="mt-1 line-clamp-2 font-display text-lg leading-snug text-textoPrincipal">
            {trocearCoincidencias(producto.nombre, terminos).map((t, i) =>
              t.marcado ? (
                <mark key={i} className="rounded-sm bg-fondoChampan px-0.5 text-textoPrincipal">
                  {t.texto}
                </mark>
              ) : (
                <span key={i}>{t.texto}</span>
              )
            )}
          </h3>
          <p className="mt-3 font-body text-lg font-bold tabular-nums text-textoSubtitulo">
            {formatearPrecio(producto.precio)}
          </p>
        </div>
      </Link>

      {/* El control va sobre la esquina de la foto (un cuadrado del mismo tamaño que la imagen),
          así nunca tapa el precio aunque se convierta en selector de cantidad. */}
      {!agotado && (
        <div className="pointer-events-none absolute inset-x-0 top-0 aspect-square">
          <div className="pointer-events-auto absolute bottom-3 right-3">
            <BotonAgregarRapido producto={producto} />
          </div>
        </div>
      )}
    </article>
  );
}
