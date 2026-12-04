import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { exigirAdmin } from "@/lib/admin/sesion";
import { getSupabaseFresco } from "@/lib/supabase/server";
import { enlaceAnuncioOpcional, idValido, leerJson } from "@/lib/admin/validar";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const bloqueo = await exigirAdmin();
  if (bloqueo) return bloqueo;

  const id = idValido((await params).id);
  if (!id) return NextResponse.json({ error: "Anuncio no válido." }, { status: 400 });

  const cuerpo = await leerJson(request);
  if (!cuerpo) return NextResponse.json({ error: "Datos no válidos." }, { status: 400 });

  const cambios: Record<string, boolean | number | string | null> = {};
  if ("activo" in cuerpo) {
    if (typeof cuerpo.activo !== "boolean") return NextResponse.json({ error: "Valor no válido." }, { status: 400 });
    cambios.activo = cuerpo.activo;
  }
  if ("orden" in cuerpo) {
    if (!Number.isInteger(cuerpo.orden)) return NextResponse.json({ error: "Orden no válido." }, { status: 400 });
    cambios.orden = cuerpo.orden as number;
  }
  if ("link_url" in cuerpo) {
    const v = enlaceAnuncioOpcional(cuerpo.link_url);
    if (v === undefined) return NextResponse.json({ error: "El enlace debe empezar con / o con https://" }, { status: 400 });
    cambios.link_url = v;
  }
  if (Object.keys(cambios).length === 0) return NextResponse.json({ error: "No hay cambios." }, { status: 400 });

  const db = getSupabaseFresco();
  if (!db) return NextResponse.json({ error: "Supabase no está configurado." }, { status: 503 });

  const { error } = await db.from("anuncios").update(cambios).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const bloqueo = await exigirAdmin();
  if (bloqueo) return bloqueo;

  const id = idValido((await params).id);
  if (!id) return NextResponse.json({ error: "Anuncio no válido." }, { status: 400 });

  const db = getSupabaseFresco();
  if (!db) return NextResponse.json({ error: "Supabase no está configurado." }, { status: 503 });

  const { error } = await db.from("anuncios").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
