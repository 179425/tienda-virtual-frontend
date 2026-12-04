"use client";

import { useId, useRef, useState } from "react";
import type { TipoSubida } from "@/lib/admin/firma";
import { urlVideoOptimizado } from "@/lib/cloudinary";
import { prepararImagen, subirArchivo, validarVideo } from "./subida";

type Props = {
  etiqueta: string;
  tipo: TipoSubida;
  valor: string;
  onCambio: (url: string) => void;
  ayuda?: string;
};

// Elegir, subir, ver y quitar una foto o un video.
export function SelectorMedia({ etiqueta, tipo, valor, onCambio, ayuda }: Props) {
  const id = useId();
  const entrada = useRef<HTMLInputElement>(null);
  const [progreso, setProgreso] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const esVideo = tipo.endsWith("video");

  async function alElegir(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    e.target.value = ""; // permite volver a elegir el mismo archivo
    if (!archivo) return;

    setError(null);
    setProgreso(0);
    try {
      let aSubir = archivo;
      if (esVideo) await validarVideo(archivo);
      else aSubir = await prepararImagen(archivo);

      const url = await subirArchivo(aSubir, tipo, setProgreso);
      onCambio(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo subir el archivo.");
    } finally {
      setProgreso(null);
    }
  }

  const subiendo = progreso !== null;

  return (
    <div>
      <p className="font-body text-sm font-medium text-textoPrincipal">{etiqueta}</p>

      <div className="mt-2 flex items-start gap-4">
        <div
          className={`flex shrink-0 items-center justify-center overflow-hidden rounded-sm bg-fondoSuave ring-1 ring-bordeSuave/30 ${
            esVideo ? "h-40 w-24" : "h-28 w-28"
          }`}
        >
          {valor ? (
            esVideo ? (
              <video
                src={urlVideoOptimizado(valor)}
                className="h-full w-full object-cover"
                controls
                muted
                playsInline
                preload="metadata"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={valor} alt="" className="h-full w-full object-cover" />
            )
          ) : (
            <span className="px-2 text-center font-body text-xs text-textoEtiqueta">Sin {esVideo ? "video" : "foto"}</span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <input
            ref={entrada}
            id={id}
            type="file"
            accept={esVideo ? "video/mp4,video/quicktime,video/webm" : "image/jpeg,image/png,image/webp"}
            onChange={alElegir}
            className="sr-only"
            disabled={subiendo}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => entrada.current?.click()}
              disabled={subiendo}
              className="rounded-sm bg-botonPrimarioFondo px-4 py-2 font-body text-sm text-botonPrimarioTexto ring-1 ring-inset ring-acentoOro hover:bg-botonPrimarioFondoHover hover:text-botonPrimarioTextoHover disabled:opacity-40"
            >
              {valor ? "Cambiar" : esVideo ? "Subir video" : "Subir foto"}
            </button>
            {valor && !subiendo && (
              <button
                type="button"
                onClick={() => onCambio("")}
                className="rounded-sm border border-bordeSuave px-4 py-2 font-body text-sm text-textoAlerta hover:bg-fondoSuave"
              >
                Quitar
              </button>
            )}
          </div>

          {subiendo && (
            <div className="mt-3" role="status" aria-live="polite">
              <div className="h-1.5 w-full overflow-hidden rounded-sm bg-fondoSuave">
                <div className="h-full bg-acentoOro transition-[width]" style={{ width: `${progreso}%` }} />
              </div>
              <p className="mt-1 font-body text-xs text-textoEtiqueta">
                {progreso === 100 ? "Procesando…" : `Subiendo ${progreso}%`}
              </p>
            </div>
          )}
          {error && (
            <p role="alert" className="mt-2 font-body text-xs text-textoAlerta">
              {error}
            </p>
          )}
          {ayuda && !error && !subiendo && <p className="mt-2 font-body text-xs text-textoEtiqueta">{ayuda}</p>}
        </div>
      </div>
    </div>
  );
}
