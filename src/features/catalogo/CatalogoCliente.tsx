"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ProductoLista } from "@/lib/supabase/types";
import { normalizarTexto } from "@/lib/formato";
import { ProductGrid } from "./ProductGrid";
import { Orden, ordenarProductos } from "./orden";

const POR_PAGINA = 24;

// Cuántos productos se habían cargado para cada búsqueda/filtro: al volver de un
// producto, la lista sigue como estaba (sin esto volvía a 24 y se perdía el lugar).
function leerVisibles(clave: string): number {
  try {
    const guardado = Number(sessionStorage.getItem(`catalogo-visibles:${clave}`));
    return Number.isFinite(guardado) && guardado >= POR_PAGINA ? guardado : POR_PAGINA;
  } catch {
    return POR_PAGINA;
  }
}

function guardarVisibles(clave: string, n: number) {
  try {
    sessionStorage.setItem(`catalogo-visibles:${clave}`, String(n));
  } catch {
    /* sin almacenamiento: simplemente no se recuerda */
  }
}

const ORDENES: { valor: Orden; etiqueta: string }[] = [
  { valor: "nombre", etiqueta: "Nombre (A–Z)" },
  { valor: "precio-asc", etiqueta: "Precio: menor a mayor" },
  { valor: "precio-desc", etiqueta: "Precio: mayor a menor" },
];

export function CatalogoCliente({
  productos,
  categorias,
}: {
  productos: ProductoLista[];
  categorias: string[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // La URL es la única fuente de verdad (?buscar=...&categoria=...&orden=...):
  // así los filtros se pueden compartir y el botón "atrás" funciona.
  const busqueda = searchParams.get("buscar") ?? "";
  const categoria = searchParams.get("categoria");
  const ordenParam = searchParams.get("orden");
  const orden: Orden = ORDENES.some((o) => o.valor === ordenParam) ? (ordenParam as Orden) : "nombre";

  // Se calcula en el primer pintado (este componente solo se dibuja en el navegador),
  // así el scroll al volver cae en el lugar correcto.
  const clave = searchParams.toString();
  const [estadoVisibles, setEstadoVisibles] = useState(() => ({ clave, n: leerVisibles(clave) }));
  const visibles = estadoVisibles.clave === clave ? estadoVisibles.n : leerVisibles(clave);

  // Texto de búsqueda de cada producto, calculado una sola vez.
  const indice = useMemo(
    () =>
      productos.map((p) => ({
        producto: p,
        texto: normalizarTexto(`${p.nombre} ${p.descripcion_corta} ${p.categoria}`),
      })),
    [productos]
  );

  const filtrados = useMemo(() => {
    // Sin tildes ni mayúsculas, y todas las palabras deben aparecer ("jabon liquido").
    const terminos = normalizarTexto(busqueda).split(/\s+/).filter(Boolean);
    const coincidencias = indice
      .filter(
        ({ producto, texto }) =>
          (!categoria || producto.categoria === categoria) &&
          terminos.every((t) => texto.includes(t))
      )
      .map(({ producto }) => producto);
    return ordenarProductos(coincidencias, orden);
  }, [indice, busqueda, categoria, orden]);

  function cambiarUrl(cambios: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [clave, valor] of Object.entries(cambios)) {
      if (valor) params.set(clave, valor);
      else params.delete(clave);
    }
    const consulta = params.toString();
    router.replace(`/${consulta ? `?${consulta}` : ""}#catalogo`, { scroll: false });
  }

  const hayFiltros = Boolean(busqueda.trim() || categoria || orden !== "nombre");
  const mostrados = filtrados.slice(0, visibles);
  const faltan = filtrados.length - mostrados.length;

  const claseChip = (activo: boolean) =>
    `shrink-0 rounded-sm px-4 py-2 font-body text-sm transition-colors ${
      activo
        ? "bg-botonPrimarioFondo text-botonPrimarioTexto ring-1 ring-inset ring-acentoOro"
        : "bg-white/60 text-textoPrincipal ring-1 ring-bordeSuave/30 hover:bg-fondoSuave"
    }`;

  return (
    <div>
      {categorias.length > 0 && (
        <div
          className="-mx-5 mb-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label="Filtrar por categoría"
        >
          <button
            type="button"
            aria-pressed={!categoria}
            onClick={() => cambiarUrl({ categoria: null })}
            className={claseChip(!categoria)}
          >
            Todas
          </button>
          {categorias.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={categoria === c}
              onClick={() => cambiarUrl({ categoria: categoria === c ? null : c })}
              className={claseChip(categoria === c)}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="font-body text-sm text-textoPrincipal/70">
          {filtrados.length} {filtrados.length === 1 ? "producto" : "productos"}
          {busqueda.trim() && (
            <>
              {" "}
              para “<span className="font-medium text-textoPrincipal">{busqueda.trim()}</span>”
            </>
          )}
        </p>

        <div className="flex items-center gap-3">
          {hayFiltros && (
            <button
              type="button"
              onClick={() => cambiarUrl({ buscar: null, categoria: null, orden: null })}
              className="font-body text-sm text-textoSubtitulo underline-offset-4 hover:underline"
            >
              Limpiar filtros
            </button>
          )}
          <label className="flex items-center gap-2 font-body text-sm text-textoPrincipal/70">
            <span className="sr-only sm:not-sr-only">Ordenar</span>
            <select
              value={orden}
              onChange={(e) => cambiarUrl({ orden: e.target.value === "nombre" ? null : e.target.value })}
              className="rounded-sm border border-bordeSuave/40 bg-white/60 px-3 py-2 font-body text-sm text-textoPrincipal"
            >
              {ORDENES.map((o) => (
                <option key={o.valor} value={o.valor}>
                  {o.etiqueta}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <ProductGrid productos={mostrados} prioridad={4} />

      {faltan > 0 && (
        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => {
              const n = visibles + POR_PAGINA;
              setEstadoVisibles({ clave, n });
              guardarVisibles(clave, n);
            }}
            className="rounded-sm border border-bordeSuave bg-transparent px-6 py-3 font-body text-sm font-medium text-botonTercerioTexto transition-colors hover:bg-fondoSuave"
          >
            Mostrar más ({faltan} restantes)
          </button>
        </div>
      )}
    </div>
  );
}
