import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { exigirAdmin } from "@/lib/admin/sesion";
import { getSupabaseFresco } from "@/lib/supabase/server";
import { enlaceAnuncioOpcional, leerJson, urlCloudinaryOpcional } from "@/lib/admin/validar";

export const dynamic = "force-dynamic";

const COLUMNAS = "id, tipo, media_url, link_url, orden, activo";

export async function GET() {
  const bloqueo = await exigirAdmin();
  if (bloqueo) return bloqueo;

  const db = getSupabaseFresco();
  if (!db) return NextResponse.json({ error: "Supabase no está configurado." }, { status: 503 });

  const { data, error } = await db.from("anuncios").select(COLUMNAS).order("orden", { ascending: true });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ anuncios: data });
}

// Crea un anuncio nuevo (queda activo y al final de la lista).
export async function POST(request: Request) {
  const bloqueo = await exigirAdmin();
  if (bloqueo) return bloqueo;

  const cuerpo = await leerJson(request);
  const tipo = cuerpo?.tipo;
  const media = urlCloudinaryOpcional(cuerpo?.media_url);
  const enlace = enlaceAnuncioOpcional(cuerpo?.link_url ?? null);

  if (tipo !== "imagen" && tipo !== "video") return NextResponse.json({ error: "Tipo no válido." }, { status: 400 });
  if (!media) return NextResponse.json({ error: "Falta la imagen o el video." }, { status: 400 });
  if (enlace === undefined) {
    return NextResponse.json({ error: "El enlace debe empezar con / o con https://" }, { status: 400 });
  }

  const db = getSupabaseFresco();
  if (!db) return NextResponse.json({ error: "Supabase no está configurado." }, { status: 503 });

  const { data: ultimo } = await db
    .from("anuncios")
    .select("orden")
    .order("orden", { ascending: false })
    .limit(1)
    .maybeSingle();
  const orden = Number(ultimo?.orden ?? 0) + 1;

  const { data, error } = await db
    .from("anuncios")
    .insert({ tipo, media_url: media, link_url: enlace, orden, activo: true })
    .select(COLUMNAS)
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  revalidatePath("/", "layout");
  return NextResponse.json({ anuncio: data });
}
