"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCarritoStore } from "@/features/carrito/store";
import { formatearPrecio } from "@/lib/formato";
import { ProductoCarrito } from "@/lib/supabase/types";

export type ItemVideo = {
  producto: ProductoCarrito;
  categoria: string;
  video: string;
  poster: string;
};

type Estado = "normal" | "agregado" | "maximo";

function Diapositiva({
  item,
  activo,
  cerca,
  sonido,
  sinMovimiento,
}: {
  item: ItemVideo;
  activo: boolean;
  cerca: boolean;
  sonido: boolean;
  sinMovimiento: boolean;
}) {
  const { producto } = item;
  const video = useRef<HTMLVideoElement>(null);
  const agregar = useCarritoStore((s) => s.agregar);
  const [pausado, setPausado] = useState(true);
  const [fallo, setFallo] = useState(false);
  const [avance, setAvance] = useState(0);
  const [estado, setEstado] = useState<Estado>("normal");
  const agotado = producto.stock <= 0;

  // Solo suena y se mueve el video que se está viendo; los demás se detienen.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (activo && !sinMovimiento) {
      v.play().catch(() => setPausado(true));
    } else {
      v.pause();
      if (!activo) v.currentTime = 0;
    }
  }, [activo, cerca, sinMovimiento]);

  useEffect(() => {
    if (video.current) video.current.muted = !sonido;
  }, [sonido, cerca]);

  useEffect(() => {
    if (estado === "normal") return;
    const t = setTimeout(() => setEstado("normal"), 1600);
    return () => clearTimeout(t);
  }, [estado]);

  function alternarReproduccion() {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  }

  return (
    <section
      aria-label={producto.nombre}
      className="relative h-[100dvh] w-full snap-start snap-always overflow-hidden bg-black"
    >
      {cerca && !fallo ? (
        <video
          ref={video}
          src={item.video}
          poster={item.poster}
          className="h-full w-full object-cover"
          loop
          muted
          playsInline
          preload={activo ? "auto" : "metadata"}
          onPlay={() => setPausado(false)}
          onPause={() => setPausado(true)}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (v.duration) setAvance(v.currentTime / v.duration);
          }}
          onError={() => setFallo(true)}
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.poster} alt="" loading="lazy" className="h-full w-full object-cover" />
      )}

      {/* Tocar el video lo pausa o lo reanuda */}
      {cerca && !fallo && (
        <button
          type="button"
          onClick={alternarReproduccion}
          aria-label={pausado ? `Reproducir video de ${producto.nombre}` : `Pausar video de ${producto.nombre}`}
          className="absolute inset-0 flex items-center justify-center"
        >
          {pausado && (
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-black/55 text-acentoOro ring-1 ring-acentoOro/60">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          )}
        </button>
      )}

      {fallo && (
        <p className="absolute inset-x-0 top-1/2 px-8 text-center font-body text-sm text-blanco">
          No se pudo cargar este video.
        </p>
      )}

      {/* Información del producto sobre un degradado oscuro (texto siempre legible) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/75 to-transparent px-5 pb-8 pt-28">
        <p className="font-body text-xs text-piePaginaTexto">{item.categoria}</p>
        <h2 className="mt-1 line-clamp-2 font-display text-2xl leading-snug text-blanco">{producto.nombre}</h2>
        <p className="mt-1 font-body text-xl font-semibold tabular-nums text-acentoOro">
          {formatearPrecio(producto.precio)}
        </p>

        <div className="pointer-events-auto mt-4 flex gap-3">
          <button
            type="button"
            disabled={agotado}
            onClick={() => setEstado(agregar(producto) > 0 ? "agregado" : "maximo")}
            className="flex-1 rounded-sm bg-botonSecundarioFondo px-5 py-3 font-body text-sm font-medium tracking-wider text-botonSecundarioTexto hover:brightness-95 disabled:opacity-50"
          >
            {agotado
              ? "Agotado"
              : estado === "agregado"
                ? "Agregado ✓"
                : estado === "maximo"
                  ? "Ya tienes todo el stock"
                  : "Agregar al carrito"}
          </button>
          <Link
            href={`/producto/${producto.slug}`}
            className="rounded-sm px-5 py-3 font-body text-sm font-medium tracking-wider text-blanco ring-1 ring-inset ring-blanco/50 hover:bg-blanco/10"
          >
            Ver producto
          </Link>
        </div>
        <span className="sr-only" role="status">
          {estado === "agregado" && `${producto.nombre} agregado al carrito`}
        </span>
      </div>

      {cerca && !fallo && (
        <div className="absolute inset-x-0 bottom-0 h-0.5 bg-blanco/20" aria-hidden="true">
          <div className="h-full bg-acentoOro" style={{ width: `${avance * 100}%` }} />
        </div>
      )}
    </section>
  );
}

export function FeedVideos({ items }: { items: ItemVideo[] }) {
  const router = useRouter();
  const contenedor = useRef<HTMLDivElement>(null);
  const [activo, setActivo] = useState(0);
  const [sonido, setSonido] = useState(false);
  const [sinMovimiento, setSinMovimiento] = useState(false);
  const [ahorro, setAhorro] = useState(false);
  const [montado, setMontado] = useState(false);
  const totalItems = useCarritoStore((s) => s.totalItems());

  useEffect(() => {
    setMontado(true);
    setSinMovimiento(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const conexion = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    setAhorro(Boolean(conexion?.saveData));
  }, []);

  // La página de atrás no se mueve mientras se ve el feed.
  useEffect(() => {
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = anterior;
    };
  }, []);

  // Detecta qué video ocupa la pantalla.
  useEffect(() => {
    const raiz = contenedor.current;
    if (!raiz) return;
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) setActivo(Number((e.target as HTMLElement).dataset.indice));
        }
      },
      { root: raiz, threshold: 0.6 }
    );
    raiz.querySelectorAll("[data-indice]").forEach((el) => observador.observe(el));
    return () => observador.disconnect();
  }, [items.length]);

  useEffect(() => contenedor.current?.focus(), []);

  function alTeclear(e: React.KeyboardEvent) {
    const alto = contenedor.current?.clientHeight ?? 0;
    if (e.key === "ArrowDown" || e.key === "PageDown") {
      e.preventDefault();
      contenedor.current?.scrollBy({ top: alto, behavior: "smooth" });
    } else if (e.key === "ArrowUp" || e.key === "PageUp") {
      e.preventDefault();
      contenedor.current?.scrollBy({ top: -alto, behavior: "smooth" });
    } else if (e.key === "Escape") {
      router.push("/");
    }
  }

  return (
    <div className="fixed inset-0 z-[60] bg-black">
      <div
        ref={contenedor}
        tabIndex={0}
        onKeyDown={alTeclear}
        aria-label="Videos de productos. Desliza hacia arriba para ver el siguiente."
        className="h-full w-full snap-y snap-mandatory overflow-y-scroll overscroll-contain outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item, i) => (
          <div key={item.producto.id} data-indice={i}>
            <Diapositiva
              item={item}
              activo={i === activo}
              cerca={ahorro ? i === activo : Math.abs(i - activo) <= 1}
              sonido={sonido}
              sinMovimiento={sinMovimiento}
            />
          </div>
        ))}
      </div>

      {/* Controles fijos */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent p-4">
        <Link
          href="/"
          className="pointer-events-auto flex h-11 items-center gap-2 rounded-sm px-3 font-body text-sm text-blanco ring-1 ring-inset ring-blanco/40 hover:bg-blanco/10"
        >
          <span aria-hidden="true">←</span> Tienda
        </Link>
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSonido((s) => !s)}
            aria-pressed={sonido}
            aria-label={sonido ? "Silenciar videos" : "Activar sonido"}
            className="flex h-11 w-11 items-center justify-center rounded-full text-acentoOro ring-1 ring-inset ring-acentoOro/60 hover:bg-acentoOro hover:text-botonSecundarioTexto"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
              {sonido ? (
                <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              ) : (
                <path d="m16 9 5 6m0-6-5 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              )}
            </svg>
          </button>
          <Link
            href="/carrito"
            aria-label={montado && totalItems > 0 ? `Ver carrito, ${totalItems} productos` : "Ver carrito"}
            className="relative flex h-11 w-11 items-center justify-center rounded-full text-acentoOro ring-1 ring-inset ring-acentoOro/60 hover:bg-acentoOro hover:text-botonSecundarioTexto"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M3 4h2l2.4 12.4a2 2 0 0 0 2 1.6h7.2a2 2 0 0 0 2-1.6L20 8H6"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="10" cy="21" r="1.4" fill="currentColor" />
              <circle cx="17" cy="21" r="1.4" fill="currentColor" />
            </svg>
            {montado && totalItems > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-notificacionFondo text-[11px] font-semibold text-notificacionTexto">
                {totalItems}
              </span>
            )}
          </Link>
        </div>
      </div>
    </div>
  );
}
