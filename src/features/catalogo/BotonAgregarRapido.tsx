"use client";

import { useEffect, useRef, useState } from "react";
import { useCarritoStore } from "@/features/carrito/store";
import { ProductoLista } from "@/lib/supabase/types";

// Botón "+" de la tarjeta: agrega 1 unidad sin entrar al producto.
export function BotonAgregarRapido({ producto }: { producto: ProductoLista }) {
  const agregar = useCarritoStore((s) => s.agregar);
  const [estado, setEstado] = useState<"normal" | "agregado" | "maximo">("normal");
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (temporizador.current) clearTimeout(temporizador.current);
    },
    []
  );

  function manejarClic() {
    const agregadas = agregar(producto);
    setEstado(agregadas > 0 ? "agregado" : "maximo");
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setEstado("normal"), 1600);
  }

  return (
    <>
      <button
        type="button"
        onClick={manejarClic}
        aria-label={`Agregar ${producto.nombre} al carrito`}
        className={`flex h-11 w-11 items-center justify-center rounded-full text-lg font-semibold shadow-sm transition-colors ${
          estado === "agregado"
            ? "bg-botonSecundarioFondo text-botonSecundarioTexto"
            : "bg-botonPrimarioFondo text-botonPrimarioTexto ring-1 ring-inset ring-acentoOro hover:bg-acentoOro hover:text-botonPrimarioTextoHover"
        }`}
      >
        {estado === "agregado" ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        )}
      </button>
      <span role="status" className="sr-only">
        {estado === "agregado" && `${producto.nombre} agregado al carrito`}
        {estado === "maximo" && `Ya tienes todo el stock de ${producto.nombre} en el carrito`}
      </span>
    </>
  );
}
