"use client";

import { useCallback, useEffect, useState } from "react";
import { formatearPrecio } from "@/lib/formato";
import { llamar } from "./api";
import { EditorProducto } from "./EditorProducto";
import { ProductoAdmin } from "./tipos";

const FILTROS = [
  { valor: "todos", texto: "Todos" },
  { valor: "sinfoto", texto: "Sin foto" },
  { valor: "sincategoria", texto: "Sin categoría" },
  { valor: "sinvideo", texto: "Sin video" },
  { valor: "ocultos", texto: "Ocultos" },
];

type Respuesta = { productos: ProductoAdmin[]; hayMas: boolean; faltaSql: boolean };

export function ProductosAdmin() {
  const [busqueda, setBusqueda] = useState("");
  const [consulta, setConsulta] = useState("");
  const [filtro, setFiltro] = useState("todos");
  const [productos, setProductos] = useState<ProductoAdmin[]>([]);
  const [hayMas, setHayMas] = useState(false);
  const [faltaSql, setFaltaSql] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categorias, setCategorias] = useState<string[]>([]);
  const [editando, setEditando] = useState<ProductoAdmin | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  // Espera a que dejes de escribir antes de buscar.
  useEffect(() => {
    const t = setTimeout(() => setConsulta(busqueda.trim()), 300);
    return () => clearTimeout(t);
  }, [busqueda]);

  useEffect(() => {
    llamar<{ categorias: string[] }>("/api/admin/categorias")
      .then((r) => setCategorias(r.categorias))
      .catch(() => {});
  }, []);

  const cargar = useCallback(
    async (desde: number) => {
      setCargando(true);
      setError(null);
      try {
        const parametros = new URLSearchParams({ q: consulta, filtro, desde: String(desde) });
        const r = await llamar<Respuesta>(`/api/admin/productos?${parametros}`);
        setProductos((anteriores) => (desde === 0 ? r.productos : [...anteriores, ...r.productos]));
        setHayMas(r.hayMas);
        setFaltaSql(r.faltaSql);
      } catch (err) {
        setError(err instanceof Error ? err.message : "No se pudo cargar.");
      } finally {
        setCargando(false);
      }
    },
    [consulta, filtro]
  );

  useEffect(() => {
    cargar(0);
  }, [cargar]);

  function alGuardar(actualizado: ProductoAdmin) {
    setProductos((lista) => lista.map((p) => (p.id === actualizado.id ? actualizado : p)));
    if (actualizado.categoria && !categorias.includes(actualizado.categoria)) {
      setCategorias((c) => [...c, actualizado.categoria].sort((a, b) => a.localeCompare(b, "es")));
    }
    setEditando(null);
    setAviso(`“${actualizado.nombre}” guardado. Ya se ve en la tienda.`);
    setTimeout(() => setAviso(null), 4000);
  }

  return (
    <div>
      {faltaSql && (
        <p className="mb-4 rounded-sm bg-fondoChampan p-3 font-body text-sm text-textoPrincipal">
          Falta ejecutar <strong>supabase-panel-tienda.sql</strong> en Supabase para activar los videos y ocultar productos.
        </p>
      )}

      <label htmlFor="buscar-producto" className="sr-only">
        Buscar producto
      </label>
      <input
        id="buscar-producto"
        type="search"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        placeholder="Buscar producto por nombre…"
        className="w-full rounded-sm border border-bordeSuave bg-white px-4 py-3 font-body text-sm text-textoPrincipal placeholder:text-textoPrincipal/60"
      />

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filtrar productos">
        {FILTROS.map((f) => (
          <button
            key={f.valor}
            type="button"
            aria-pressed={filtro === f.valor}
            onClick={() => setFiltro(f.valor)}
            className={`rounded-sm px-4 py-2 font-body text-sm ${
              filtro === f.valor
                ? "bg-botonPrimarioFondo text-botonPrimarioTexto ring-1 ring-inset ring-acentoOro"
                : "bg-white text-textoPrincipal ring-1 ring-bordeSuave/30 hover:bg-fondoSuave"
            }`}
          >
            {f.texto}
          </button>
        ))}
      </div>

      <div className="mt-2 min-h-6" role="status" aria-live="polite">
        {aviso && <p className="font-body text-sm text-textoSubtitulo">{aviso}</p>}
      </div>

      {error && (
        <p role="alert" className="mt-3 font-body text-sm text-textoAlerta">
          {error}
        </p>
      )}

      <ul className="mt-2 divide-y divide-bordeSuave/20 rounded-sm bg-white ring-1 ring-bordeSuave/25">
        {productos.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => setEditando(p)}
              className="flex w-full items-center gap-4 p-3 text-left hover:bg-fondoSuave"
            >
              <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-fondoSuave">
                {p.imagen ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.imagen} alt="" loading="lazy" className="h-full w-full object-cover" />
                ) : (
                  <span className="font-body text-[10px] text-textoEtiqueta">Sin foto</span>
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-base text-textoPrincipal">{p.nombre}</span>
                <span className="block font-body text-xs text-textoEtiqueta">
                  {p.categoria || "Sin categoría"} · {formatearPrecio(p.precio)} · {p.stock} en existencia
                </span>
              </span>
              <span className="flex shrink-0 flex-wrap justify-end gap-1">
                {p.video && <Insignia texto="Video" />}
                {!p.visible && <Insignia texto="Oculto" oscura />}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {!cargando && productos.length === 0 && !error && (
        <p className="py-10 text-center font-body text-sm text-textoEtiqueta">No hay productos con ese filtro.</p>
      )}
      {cargando && <p className="py-6 text-center font-body text-sm text-textoEtiqueta">Cargando…</p>}
      {hayMas && !cargando && (
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => cargar(productos.length)}
            className="rounded-sm border border-bordeSuave px-6 py-2.5 font-body text-sm text-botonTercerioTexto hover:bg-fondoSuave"
          >
            Cargar más
          </button>
        </div>
      )}

      {editando && (
        <EditorProducto
          producto={editando}
          categorias={categorias}
          faltaSql={faltaSql}
          onCerrar={() => setEditando(null)}
          onGuardado={alGuardar}
        />
      )}
    </div>
  );
}

function Insignia({ texto, oscura = false }: { texto: string; oscura?: boolean }) {
  return (
    <span
      className={`rounded-sm px-2 py-0.5 font-body text-xs font-medium ${
        oscura ? "bg-botonPrimarioFondo text-botonPrimarioTexto" : "bg-acentoOro text-botonSecundarioTexto"
      }`}
    >
      {texto}
    </span>
  );
}
