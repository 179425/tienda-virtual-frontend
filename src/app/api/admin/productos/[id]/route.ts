import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { exigirAdmin } from "@/lib/admin/sesion";
import { getSupabaseFresco } from "@/lib/supabase/server";
import { consultarConFallback, faltaColumna } from "@/lib/supabase/columnas";
import { idValido, leerJson, textoOpcional, urlCloudinaryOpcional } from "@/lib/admin/validar";

export const dynamic = "force-dynamic";

// Cambia solo lo que llega en el cuerpo: foto, video, categoría, descripción o visibilidad.
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const bloqueo = await exigirAdmin();
  if (bloqueo) return bloqueo;

  const id = idValido((await params).id);
  if (!id) return NextResponse.json({ error: "Producto no válido." }, { status: 400 });

  const cuerpo = await leerJson(request);
  if (!cuerpo) return NextResponse.json({ error: "Datos no válidos." }, { status: 400 });

  const cambios: Record<string, string | boolean | null> = {};

  if ("categoria" in cuerpo) {
    const v = textoOpcional(cuerpo.categoria, 60);
    if (v === undefined) return NextResponse.json({ error: "La categoría es muy larga (máximo 60)." }, { status: 400 });
    cambios.category = v;
  }
  if ("descripcion" in cuerpo) {
    const v = textoOpcional(cuerpo.descripcion, 1000);
    if (v === undefined) return NextResponse.json({ error: "La descripción es muy larga (máximo 1000)." }, { status: 400 });
    cambios.description = v;
  }
  if ("imagen" in cuerpo) {
    const v = urlCloudinaryOpcional(cuerpo.imagen);
    if (v === undefined) return NextResponse.json({ error: "La foto debe estar en Cloudinary." }, { status: 400 });
    cambios.image_url = v;
  }
  if ("video" in cuerpo) {
    const v = urlCloudinaryOpcional(cuerpo.video);
    if (v === undefined) return NextResponse.json({ error: "El video debe estar en Cloudinary." }, { status: 400 });
    cambios.video_url = v;
  }
  if ("visible" in cuerpo) {
    if (typeof cuerpo.visible !== "boolean") return NextResponse.json({ error: "Visibilidad no válida." }, { status: 400 });
    cambios.web_visible = cuerpo.visible;
  }
  if (Object.keys(cambios).length === 0) {
    return NextResponse.json({ error: "No hay cambios para guardar." }, { status: 400 });
  }

  const db = getSupabaseFresco();
  if (!db) return NextResponse.json({ error: "Supabase no está configurado." }, { status: 503 });

  const { data, error } = await consultarConFallback((columnas) =>
    db.from("products").update(cambios).eq("id", id).select(columnas).maybeSingle()
  );

  if (error) {
    if (faltaColumna(error)) {
      return NextResponse.json(
        { error: "Falta ejecutar supabase-panel-tienda.sql en Supabase (columnas video_url y web_visible)." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "El producto ya no existe." }, { status: 404 });

  // La tienda guarda las páginas 60 s: así el cambio se ve de inmediato.
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
