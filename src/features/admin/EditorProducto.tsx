"use client";

import { useEffect, useRef, useState } from "react";
import { formatearPrecio } from "@/lib/formato";
import { llamar } from "./api";
import { SelectorMedia } from "./SelectorMedia";
import { ProductoAdmin } from "./tipos";

const NUEVA = "__nueva__";

type Props = {
  producto: ProductoAdmin;
  categorias: string[];
  faltaSql: boolean;
  onCerrar: () => void;
  onGuardado: (actualizado: ProductoAdmin) => void;
};

const claseCampo =
  "mt-1 w-full rounded-sm border border-bordeSuave bg-white px-3 py-2 font-body text-sm text-textoPrincipal";

export function EditorProducto({ producto, categorias, faltaSql, onCerrar, onGuardado }: Props) {
  const [imagen, setImagen] = useState(producto.imagen);
  const [video, setVideo] = useState(producto.video);
  const [descripcion, setDescripcion] = useState(producto.descripcion);
  const [visible, setVisible] = useState(producto.visible);
  const [categoria, setCategoria] = useState(producto.categoria);
  const [nueva, setNueva] = useState(Boolean(producto.categoria) && !categorias.includes(producto.categoria));
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cuadro = useRef<HTMLDivElement>(null);

  useEffect(() => {
    cuadro.current?.focus();
    const alTeclear = (e: KeyboardEvent) => e.key === "Escape" && onCerrar();
    document.addEventListener("keydown", alTeclear);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", alTeclear);
      document.body.style.overflow = overflow;
    };
  }, [onCerrar]);

  async function guardar() {
    // Solo viaja lo que cambió.
    const cambios: Record<string, string | boolean> = {};
    if (imagen !== producto.imagen) cambios.imagen = imagen;
    if (video !== producto.video) cambios.video = video;
    if (descripcion.trim() !== producto.descripcion) cambios.descripcion = descripcion;
    if (categoria.trim() !== producto.categoria) cambios.categoria = categoria;
    if (visible !== producto.visible) cambios.visible = visible;

    if (Object.keys(cambios).length === 0) {
      onCerrar();
      return;
    }

    setGuardando(true);
    setError(null);
    try {
      await llamar(`/api/admin/productos/${producto.id}`, { method: "PATCH", body: JSON.stringify(cambios) });
      onGuardado({ ...producto, imagen, video, descripcion: descripcion.trim(), categoria: categoria.trim(), visible });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar.");
      setGuardando(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center sm:p-6">
      <div
        ref={cuadro}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-editor"
        className="flex max-h-[100dvh] w-full max-w-2xl flex-col bg-white outline-none sm:max-h-[90vh] sm:rounded-sm"
      >
        <div className="flex items-start justify-between gap-4 border-b border-bordeSuave/30 p-5">
          <div className="min-w-0">
            <h2 id="titulo-editor" className="truncate font-display text-xl text-textoPrincipal">
              {producto.nombre}
            </h2>
            <p className="font-body text-sm text-textoEtiqueta">
              {formatearPrecio(producto.precio)} · {producto.stock} en existencia
            </p>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm text-xl text-textoPrincipal hover:bg-fondoSuave"
          >
            ×
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          <SelectorMedia
            etiqueta="Foto"
            tipo="imagen"
            valor={imagen}
            onCambio={setImagen}
            ayuda="Se reduce a 1200 px antes de subir para ahorrar datos."
          />

          <div>
            <label htmlFor="categoria" className="font-body text-sm font-medium text-textoPrincipal">
              Categoría
            </label>
            <select
              id="categoria"
              className={claseCampo}
              value={nueva ? NUEVA : categoria}
              onChange={(e) => {
                if (e.target.value === NUEVA) {
                  setNueva(true);
                  setCategoria("");
                } else {
                  setNueva(false);
                  setCategoria(e.target.value);
                }
              }}
            >
              <option value="">Sin categoría (aparece en "Otros")</option>
              {categorias.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
              <option value={NUEVA}>Otra categoría…</option>
            </select>
            {nueva && (
              <input
                aria-label="Nombre de la categoría nueva"
                className={claseCampo}
                value={categoria}
                maxLength={60}
                placeholder="Ej: Cuidado del hogar"
                onChange={(e) => setCategoria(e.target.value)}
              />
            )}
          </div>

          <div>
            <label htmlFor="descripcion" className="font-body text-sm font-medium text-textoPrincipal">
              Descripción
            </label>
            <textarea
              id="descripcion"
              rows={4}
              maxLength={1000}
              className={claseCampo}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
            />
            <p className="mt-1 text-right font-body text-xs text-textoEtiqueta">{descripcion.length}/1000</p>
          </div>

          {faltaSql ? (
            <p className="rounded-sm bg-fondoChampan p-3 font-body text-sm text-textoPrincipal">
              Para subir videos y ocultar productos falta ejecutar <strong>supabase-panel-tienda.sql</strong> en Supabase.
            </p>
          ) : (
            <>
              <SelectorMedia
                etiqueta="Video para el feed"
                tipo="video"
                valor={video}
                onCambio={setVideo}
                ayuda="Vertical, de hasta 20 segundos y 40 MB. Se muestra en la sección Videos."
              />
              <label className="flex items-center gap-3 font-body text-sm text-textoPrincipal">
                <input
                  type="checkbox"
                  checked={visible}
                  onChange={(e) => setVisible(e.target.checked)}
                  className="h-5 w-5 accent-black"
                />
                Visible en la tienda
              </label>
            </>
          )}
        </div>

        <div className="border-t border-bordeSuave/30 p-5">
          {error && (
            <p role="alert" className="mb-3 font-body text-sm text-textoAlerta">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onCerrar}
              className="rounded-sm border border-bordeSuave px-5 py-2.5 font-body text-sm text-textoPrincipal hover:bg-fondoSuave"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={guardar}
              disabled={guardando}
              className="rounded-sm bg-botonPrimarioFondo px-6 py-2.5 font-body text-sm font-medium text-botonPrimarioTexto ring-1 ring-inset ring-acentoOro hover:bg-botonPrimarioFondoHover hover:text-botonPrimarioTextoHover disabled:opacity-40"
            >
              {guardando ? "Guardando…" : "Guardar cambios"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
