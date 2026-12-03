"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCarritoStore } from "@/features/carrito/store";
import { Buscador } from "./Buscador";

export function Header() {
  const totalItems = useCarritoStore((s) => s.totalItems());
  const [montado, setMontado] = useState(false);

  // Evita el desajuste de hidratación: el conteo del carrito
  // solo existe una vez que el localStorage se leyó en el cliente.
  useEffect(() => setMontado(true), []);

  return (
    <header className="sticky top-0 z-40 bg-encabezadoFondo">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-5 py-4 md:flex-nowrap md:gap-6">
        <Link href="/" className="font-display text-2xl tracking-wide text-encabezadoLogo">
          SeArys
        </Link>

        <Buscador />

        <nav className="hidden gap-6 font-body text-sm font-medium text-encabezadoTexto md:flex">
          <Link href="/#nosotros" className="hover:underline underline-offset-4 whitespace-nowrap">
            Cómo pedir
          </Link>
        </nav>

        <Link
          href="/carrito"
          aria-label={
            montado && totalItems > 0
              ? `Ver carrito de compras, ${totalItems} productos`
              : "Ver carrito de compras"
          }
          className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-acentoOro/60 text-acentoOro hover:bg-acentoOro hover:text-notificacionTexto transition-colors"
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
      <div className="filete-doble" aria-hidden="true" />
    </header>
  );
}
