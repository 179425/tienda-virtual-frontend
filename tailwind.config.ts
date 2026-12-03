import type { Config } from "tailwindcss";

// Cada color tiene su propio nombre según DÓNDE se usa (no según el tono).
// Aunque hoy varios compartan el mismo código hexadecimal, cambiar uno solo
// afecta a ESE elemento — nunca se mueve a otro sitio por accidente.
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // ===== BLANCO GENÉRICO =====
        // Detalles decorativos puntuales: bordes de avatares, puntos del
        // carrusel de anuncios, fondo del botón flotante "volver" en el producto.
        blanco: "#ffffff",

        // ===== ENCABEZADO (Header, arriba de todo) =====
        encabezadoFondo: "#ffffff", // Fondo de la barra superior (blanco: las fotos de producto destacan)
        encabezadoTexto: "#2A1230", // Menú y el ícono del carrito
        encabezadoLogo: "#A3239B", // Logo "SeArys" (magenta, 6.4:1 sobre blanco)
        encabezadoBorde: "#d960d1", // Línea fucsia bajo la barra superior

        // ===== ACENTO FUCSIA (solo decorativo, texto oscuro encima) =====
        // Hero de la portada, iniciales de categorías y hover del botón "+" rápido.
        acentoFucsia: "#d960d1",

        // ===== BUSCADOR (dentro del encabezado) =====
        // Independiente del encabezado: el buscador siempre debe verse
        // blanco/claro, sin importar qué color tenga el resto del header.
        buscadorFondo: "#FBF3FA", // Fondo de la caja de búsqueda
        buscadorTexto: "#2A1230", // Texto que se escribe y el ícono de lupa

        // ===== BOTÓN PRIMARIO (Agregar al carrito, Ver catálogo) =====
        botonPrimarioFondo: "#A3239B", // magenta: 6.4:1 con texto blanco
        botonPrimarioFondoHover: "#2A1230",
        botonPrimarioTexto: "#ffffff",

        // ===== BOTÓN SECUNDARIO (Confirmar pedido por WhatsApp) =====
        botonSecundarioFondo: "#6EE7A8",
        botonSecundarioTexto: "#2A1230",

        // ===== BOTÓN TERCIARIO (contorno, ej. dentro del carrito) =====
        botonTercerioTexto: "#A3239B",

        // ===== BURBUJA CONTADOR DEL CARRITO (sobre el ícono del header) =====
        notificacionFondo: "#6EE7A8",
        notificacionTexto: "#2A1230",

        // ===== PIE DE PÁGINA (Footer) =====
        piePaginaFondo: "#2A1230",
        piePaginaTexto: "#F6E3F4",

        // ===== TARJETA "RESUMEN" DEL CARRITO =====
        // Independiente del Footer: aunque hoy se vean parecidos, son
        // dos colores separados y se pueden cambiar por separado.
        resumenCarritoFondo: "#2A1230",
        resumenCarritoTexto: "#ffffff",
        resumenCarritoTextoSecundario: "#F6E3F4",

        // ===== SUBTÍTULOS =====
        // H1/H2 de cada página (Tu carrito, Sigue explorando, ¿Por qué
        // comprar en SeArys?) y el nombre + precio del producto/tarjetas.
        textoSubtitulo: "#A3239B",

        // ===== ETIQUETAS PEQUEÑAS =====
        // Categoría, "Precios"/"Variedad"/"Entrega", "Volver al catálogo".
        textoEtiqueta: "#6B4F70",

        // ===== TEXTO PRINCIPAL =====
        // Párrafos y textos normales (descripciones, nombres de producto
        // dentro de tarjetas, textos del carrito). Independiente del
        // buscador y de los textos del footer/resumen.
        textoPrincipal: "#2A1230",

        // ===== ALERTAS =====
        // Mensajes de error, "sin stock" y "carrito vacío". Independiente
        // de los subtítulos, aunque hoy compartan tono.
        textoAlerta: "#C0262D",

        // ===== INSIGNIA SOBRE PRODUCTO (ej. oferta destacada) =====
        insigniaOfertaFondo: "#FFD966", // mantequilla
        insigniaOfertaTexto: "#2A1230",

        // ===== BORDES SUTILES =====
        // Separadores y contornos suaves en tarjetas y botones.
        bordeSuave: "#8A5F86",

        // ===== FONDOS NEUTROS =====
        // Placeholders de imagen, banner de anuncios, tarjetas claras.
        fondoSuave: "#FBF3FA",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        body: ["var(--font-worksans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
