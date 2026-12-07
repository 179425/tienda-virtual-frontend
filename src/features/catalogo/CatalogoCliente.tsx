"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ProductoLista } from "@/lib/supabase/types";
import { normalizarTexto } from "@/lib/formato";
import { WHATSAPP_NUMERO } from "@/features/checkout/config";
import { ProductGrid } from "./ProductGrid";
import { Orden, ordenarPorRelevancia, ordenarProductos } from "./orden";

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
  { valor: "relevancia", etiqueta: "Más relevantes" },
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
  const buscando = busqueda.trim().length > 0;
  // Al buscar, lo más parecido va primero; sin búsqueda, por nombre.
  const ordenInicial: Orden = buscando ? "relevancia" : "nombre";
  const ordenElegido = ORDENES.find((o) => o.valor === ordenParam)?.valor;
  const orden: Orden = ordenElegido && (buscando || ordenElegido !== "relevancia") ? ordenElegido : ordenInicial;
  const ordenesVisibles = buscando ? ORDENES : ORDENES.filter((o) => o.valor !== "relevancia");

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
        nombre: normalizarTexto(p.nombre),
        texto: normalizarTexto(`${p.nombre} ${p.descripcion_corta} ${p.categoria}`),
      })),
    [productos]
  );

  // Sin tildes ni mayúsculas, y todas las palabras deben aparecer ("jabon liquido").
  const terminos = useMemo(() => normalizarTexto(busqueda).split(/\s+/).filter(Boolean), [busqueda]);

  const { filtrados, enOtrasCategorias } = useMemo(() => {
    const deLaBusqueda = indice.filter(({ texto }) => terminos.every((t) => texto.includes(t)));
    const coincidencias = deLaBusqueda.filter(({ producto }) => !categoria || producto.categoria === categoria);
    return {
      filtrados:
        orden === "relevancia"
          ? ordenarPorRelevancia(coincidencias, terminos)
          : ordenarProductos(coincidencias.map(({ producto }) => producto), orden),
      // Cuántos más hay en otras categorías (para no dejar a la persona creyendo que no existe).
      enOtrasCategorias: categoria && terminos.length ? deLaBusqueda.length - coincidencias.length : 0,
    };
  }, [indice, terminos, categoria, orden]);

  function cambiarUrl(cambios: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [clave, valor] of Object.entries(cambios)) {
      if (valor) params.set(clave, valor);
      else params.delete(clave);
    }
    const consulta = params.toString();
    router.replace(`/${consulta ? `?${consulta}` : ""}#catalogo`, { scroll: false });
  }

  const hayFiltros = Boolean(buscando || categoria || orden !== ordenInicial);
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

      {/* Una sola fila compacta: cuántos resultados, cómo limpiar y cómo ordenar. */}
      <div className="mb-4 flex items-start justify-between gap-3">
        <p aria-live="polite" className="min-w-0 font-body text-sm text-textoPrincipal/70">
          {filtrados.length} {filtrados.length === 1 ? "producto" : "productos"}
          {buscando && (
            <>
              {" "}
              para “<span className="font-medium text-textoPrincipal">{busqueda.trim()}</span>”
            </>
          )}
          {hayFiltros && (
            <>
              {" · "}
              <button
                type="button"
                onClick={() => cambiarUrl({ buscar: null, categoria: null, orden: null })}
                className="min-h-8 font-medium text-textoSubtitulo underline underline-offset-4"
              >
                {buscando ? "Borrar búsqueda" : "Limpiar filtros"}
              </button>
            </>
          )}
        </p>

        <label className="flex shrink-0 items-center gap-2 font-body text-sm text-textoPrincipal/70">
          <span className="sr-only sm:not-sr-only">Ordenar</span>
          <select
            value={orden}
            onChange={(e) => cambiarUrl({ orden: e.target.value === ordenInicial ? null : e.target.value })}
            className="max-w-[9.5rem] rounded-sm border border-bordeSuave/40 bg-white/60 px-2 py-2 font-body text-sm text-textoPrincipal sm:max-w-none sm:px-3"
          >
            {ordenesVisibles.map((o) => (
              <option key={o.valor} value={o.valor}>
                {o.etiqueta}
              </option>
            ))}
          </select>
        </label>
      </div>

      {enOtrasCategorias > 0 && (
        <p className="mb-4 rounded-sm bg-fondoSuave px-4 py-3 font-body text-sm text-textoPrincipal">
          Estás viendo solo <span className="font-medium">{categoria}</span>. Hay {enOtrasCategorias} más en otras
          categorías.{" "}
          <button
            type="button"
            onClick={() => cambiarUrl({ categoria: null })}
            className="font-medium text-textoSubtitulo underline underline-offset-4"
          >
            Buscar en todas
          </button>
        </p>
      )}

      {filtrados.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-bordeSuave/40 px-5 py-14 text-center">
          <p className="font-display text-xl text-textoPrincipal">
            {buscando ? `No encontramos “${busqueda.trim()}”` : "No hay productos con estos filtros"}
          </p>
          <p className="mt-2 font-body text-sm text-textoPrincipal/70">
            Revisa que esté bien escrito, prueba con una sola palabra o pídenoslo y te decimos si lo conseguimos.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {hayFiltros && (
              <button
                type="button"
                onClick={() => cambiarUrl({ buscar: null, categoria: null, orden: null })}
                className="inline-flex min-h-11 items-center justify-center rounded-sm border border-bordeSuave px-6 font-body text-sm font-medium text-botonTercerioTexto hover:bg-fondoSuave"
              >
                {buscando ? "Borrar búsqueda" : "Limpiar filtros"}
              </button>
            )}
            <a
              href={`https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(
                buscando ? `¡Hola! Estoy buscando: ${busqueda.trim()}. ¿Lo tienen?` : "¡Hola! Tengo una consulta sobre un producto."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center rounded-sm bg-botonSecundarioFondo px-6 font-body text-sm font-medium tracking-wider text-botonSecundarioTexto hover:brightness-95"
            >
              Pedirlo por WhatsApp
            </a>
          </div>
        </div>
      ) : (
        <ProductGrid productos={mostrados} prioridad={4} terminos={terminos} />
      )}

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
