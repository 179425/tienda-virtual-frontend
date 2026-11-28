import type { Metadata, Viewport } from "next";
import { Fraunces, Work_Sans, JetBrains_Mono } from "next/font/google";
import { Header } from "@/components/ui/Header";
import { Footer } from "@/components/ui/Footer";
import { NOMBRE_TIENDA, SITIO_URL } from "@/lib/sitio";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const workSans = Work_Sans({
  subsets: ["latin"],
  variable: "--font-worksans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const TITULO = `${NOMBRE_TIENDA} — Aseo, mercado y mascotas`;
const DESCRIPCION =
  "Aseo del hogar, cuidado personal, alimentos, bebidas, mecatos y productos para mascotas. Arma tu carrito y confirma tu pedido por WhatsApp.";

export const metadata: Metadata = {
  metadataBase: new URL(SITIO_URL),
  title: TITULO,
  description: DESCRIPCION,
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
  themeColor: "#d960d1",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body
        className={`${fraunces.variable} ${workSans.variable} ${jetbrainsMono.variable} font-body`}
      >
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-blanco focus:px-4 focus:py-2 focus:text-textoPrincipal"
        >
          Saltar al contenido
        </a>
        <Header />
        <main id="contenido" className="min-h-[70vh]">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
