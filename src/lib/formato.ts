// Utilidades de formato compartidas (servidor y navegador).
// Viven aquí, separadas de los datos de Supabase, para que los componentes
// del navegador no arrastren el cliente de la base de datos sin necesidad.

export function formatearPrecio(precio: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(precio);
}

// Quita tildes y pasa a minúsculas: "Jabón" y "jabon" quedan iguales.
export function normalizarTexto(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function slugify(texto: string): string {
  return normalizarTexto(texto)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Ruta de una categoría. Único lugar donde se arma, para que los enlaces no se desincronicen.
export function urlCategoria(categoria: string): string {
  return `/categoria/${slugify(categoria)}`;
}
