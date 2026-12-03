import Link from "next/link";

export default function NoEncontrado() {
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <p className="font-body tabular-nums text-xs text-textoEtiqueta">Error 404</p>
      <h1 className="mt-2 font-display text-3xl text-textoSubtitulo">No encontramos esa página</h1>
      <p className="mt-3 font-body text-sm text-textoPrincipal/70">
        Puede que el producto ya no esté disponible o que el enlace tenga un error.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex rounded-sm bg-botonPrimarioFondo ring-1 ring-inset ring-acentoOro px-6 py-3 font-body text-sm text-botonPrimarioTexto transition-colors hover:bg-botonPrimarioFondoHover hover:text-botonPrimarioTextoHover"
      >
        Volver al catálogo
      </Link>
    </div>
  );
}
