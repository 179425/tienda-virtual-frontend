"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Producto } from "@/lib/supabase/types";
import { formatearPrecio, slugify } from "@/lib/formato";
import { useCarritoStore } from "@/features/carrito/store";
import { Boton } from "@/components/ui/Boton";
import { ImagenProducto } from "@/components/ui/ImagenProducto";

export function ProductDetail({ producto }: { producto: Producto }) {
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);
  const [montado, setMontado] = useState(false);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  const agregar = useCarritoStore((s) => s.agregar);
  const items = useCarritoStore((s) => s.items);

  useEffect(() => {
    setMontado(true);
    return () => {
      if (temporizador.current) clearTimeout(temporizador.current);
    };
  }, []);

  // Cuánto de este producto ya hay en el carrito: solo se puede agregar lo que
  // falte hasta completar el stock (antes se podía pasar del stock sin darse cuenta).
  const enCarrito = montado ? items.find((i) => i.producto.id === producto.id)?.cantidad ?? 0 : 0;
  const disponible = Math.max(0, producto.stock - enCarrito);
  const agotado = producto.stock <= 0;

  useEffect(() => {
    setCantidad((c) => Math.min(Math.max(1, c), Math.max(1, disponible)));
  }, [disponible]);

  function manejarAgregar() {
    const agregadas = agregar(producto, cantidad);
    if (agregadas === 0) return;
    setAgregado(true);
    setCantidad(1);
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setAgregado(false), 2000);
  }

  let textoBoton = "Agregar al carrito";
  if (agotado) textoBoton = "Agotado";
  else if (agregado) textoBoton = "Agregado ✓";
  else if (disponible === 0) textoBoton = "Ya tienes el máximo en el carrito";

  return (
    // Móvil: imagen a todo el ancho arriba, info debajo (estilo Temu/Shein).
    // Escritorio (md+): vuelve a dos columnas contenidas, con la imagen en su
    // proporción normal, para que no se vea estirada en pantallas anchas.
    <div className="md:mx-auto md:max-w-6xl md:grid md:grid-cols-2 md:gap-16 md:px-5 md:py-12">
      <div className="relative h-[45vh] min-h-[320px] w-full overflow-hidden bg-fondoSuave md:h-auto md:aspect-[4/5] md:rounded-2xl">
        <ImagenProducto
          src={producto.imagen}
          alt={producto.nombre}
          sizes="(max-width: 768px) 100vw, 50vw"
          className={`object-cover ${agotado ? "grayscale opacity-60" : ""}`}
          priority
        />
        <Link
          href="/"
          aria-label="Volver al catálogo"
          className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-blanco/90 text-textoPrincipal shadow-sm backdrop-blur hover:bg-blanco md:hidden"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M14 6l-6 6 6 6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
      </div>

      {/* Información del producto: debajo de la imagen en móvil, al lado en escritorio */}
      <div className="mx-auto max-w-3xl px-5 py-8 md:mx-0 md:max-w-none md:px-0 md:py-0 md:flex md:flex-col md:justify-center">
        <nav aria-label="Ruta" className="text-sm text-textoEtiqueta">
          <Link href="/" className="hover:text-textoSubtitulo hover:underline">
            Inicio
          </Link>
          <span aria-hidden="true"> / </span>
          <Link
            href={`/categoria/${slugify(producto.categoria)}`}
            className="hover:text-textoSubtitulo hover:underline"
          >
            {producto.categoria}
          </Link>
        </nav>
        <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight text-textoPrincipal md:text-4xl">
          {producto.nombre}
        </h1>
        <p className="mt-3 font-body text-3xl font-bold tabular-nums text-textoSubtitulo">
          {formatearPrecio(producto.precio)}
        </p>

        {producto.descripcion && (
          <p className="mt-6 font-body text-base leading-relaxed text-textoPrincipal/80">
            {producto.descripcion}
          </p>
        )}

        <div className="mt-8 flex items-center gap-4">
          <div
            className={`flex items-center rounded-full border border-bordeSuave/40 ${
              disponible === 0 ? "opacity-40" : ""
            }`}
          >
            <button
              aria-label="Reducir cantidad"
              onClick={() => setCantidad((c) => Math.max(1, c - 1))}
              disabled={disponible === 0 || cantidad <= 1}
              className="px-4 py-2 font-body text-lg text-textoSubtitulo hover:text-textoPrincipal disabled:cursor-not-allowed"
            >
              −
            </button>
            <span className="w-8 text-center font-body tabular-nums text-sm" aria-live="polite">
              {disponible === 0 ? 0 : cantidad}
            </span>
            <button
              aria-label="Aumentar cantidad"
              onClick={() => setCantidad((c) => Math.min(disponible, c + 1))}
              disabled={disponible === 0 || cantidad >= disponible}
              className="px-4 py-2 font-body text-lg text-textoSubtitulo hover:text-textoPrincipal disabled:cursor-not-allowed"
            >
              +
            </button>
          </div>

          <Boton onClick={manejarAgregar} disabled={agotado || disponible === 0} className="flex-1">
            {textoBoton}
          </Boton>
        </div>

        {agotado ? (
          <p className="mt-3 font-body text-sm text-textoAlerta">Sin stock por ahora.</p>
        ) : (
          <p className="mt-3 font-body text-sm text-textoPrincipal/70">
            {producto.stock} {producto.stock === 1 ? "disponible" : "disponibles"}
          </p>
        )}

        {enCarrito > 0 && (
          <p className="mt-1 font-body text-sm text-textoPrincipal/70">
            Tienes {enCarrito} en tu carrito.{" "}
            <Link href="/carrito" className="text-textoSubtitulo underline underline-offset-4">
              Ver carrito
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
