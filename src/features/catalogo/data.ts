import { cache } from "react";
import { supabase } from "@/lib/supabase/client";
import { Producto, ProductoDB, ProductoLista } from "@/lib/supabase/types";
import { slugify } from "@/lib/formato";
import { COLUMNAS_PRODUCTO, mapearProducto } from "./mapeo";

// "cache" de React: dentro de una misma visita, aunque varias partes de la
// página pidan los productos, Supabase se consulta UNA sola vez.
const obtenerFilas = cache(async (): Promise<ProductoDB[]> => {
  if (!supabase) {
    console.error(
      "Supabase no está configurado: revisa NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en .env.local"
    );
    return [];
  }

  const { data, error } = await supabase
    .from("products")
    .select(COLUMNAS_PRODUCTO)
    .order("name", { ascending: true });

  if (error) {
    console.error("Error consultando productos en Supabase:", error.message);
    return [];
  }

  return data as ProductoDB[];
});

export const getProductos = cache(async (): Promise<Producto[]> => {
  const filas = await obtenerFilas();
  return filas.map(mapearProducto);
});

// Para listados: sin la descripción completa, así viaja menos información al navegador.
export const getProductosLista = cache(async (): Promise<ProductoLista[]> => {
  const productos = await getProductos();
  return productos.map((producto) => {
    const { descripcion: _descripcion, ...lista } = producto;
    return lista;
  });
});

export const getCategorias = cache(async (): Promise<string[]> => {
  const productos = await getProductos();
  const unicas = Array.from(new Set(productos.map((p) => p.categoria)));
  // Alfabético, con "Otros" siempre al final.
  return unicas.sort((a, b) => {
    if (a === "Otros") return 1;
    if (b === "Otros") return -1;
    return a.localeCompare(b, "es");
  });
});

// Busca por el id que va al final del slug (una consulta puntual) y, si el
// enlace es de los antiguos (sin id), cae a buscar por nombre para que los
// enlaces ya compartidos sigan funcionando.
export const getProductoPorSlug = cache(async (slug: string): Promise<Producto | undefined> => {
  let porId: Producto | undefined;

  const coincide = slug.match(/-(\d{1,9})$/);
  if (coincide && supabase) {
    const { data, error } = await supabase
      .from("products")
      .select(COLUMNAS_PRODUCTO)
      .eq("id", Number(coincide[1]))
      .maybeSingle();

    if (error) console.error("Error consultando el producto:", error.message);
    if (data) porId = mapearProducto(data as ProductoDB);
    if (porId && porId.slug === slug) return porId;
  }

  const todos = await getProductos();
  const antiguo = todos.find((p) => slugify(p.nombre) === slug);
  return antiguo ?? porId;
});

// Sugerencias para "Sigue explorando": misma categoría primero, solo con stock,
// y un máximo (antes se mostraba TODO el catálogo debajo de cada producto).
export async function getProductosRelacionados(
  producto: ProductoLista,
  limite = 8
): Promise<ProductoLista[]> {
  const todos = await getProductosLista();
  const disponibles = todos.filter((p) => p.id !== producto.id && p.stock > 0);
  const mismaCategoria = disponibles.filter((p) => p.categoria === producto.categoria);
  const otras = disponibles.filter((p) => p.categoria !== producto.categoria);
  return [...mismaCategoria, ...otras].slice(0, limite);
}
