"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type CajaProps = {
  valor: string;
  onCambio: (v: string) => void;
  onEnviar: (e: React.FormEvent) => void;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  deshabilitado?: boolean;
};

function CajaBusqueda({ valor, onCambio, onEnviar, inputRef, deshabilitado }: CajaProps) {
  return (
    <form onSubmit={onEnviar} role="search" className="order-3 w-full md:order-none md:flex-1">
      <div className="relative">
        <input
          ref={inputRef}
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          value={valor}
          onChange={(e) => onCambio(e.target.value)}
          disabled={deshabilitado}
          placeholder="Buscar productos, marcas y más..."
          aria-label="Buscar productos"
          className="w-full rounded-sm border border-bordeSuave/30 bg-buscadorFondo px-5 py-2.5 pr-12 font-body text-sm text-buscadorTexto placeholder:text-buscadorTexto/60 focus:outline-none focus:ring-2 focus:ring-acentoOro"
        />
        <button
          type="submit"
          aria-label="Buscar"
          disabled={deshabilitado}
          className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-sm text-buscadorTexto/60 hover:text-buscadorTexto transition-colors"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
            <path d="m20 20-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </form>
  );
}

function BuscadorConParametros() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const enInicio = pathname === "/";

  const enUrl = searchParams.get("buscar") ?? "";
  const [valor, setValor] = useState(enUrl);
  const inputRef = useRef<HTMLInputElement>(null);

  // Si el texto de la URL cambia por otro lado (ej. "Limpiar filtros"), se
  // refleja aquí, salvo que la persona esté escribiendo en este momento.
  useEffect(() => {
    if (document.activeElement !== inputRef.current) setValor(enUrl);
  }, [enUrl]);

  const buscar = useCallback(
    (texto: string, reemplazar: boolean) => {
      // En la home se conservan categoría y orden; desde otra página, se parte limpio.
      const params = new URLSearchParams(enInicio ? searchParams.toString() : "");
      if (texto.trim()) params.set("buscar", texto.trim());
      else params.delete("buscar");

      const consulta = params.toString();
      const destino = `/${consulta ? `?${consulta}` : ""}#catalogo`;
      if (reemplazar) {
        router.replace(destino, { scroll: false });
        // En la portada el catálogo queda debajo de la portada: se lleva a la vista
        // para que la persona vea los resultados al escribir (una sola vez, no en cada tecla).
        if (texto.trim()) {
          const catalogo = document.getElementById("catalogo");
          // 130 px: el encabezado fijo mide hasta ~116 px en móvil y no debe tapar el título.
          if (catalogo && catalogo.getBoundingClientRect().top > 130) {
            catalogo.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }
      }
      else router.push(destino);
    },
    [enInicio, router, searchParams]
  );

  // Búsqueda en vivo (solo en la home): filtra mientras se escribe, con una
  // pequeña pausa para no recargar en cada tecla.
  useEffect(() => {
    if (!enInicio || valor.trim() === enUrl.trim()) return;
    const espera = setTimeout(() => buscar(valor, true), 350);
    return () => clearTimeout(espera);
  }, [valor, enInicio, enUrl, buscar]);

  function manejarEnvio(e: React.FormEvent) {
    e.preventDefault();
    buscar(valor, enInicio);
    // En el celular, cerrar el teclado deja ver los resultados completos.
    inputRef.current?.blur();
  }

  return <CajaBusqueda valor={valor} onCambio={setValor} onEnviar={manejarEnvio} inputRef={inputRef} />;
}

export function Buscador() {
  // useSearchParams exige un Suspense; mientras carga se ve la caja igual de grande.
  return (
    <Suspense
      fallback={<CajaBusqueda valor="" onCambio={() => {}} onEnviar={(e) => e.preventDefault()} deshabilitado />}
    >
      <BuscadorConParametros />
    </Suspense>
  );
}
