import Link from "next/link";
import { slugify } from "@/lib/formato";
import { hayImagenCategoria, obtenerImagenCategoria } from "@/features/categorias/imagenes";
import { ImagenProducto } from "@/components/ui/ImagenProducto";

// Colores de las iniciales (categorías sin foto propia).
const FONDOS = ["bg-encabezadoFondo", "bg-botonSecundarioFondo", "bg-fondoSuave", "bg-botonPrimarioFondo"];

export function CategoriasRapidas({ categorias }: { categorias: string[] }) {
  if (categorias.length === 0) return null;

  return (
    <nav aria-label="Categorías" className="mx-auto max-w-6xl px-5 pt-8">
      <ul className="-mx-5 flex gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {categorias.map((c, i) => (
          <li key={c} className="shrink-0">
            <Link
              href={`/categoria/${slugify(c)}`}
              className="group flex w-20 flex-col items-center gap-2 text-center"
            >
              <span
                className={`relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full font-display text-2xl font-extrabold text-textoPrincipal ring-2 ring-transparent transition-shadow group-hover:ring-textoPrincipal ${
                  hayImagenCategoria(c) ? "bg-fondoSuave" : FONDOS[i % FONDOS.length]
                }`}
              >
                {hayImagenCategoria(c) ? (
                  <ImagenProducto src={obtenerImagenCategoria(c)} alt="" sizes="64px" className="object-cover" />
                ) : (
                  c.charAt(0).toUpperCase()
                )}
              </span>
              <span className="text-sm font-medium leading-tight text-textoPrincipal">{c}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
