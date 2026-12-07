"use client";

import { useEffect, useRef, useState } from "react";
import { useCarritoStore } from "@/features/carrito/store";
import { ProductoLista } from "@/lib/supabase/types";

const claseRedondo =
  "flex h-11 w-11 items-center justify-center rounded-full text-lg font-semibold shadow-sm transition-colors";

// Control de la tarjeta: un "+" que agrega 1 unidad; cuando el producto ya está
// en el carrito se vuelve un selector (− 2 +) para ajustar sin salir del catálogo.
export function BotonAgregarRapido({ producto }: { producto: ProductoLista }) {
  const agregar = useCarritoStore((s) => s.agregar);
  const actualizarCantidad = useCarritoStore((s) => s.actualizarCantidad);
  const enCarritoReal = useCarritoStore((s) => s.items.find((i) => i.producto.id === producto.id)?.cantidad ?? 0);

  // El carrito guardado solo existe en el navegador: se lee después de montar
  // para que coincida con el HTML del servidor.
  const [montado, setMontado] = useState(false);
  const [maximo, setMaximo] = useState(false);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setMontado(true);
    return () => {
      if (temporizador.current) clearTimeout(temporizador.current);
    };
  }, []);

  const enCarrito = montado ? enCarritoReal : 0;

  function sumar() {
    const agregadas = agregar(producto);
    if (agregadas === 0) {
      setMaximo(true);
      if (temporizador.current) clearTimeout(temporizador.current);
      temporizador.current = setTimeout(() => setMaximo(false), 2000);
    }
  }

  if (enCarrito === 0) {
    return (
      <button
        type="button"
        onClick={sumar}
        aria-label={`Agregar ${producto.nombre} al carrito`}
        className={`${claseRedondo} bg-botonPrimarioFondo text-botonPrimarioTexto ring-1 ring-inset ring-acentoOro hover:bg-acentoOro hover:text-botonPrimarioTextoHover`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </button>
    );
  }

  const alMaximo = enCarrito >= producto.stock;

  return (
    <div
      role="group"
      aria-label={`Cantidad de ${producto.nombre} en el carrito`}
      className="flex h-11 items-center rounded-full bg-botonPrimarioFondo text-botonPrimarioTexto shadow-sm ring-1 ring-inset ring-acentoOro"
    >
      <button
        type="button"
        onClick={() => actualizarCantidad(producto.id, enCarrito - 1)}
        aria-label={enCarrito === 1 ? `Quitar ${producto.nombre} del carrito` : `Quitar una unidad de ${producto.nombre}`}
        className="flex h-11 w-10 items-center justify-center rounded-full text-lg hover:bg-acentoOro hover:text-botonPrimarioTextoHover"
      >
        {enCarrito === 1 ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 7h14M9 7V5h6v2M7 7l1 12h8l1-12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          "−"
        )}
      </button>
      <span className="min-w-6 text-center font-body text-sm font-semibold tabular-nums" aria-live="polite">
        {enCarrito}
      </span>
      <button
        type="button"
        onClick={sumar}
        disabled={alMaximo}
        aria-label={`Agregar otra unidad de ${producto.nombre}`}
        className="flex h-11 w-10 items-center justify-center rounded-full text-lg hover:bg-acentoOro hover:text-botonPrimarioTextoHover disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-botonPrimarioTexto"
      >
        +
      </button>
      <span role="status" className="sr-only">
        {maximo && `Ya tienes todo el stock de ${producto.nombre} en el carrito`}
      </span>
    </div>
  );
}
