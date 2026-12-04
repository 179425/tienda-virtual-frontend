import { NextResponse } from "next/server";
import { exigirAdmin } from "@/lib/admin/sesion";
import { getSupabaseFresco } from "@/lib/supabase/server";
import { consultarConFallback } from "@/lib/supabase/columnas";
import { ProductoDB } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

const POR_PAGINA = 30;
const FILTROS = ["todos", "sinfoto", "sincategoria", "sinvideo", "ocultos"] as const;

// Lista de productos para el panel, con búsqueda, filtros y paginación.
export async function GET(request: Request) {
  const bloqueo = await exigirAdmin();
  if (bloqueo) return bloqueo;

  const db = getSupabaseFresco();
  if (!db) return NextResponse.json({ error: "Supabase no está configurado." }, { status: 503 });

  const { searchParams } = new URL(request.url);
  const busqueda = (searchParams.get("q") ?? "").trim().slice(0, 60).replace(/[%_,()*]/g, " ");
  const filtroPedido = searchParams.get("filtro") ?? "todos";
  const filtro = (FILTROS as readonly string[]).includes(filtroPedido) ? filtroPedido : "todos";
  const desde = Math.max(0, Math.min(Number(searchParams.get("desde")) || 0, 100000));

  const { data, error, faltaSql } = await consultarConFallback((columnas) => {
    const conVideo = columnas.includes("video_url");
    let consulta = db.from("products").select(columnas).order("name", { ascending: true });

    if (busqueda) consulta = consulta.ilike("name", `%${busqueda}%`);
    if (filtro === "sinfoto") consulta = consulta.or("image_url.is.null,image_url.eq.");
    if (filtro === "sincategoria") consulta = consulta.or("category.is.null,category.eq.");
    if (filtro === "sinvideo" && conVideo) consulta = consulta.or("video_url.is.null,video_url.eq.");
    // Sin las columnas nuevas no puede haber productos ocultos.
    if (filtro === "ocultos") consulta = conVideo ? consulta.eq("web_visible", false) : consulta.eq("id", -1);

    return consulta.range(desde, desde + POR_PAGINA); // una fila de más para saber si hay otra página
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const filas = data as unknown as ProductoDB[];
  const productos = filas.slice(0, POR_PAGINA).map((f) => ({
    id: f.id,
    nombre: f.name,
    categoria: f.category ?? "",
    descripcion: f.description ?? "",
    imagen: f.image_url ?? "",
    video: f.video_url ?? "",
    visible: f.web_visible !== false,
    precio: Number(f.sale_price ?? 0),
    stock: Number(f.quantity ?? 0),
  }));

  return NextResponse.json({ productos, hayMas: filas.length > POR_PAGINA, faltaSql });
}
