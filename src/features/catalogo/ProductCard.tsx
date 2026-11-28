import Link from "next/link";
import { ProductoLista } from "@/lib/supabase/types";
import { formatearPrecio } from "@/lib/formato";
import { ImagenProducto } from "@/components/ui/ImagenProducto";

export function ProductCard({ producto }: { producto: ProductoLista }) {
  const agotado = producto.stock <= 0;

  return (
    <Link
      href={`/producto/${producto.slug}`}
      className="group block overflow-hidden rounded-2xl bg-white/60 shadow-sm ring-1 ring-bordeSuave/20 transition-transform hover:-translate-y-1"
    >
      <div className="torn-leaf-edge relative aspect-[4/5] overflow-hidden bg-fondoSuave">
        <ImagenProducto
          src={producto.imagen}
          alt={producto.nombre}
          sizes="(max-width: 768px) 50vw, 25vw"
          className={`object-cover transition-transform duration-300 group-hover:scale-105 ${
            agotado ? "grayscale opacity-60" : ""
          }`}
        />
        {agotado ? (
          <span className="absolute left-3 top-3 rounded-full bg-textoPrincipal px-3 py-1 font-mono text-[11px] text-blanco">
            Agotado
          </span>
        ) : (
          producto.stock <= 5 && (
            <span className="absolute left-3 top-3 rounded-full bg-insigniaOfertaFondo px-3 py-1 font-mono text-[11px] text-blanco">
              Últimas unidades
            </span>
          )
        )}
      </div>
      <div className={`p-4 ${agotado ? "opacity-70" : ""}`}>
        <p className="font-mono text-[11px] uppercase tracking-wider text-textoEtiqueta">
          {producto.categoria}
        </p>
        <h3 className="mt-1 font-display text-lg text-textoPrincipal">{producto.nombre}</h3>
        <p className="mt-1 line-clamp-2 font-body text-sm text-textoPrincipal/70">
          {producto.descripcion_corta}
        </p>
        <p className="mt-3 font-mono text-base font-semibold text-textoSubtitulo">
          {formatearPrecio(producto.precio)}
        </p>
      </div>
    </Link>
  );
}
