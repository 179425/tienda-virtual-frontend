import type { Config } from "tailwindcss";

// Paleta "Oro y negro": negro puro para la estructura (encabezado, portada, pie, resumen),
// blanco para el catálogo (las fotos mandan) y oro como único acento.
//
// Dos oros, cada uno para su fondo:
//   - Oro brillante #D4AF37: solo sobre negro, o como relleno con texto negro (10:1).
//   - Oro profundo  #8A6508: para texto sobre blanco (precios, títulos, enlaces; 5,3:1).
//
// Cada color tiene su propio nombre según DÓNDE se usa. Aunque varios compartan el mismo
// hexadecimal, cambiar uno solo afecta a ESE elemento.
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        blanco: "#ffffff",

        // ===== ACENTO ORO (relleno decorativo con texto negro encima) =====
        // Iniciales de categorías, insignias, botón de WhatsApp y el filete doble.
        acentoOro: "#D4AF37",
        fondoChampan: "#EADBAA", // oro muy claro, para fondos suaves con texto negro

        // ===== ENCABEZADO =====
        encabezadoFondo: "#000000",
        encabezadoTexto: "#F4EFE2", // menú (marfil: 18:1 sobre negro)
        encabezadoLogo: "#D4AF37",

        // ===== BUSCADOR (dentro del encabezado) =====
        buscadorFondo: "#F5F4F0",
        buscadorTexto: "#1A1A1A",

        // ===== BOTÓN PRIMARIO (Agregar, Ver catálogo): negro con oro =====
        botonPrimarioFondo: "#000000",
        botonPrimarioFondoHover: "#D4AF37",
        botonPrimarioTexto: "#D4AF37",
        botonPrimarioTextoHover: "#000000",

        // ===== BOTÓN SECUNDARIO (Confirmar pedido por WhatsApp): oro macizo =====
        botonSecundarioFondo: "#D4AF37",
        botonSecundarioTexto: "#000000",

        // ===== BOTÓN TERCIARIO (contorno) =====
        botonTercerioTexto: "#8A6508",

        // ===== CONTADOR DEL CARRITO =====
        notificacionFondo: "#D4AF37",
        notificacionTexto: "#000000",

        // ===== PIE DE PÁGINA =====
        piePaginaFondo: "#000000",
        piePaginaTexto: "#D9D4C7",

        // ===== TARJETA "RESUMEN" DEL CARRITO =====
        resumenCarritoFondo: "#000000",
        resumenCarritoTexto: "#ffffff",
        resumenCarritoTextoSecundario: "#D9D4C7",

        // ===== TEXTOS =====
        textoSubtitulo: "#8A6508", // títulos de página, precios y enlaces
        textoEtiqueta: "#6B6558", // categoría y etiquetas pequeñas
        textoPrincipal: "#1A1A1A",
        textoAlerta: "#B3201F", // errores y "carrito vacío"

        // ===== INSIGNIA SOBRE PRODUCTO =====
        insigniaOfertaFondo: "#D4AF37",
        insigniaOfertaTexto: "#000000",

        // ===== BORDES Y FONDOS NEUTROS =====
        bordeSuave: "#8A7442", // contorno de campos (4,5:1); en tarjetas se usa con opacidad
        fondoSuave: "#F5F4F0",
      },
      // Esquinas casi rectas: el estilo es de joyería, no de aplicación. Los círculos
      // (categorías, carrito, botón "+") siguen usando rounded-full.
      borderRadius: {
        xl: "0.125rem",
        "2xl": "0.125rem",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
