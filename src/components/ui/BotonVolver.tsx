"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { hayHistorialInterno } from "@/lib/navegacion";

// Vuelve a donde estaba la persona (con su búsqueda, filtros y "Mostrar más").
// Si llegó directo al producto (enlace compartido, Google), va al catálogo.
export function BotonVolver({ className }: { className?: string }) {
  const router = useRouter();
  return (
    <Link
      href="/#catalogo"
      aria-label="Volver"
      className={className}
      onClick={(e) => {
        if (hayHistorialInterno()) {
          e.preventDefault();
          router.back();
        }
      }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M14 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
  );
}
