import type { Metadata, Viewport } from "next";
import { Marcellus, Jost } from "next/font/google";
import { Header } from "@/components/ui/Header";
import { Footer } from "@/components/ui/Footer";
import { BarraCarrito } from "@/components/ui/BarraCarrito";
import { NOMBRE_TIENDA, SITIO_URL } from "@/lib/sitio";
import "./globals.css";

// Títulos: Marcellus, de trazo clásico y grabado, como rótulo de joyería.
const display = Marcellus({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

// Texto y precios: Jost, geométrica y limpia, muy legible en tamaños pequeños.
const cuerpo = Jost({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const TITULO = `${NOMBRE_TIENDA} — Aseo, mercado y mascotas`;
const DESCRIPCION =
  "Aseo del hogar, cuidado personal, alimentos, bebidas, mecatos y productos para mascotas. Arma tu carrito y confirma tu pedido por WhatsApp.";

export const metadata: Metadata = {
  metadataBase: new URL(SITIO_URL),
  title: { default: TITULO, template: `%s — ${NOMBRE_TIENDA}` },
  description: DESCRIPCION,
  applicationName: NOMBRE_TIENDA,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: NOMBRE_TIENDA,
    locale: "es_CO",
    title: TITULO,
    description: DESCRIPCION,
  },
  twitter: {
    card: "summary_large_image",
    title: TITULO,
    description: DESCRIPCION,
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body
        className={`${display.variable} ${cuerpo.variable} font-body antialiased`}
      >
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-blanco focus:px-4 focus:py-2 focus:text-textoPrincipal"
        >
          Saltar al contenido
        </a>
        <Header />
        <main id="contenido" className="min-h-[70vh]">
          {children}
        </main>
        <Footer />
        <BarraCarrito />
      </body>
    </html>
  );
}
