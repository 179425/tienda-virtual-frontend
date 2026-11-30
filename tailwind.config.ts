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
        encabezadoFondo: "#d960d1", // Fondo de la barra superior
        encabezadoTexto: "#2A1230", // Logo, menú y el ícono del carrito (tinta oscura: 5.4:1 sobre el fucsia)

        // ===== BUSCADOR (dentro del encabezado) =====
        // Independiente del encabezado: el buscador siempre debe verse
        // blanco/claro, sin importar qué color tenga el resto del header.
        buscadorFondo: "#ffffff", // Fondo de la caja de búsqueda
        buscadorTexto: "#2A1230", // Texto que se escribe y el ícono de lupa

        // ===== BOTÓN PRIMARIO (Agregar al carrito, Ver catálogo) =====
        botonPrimarioFondo: "#d960d1",
        botonPrimarioFondoHover: "#2A1230",
        botonPrimarioTexto: "#2A1230",

        // ===== BOTÓN SECUNDARIO (Confirmar pedido por WhatsApp) =====
        botonSecundarioFondo: "#6EE7A8",
        botonSecundarioTexto: "#2A1230",

        // ===== BOTÓN TERCIARIO (contorno, ej. dentro del carrito) =====
        botonTercerioTexto: "#8F1F89",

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
        textoSubtitulo: "#8F1F89",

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
        bordeSuave: "#B58AB0",

        // ===== FONDOS NEUTROS =====
        // Placeholders de imagen, banner de anuncios, tarjetas claras.
        fondoSuave: "#FCEBFA",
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
