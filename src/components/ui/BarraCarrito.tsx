"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCarritoStore } from "@/features/carrito/store";
import { formatearPrecio } from "@/lib/formato";

// Rutas donde la barra estorba o ya existe un carrito propio.
const OCULTA_EN = ["/carrito", "/videos", "/gestion-searys"];

// Barra fija inferior con el resumen del carrito. Aparece en cuanto hay algo
// agregado y avisa con "Agregado" cada vez que sube la cantidad, en cualquier
// página (el encabezado solo es fijo en la portada).
export function BarraCarrito() {
  const pathname = usePathname();
  const totalItems = useCarritoStore((s) => s.totalItems());
  const totalPrecio = useCarritoStore((s) => s.totalPrecio());
  const [montado, setMontado] = useState(false);
  const [aviso, setAviso] = useState(false);
  const anterior = useRef<number | null>(null);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => setMontado(true), []);

  useEffect(() => {
    if (!montado) return;
    // La primera lectura (carrito guardado de otra visita) no cuenta como "agregado".
    if (anterior.current !== null && totalItems > anterior.current) {
      setAviso(true);
      if (temporizador.current) clearTimeout(temporizador.current);
      temporizador.current = setTimeout(() => setAviso(false), 1800);
    }
    anterior.current = totalItems;
  }, [totalItems, montado]);

  useEffect(
    () => () => {
      if (temporizador.current) clearTimeout(temporizador.current);
    },
    []
  );

  const oculta = OCULTA_EN.some((r) => pathname === r || pathname.startsWith(`${r}/`));
  if (!montado || oculta || totalItems === 0) return null;

  return (
    <>
      {/* Espacio para que la barra no tape el final de la página (pie de página). */}
      <div aria-hidden="true" className="h-24 bg-piePaginaFondo" />
      <div className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Link
          href="/carrito"
          className="mx-auto flex max-w-xl items-center justify-between gap-4 rounded-sm bg-botonPrimarioFondo px-5 py-3.5 text-botonPrimarioTexto shadow-lg ring-1 ring-inset ring-acentoOro transition-colors hover:bg-botonPrimarioFondoHover hover:text-botonPrimarioTextoHover"
        >
          <span className="flex items-center gap-3 font-body text-sm font-medium">
            <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-notificacionFondo px-2 text-xs font-semibold text-notificacionTexto tabular-nums">
              {totalItems}
            </span>
            <span aria-live="polite">
              {aviso ? "✓ Agregado al carrito" : totalItems === 1 ? "1 producto" : `${totalItems} productos`}
            </span>
          </span>
          <span className="flex items-center gap-2 font-body text-sm font-semibold tabular-nums">
            {formatearPrecio(totalPrecio)}
            <span className="tracking-wider">Ver carrito →</span>
          </span>
        </Link>
      </div>
    </>
  );
}
