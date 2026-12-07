"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCarritoStore } from "@/features/carrito/store";
import { Buscador } from "./Buscador";
import { registrarNavegacion } from "@/lib/navegacion";

export function Header() {
  const totalItems = useCarritoStore((s) => s.totalItems());
  const [montado, setMontado] = useState(false);
  const [compacto, setCompacto] = useState(false);

  // Solo la portada lleva el encabezado fijo (y se encoge un poco al bajar).
  // En categorías, productos y carrito se va con la página para no estorbar.
  const pathname = usePathname();
  const fijo = pathname === "/";

  // Cada cambio de página dentro de la tienda queda registrado (ver BotonVolver).
  const primera = useRef(true);
  useEffect(() => {
    if (primera.current) {
      primera.current = false;
      return;
    }
    registrarNavegacion();
  }, [pathname]);

  // Evita el desajuste de hidratación: el conteo del carrito
  // solo existe una vez que el localStorage se leyó en el cliente.
  useEffect(() => setMontado(true), []);

  // Se encoge al bajar y vuelve a su tamaño solo cerca del inicio. Los dos umbrales
  // distintos evitan el parpadeo que causaría un único punto de cambio.
  useEffect(() => {
    if (!fijo) {
      setCompacto(false);
      return;
    }
    const alDesplazar = () => {
      const y = window.scrollY;
      setCompacto((actual) => (actual ? y > 12 : y > 90));
    };
    alDesplazar();
    window.addEventListener("scroll", alDesplazar, { passive: true });
    return () => window.removeEventListener("scroll", alDesplazar);
  }, [fijo]);

  return (
    <header className={`z-40 bg-encabezadoFondo ${fijo ? "sticky top-0" : "relative"}`}>
      <div className={`mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-5 transition-[padding] duration-200 motion-reduce:transition-none md:flex-nowrap md:gap-6 ${
          compacto ? "py-2" : "py-4"
        }`}>
        <Link href="/" className={`font-display tracking-wide text-encabezadoLogo transition-[font-size] duration-200 motion-reduce:transition-none ${
            compacto ? "text-xl" : "text-2xl"
          }`}>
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
          className={`relative inline-flex shrink-0 ${compacto ? "h-10 w-10" : "h-11 w-11"} items-center justify-center rounded-full border border-acentoOro/60 text-acentoOro hover:bg-acentoOro hover:text-notificacionTexto transition-colors`}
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
