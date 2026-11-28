"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { IMAGEN_RESERVA, sePuedeOptimizar } from "@/lib/imagenes";

type Props = {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
};

// Imagen que nunca deja un hueco roto ni tumba la página:
//  - si el enlace falla, muestra la imagen de reserva;
//  - si viene de un dominio no autorizado en next.config.mjs, se muestra sin optimizar.
export function ImagenProducto({ src, alt, sizes, className, priority }: Props) {
  const [fallo, setFallo] = useState(false);
  useEffect(() => setFallo(false), [src]);

  const origen = fallo || !src ? IMAGEN_RESERVA : src;

  return (
    <Image
      src={origen}
      alt={alt}
      fill
      sizes={sizes}
      className={className}
      priority={priority}
      unoptimized={!sePuedeOptimizar(origen)}
      onError={() => setFallo(true)}
    />
  );
}
