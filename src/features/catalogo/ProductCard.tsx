import Link from "next/link";
import { ProductoLista } from "@/lib/supabase/types";
import { formatearPrecio } from "@/lib/formato";
import { ImagenProducto } from "@/components/ui/ImagenProducto";
import { BotonAgregarRapido } from "./BotonAgregarRapido";

export function ProductCard({
  producto,
  prioridad = false,
}: {
  producto: ProductoLista;
  prioridad?: boolean;
}) {
  const agotado = producto.stock <= 0;

  return (
    <article className="group relative overflow-hidden rounded-2xl bg-white ring-1 ring-bordeSuave/25 transition-shadow hover:ring-acentoOro hover:shadow-md">
      <Link href={`/producto/${producto.slug}`} className="block">
        <div className="relative aspect-square overflow-hidden bg-fondoSuave">
          <ImagenProducto
            src={producto.imagen}
            alt={producto.nombre}
            sizes="(max-width: 768px) 50vw, (max-width: 1152px) 33vw, 276px"
            priority={prioridad}
            className={`object-cover transition-transform duration-300 group-hover:scale-105 ${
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
            {producto.nombre}
          </h3>
          <p className="mt-3 font-body text-lg font-bold tabular-nums text-textoSubtitulo">
            {formatearPrecio(producto.precio)}
          </p>
        </div>
      </Link>

      {!agotado && (
        <div className="absolute bottom-3 right-3">
          <BotonAgregarRapido producto={producto} />
        </div>
      )}
    </article>
  );
}
