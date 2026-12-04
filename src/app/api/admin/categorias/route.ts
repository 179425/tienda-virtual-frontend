import { NextResponse } from "next/server";
import { exigirAdmin } from "@/lib/admin/sesion";
import { getSupabaseFresco } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

// Categorías que ya existen en la base, para elegirlas en un menú (y no escribirlas distinto cada vez).
export async function GET() {
  const bloqueo = await exigirAdmin();
  if (bloqueo) return bloqueo;

  const db = getSupabaseFresco();
  if (!db) return NextResponse.json({ error: "Supabase no está configurado." }, { status: 503 });

  const unicas = new Set<string>();
  for (let desde = 0; ; desde += 1000) {
    const { data, error } = await db.from("products").select("category").range(desde, desde + 999);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    for (const fila of data ?? []) {
      const c = (fila.category as string | null)?.trim();
      if (c) unicas.add(c);
    }
    if (!data || data.length < 1000) break;
  }

  return NextResponse.json({ categorias: Array.from(unicas).sort((a, b) => a.localeCompare(b, "es")) });
}
