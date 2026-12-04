"use client";

import { useEffect, useState } from "react";
import { urlVideoOptimizado } from "@/lib/cloudinary";
import { llamar } from "./api";
import { SelectorMedia } from "./SelectorMedia";
import { AnuncioAdmin } from "./tipos";

// Banners de la portada: imagen o video, con enlace opcional.
export function AnunciosAdmin() {
  const [anuncios, setAnuncios] = useState<AnuncioAdmin[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tipo, setTipo] = useState<"imagen" | "video">("imagen");
  const [media, setMedia] = useState("");
  const [enlace, setEnlace] = useState("");
  const [creando, setCreando] = useState(false);

  async function cargar() {
    try {
      const r = await llamar<{ anuncios: AnuncioAdmin[] }>("/api/admin/anuncios");
      setAnuncios(r.anuncios);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudieron cargar los anuncios.");
    } finally {
      setCargando(false);
    }
  }
  useEffect(() => {
    cargar();
  }, []);

  async function crear() {
    setCreando(true);
    setError(null);
    try {
      await llamar("/api/admin/anuncios", {
        method: "POST",
        body: JSON.stringify({ tipo, media_url: media, link_url: enlace.trim() || null }),
      });
      setMedia("");
      setEnlace("");
      await cargar();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear el anuncio.");
    } finally {
      setCreando(false);
    }
  }

  async function cambiarActivo(a: AnuncioAdmin) {
    setError(null);
    try {
      await llamar(`/api/admin/anuncios/${a.id}`, { method: "PATCH", body: JSON.stringify({ activo: !a.activo }) });
      setAnuncios((l) => l.map((x) => (x.id === a.id ? { ...x, activo: !a.activo } : x)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cambiar.");
    }
  }

  async function eliminar(a: AnuncioAdmin) {
    if (!window.confirm("¿Eliminar este anuncio? No se puede deshacer.")) return;
    setError(null);
    try {
      await llamar(`/api/admin/anuncios/${a.id}`, { method: "DELETE" });
      setAnuncios((l) => l.filter((x) => x.id !== a.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo eliminar.");
    }
  }

  return (
    <div className="space-y-8">
      <section className="rounded-sm bg-white p-5 ring-1 ring-bordeSuave/25" aria-labelledby="nuevo-anuncio">
        <h2 id="nuevo-anuncio" className="font-display text-xl text-textoPrincipal">
          Nuevo anuncio
        </h2>
        <div className="mt-4 flex gap-2" role="group" aria-label="Tipo de anuncio">
          {(["imagen", "video"] as const).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={tipo === t}
              onClick={() => {
                setTipo(t);
                setMedia("");
              }}
              className={`rounded-sm px-4 py-2 font-body text-sm ${
                tipo === t
                  ? "bg-botonPrimarioFondo text-botonPrimarioTexto ring-1 ring-inset ring-acentoOro"
                  : "bg-white text-textoPrincipal ring-1 ring-bordeSuave/30"
              }`}
            >
              {t === "imagen" ? "Imagen" : "Video"}
            </button>
          ))}
        </div>

        <div className="mt-5">
          <SelectorMedia
            key={tipo}
            etiqueta={tipo === "imagen" ? "Imagen del banner" : "Video del banner"}
            tipo={tipo === "imagen" ? "anuncio-imagen" : "anuncio-video"}
            valor={media}
            onCambio={setMedia}
            ayuda={tipo === "imagen" ? "Horizontal, se muestra en 16:7." : "Hasta 20 segundos y 40 MB."}
          />
        </div>

        <label htmlFor="enlace-anuncio" className="mt-5 block font-body text-sm font-medium text-textoPrincipal">
          Enlace (opcional)
        </label>
        <input
          id="enlace-anuncio"
          value={enlace}
          onChange={(e) => setEnlace(e.target.value)}
          placeholder="/categoria/aseo o https://…"
          className="mt-1 w-full rounded-sm border border-bordeSuave bg-white px-3 py-2 font-body text-sm text-textoPrincipal placeholder:text-textoPrincipal/60"
        />

        <button
          type="button"
          onClick={crear}
          disabled={!media || creando}
          className="mt-5 rounded-sm bg-botonPrimarioFondo px-6 py-2.5 font-body text-sm font-medium text-botonPrimarioTexto ring-1 ring-inset ring-acentoOro hover:bg-botonPrimarioFondoHover hover:text-botonPrimarioTextoHover disabled:opacity-40"
        >
          {creando ? "Creando…" : "Publicar anuncio"}
        </button>
      </section>

      {error && (
        <p role="alert" className="font-body text-sm text-textoAlerta">
          {error}
        </p>
      )}

      <section aria-label="Anuncios actuales">
        {cargando && <p className="font-body text-sm text-textoEtiqueta">Cargando…</p>}
        {!cargando && anuncios.length === 0 && (
          <p className="font-body text-sm text-textoEtiqueta">Aún no hay anuncios.</p>
        )}
        <ul className="divide-y divide-bordeSuave/20 rounded-sm bg-white ring-1 ring-bordeSuave/25">
          {anuncios.map((a) => (
            <li key={a.id} className="flex items-center gap-4 p-3">
              <span className="flex h-16 w-28 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-fondoSuave">
                {a.tipo === "video" ? (
                  <video src={urlVideoOptimizado(a.media_url)} muted playsInline preload="metadata" className="h-full w-full object-cover" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.media_url} alt="" loading="lazy" className="h-full w-full object-cover" />
                )}
              </span>
              <span className="min-w-0 flex-1 font-body text-sm text-textoPrincipal">
                <span className="block truncate">{a.link_url || "Sin enlace"}</span>
                <span className="text-xs text-textoEtiqueta">
                  {a.tipo === "video" ? "Video" : "Imagen"} · {a.activo ? "Activo" : "Pausado"}
                </span>
              </span>
              <button
                type="button"
                onClick={() => cambiarActivo(a)}
                className="rounded-sm border border-bordeSuave px-3 py-1.5 font-body text-xs text-botonTercerioTexto hover:bg-fondoSuave"
              >
                {a.activo ? "Pausar" : "Activar"}
              </button>
              <button
                type="button"
                onClick={() => eliminar(a)}
                className="rounded-sm border border-bordeSuave px-3 py-1.5 font-body text-xs text-textoAlerta hover:bg-fondoSuave"
              >
                Eliminar
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
