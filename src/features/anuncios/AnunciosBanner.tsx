"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Anuncio } from "@/lib/supabase/types";
import { ImagenProducto } from "@/components/ui/ImagenProducto";

const MS_POR_SLIDE = 5000;

function Slide({ anuncio, indice }: { anuncio: Anuncio; indice: number }) {
  const contenido =
    anuncio.tipo === "video" ? (
      <video
        src={anuncio.media_url}
        className="h-full w-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload={indice === 0 ? "auto" : "none"}
        aria-label={`Oferta destacada ${indice + 1}`}
      />
    ) : (
      <ImagenProducto
        src={anuncio.media_url}
        alt={`Oferta destacada ${indice + 1}`}
        sizes="(max-width: 1152px) 100vw, 1152px"
        priority={indice === 0}
        className="object-cover"
      />
    );

  if (!anuncio.link_url) return contenido;

  const interno = anuncio.link_url.startsWith("/");
  return interno ? (
    <Link href={anuncio.link_url} className="block h-full w-full">
      {contenido}
    </Link>
  ) : (
    <a href={anuncio.link_url} target="_blank" rel="noopener noreferrer" className="block h-full w-full">
      {contenido}
    </a>
  );
}

export function AnunciosBanner({ anuncios }: { anuncios: Anuncio[] }) {
  const [activo, setActivo] = useState(0);

  // Rota solo si la persona no pidió menos movimiento; al elegir un punto se reinicia el tiempo.
  useEffect(() => {
    if (anuncios.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setActivo((i) => (i + 1) % anuncios.length), MS_POR_SLIDE);
    return () => clearTimeout(id);
  }, [anuncios.length, activo]);

  // Sin anuncios no se muestra nada (antes quedaba un recuadro vacío a la vista del cliente).
  if (anuncios.length === 0) return null;

  return (
    <section aria-label="Ofertas destacadas" className="mx-auto max-w-6xl px-5 pt-8">
      <div className="relative aspect-[16/7] max-h-[320px] min-h-[160px] w-full overflow-hidden rounded-2xl bg-fondoSuave">
        {anuncios.map((anuncio, i) => (
          <div
            key={anuncio.id}
            className="absolute inset-0 transition-opacity duration-700"
            style={{ opacity: i === activo ? 1 : 0 }}
            aria-hidden={i !== activo}
            inert={i !== activo}
          >
            <Slide anuncio={anuncio} indice={i} />
          </div>
        ))}

        {anuncios.length > 1 && (
          <div className="absolute bottom-1 left-1/2 z-10 flex -translate-x-1/2">
            {anuncios.map((anuncio, i) => (
              <button
                key={anuncio.id}
                type="button"
                onClick={() => setActivo(i)}
                aria-label={`Ver oferta ${i + 1}`}
                aria-current={i === activo}
                className="flex h-8 w-6 items-center justify-center"
              >
                <span
                  className={`h-2 rounded-full bg-blanco shadow transition-all ${
                    i === activo ? "w-5" : "w-2 opacity-60"
                  }`}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
