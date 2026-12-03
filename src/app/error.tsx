"use client";

import { useEffect } from "react";

export default function ErrorGeneral({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="font-display text-3xl text-textoAlerta">Algo salió mal</h1>
      <p className="mt-3 font-body text-sm text-textoPrincipal/70">
        No pudimos cargar esta página. Inténtalo de nuevo en unos segundos.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 inline-flex rounded-sm bg-botonPrimarioFondo ring-1 ring-inset ring-acentoOro px-6 py-3 font-body text-sm text-botonPrimarioTexto transition-colors hover:bg-botonPrimarioFondoHover hover:text-botonPrimarioTextoHover"
      >
        Reintentar
      </button>
    </div>
  );
}
