import type { MetadataRoute } from "next";
import { NOMBRE_TIENDA } from "@/lib/sitio";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${NOMBRE_TIENDA} — Aseo, mercado y mascotas`,
    short_name: NOMBRE_TIENDA,
    description: "Arma tu pedido y confírmalo por WhatsApp.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    lang: "es-CO",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
