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

// Parte un texto en trozos para marcar lo que coincide con la búsqueda (sin importar
// tildes ni mayúsculas). Se normaliza letra por letra para que las posiciones coincidan
// con el texto original.
export function trocearCoincidencias(
  texto: string,
  terminos: string[]
): { texto: string; marcado: boolean }[] {
  if (terminos.length === 0) return [{ texto, marcado: false }];

  const letras = Array.from(texto);
  const normal = letras.map((c) => {
    const n = normalizarTexto(c);
    return n.length === 1 ? n : c.toLowerCase();
  });
  const plano = normal.join("");
  const marcas = new Array<boolean>(letras.length).fill(false);

  for (const t of terminos) {
    if (!t) continue;
    let desde = 0;
    for (;;) {
      const i = plano.indexOf(t, desde);
      if (i === -1) break;
      for (let k = i; k < i + t.length && k < marcas.length; k++) marcas[k] = true;
      desde = i + t.length;
    }
  }

  const trozos: { texto: string; marcado: boolean }[] = [];
  letras.forEach((c, i) => {
    const ultimo = trozos[trozos.length - 1];
    if (ultimo && ultimo.marcado === marcas[i]) ultimo.texto += c;
    else trozos.push({ texto: c, marcado: marcas[i] });
  });
  return trozos;
}
