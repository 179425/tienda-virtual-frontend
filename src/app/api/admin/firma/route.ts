import { NextResponse } from "next/server";
import { exigirAdmin } from "@/lib/admin/sesion";
import { leerJson } from "@/lib/admin/validar";
import { crearFirmaSubida, esTipoSubida } from "@/lib/admin/firma";

export const dynamic = "force-dynamic";

// Firma una subida a Cloudinary. El navegador sube el archivo directo a Cloudinary
// (no pasa por Vercel, que limita el tamaño de lo que recibe) y la clave secreta
// nunca sale del servidor: solo se entrega la firma, que sirve una vez y por poco tiempo.
export async function POST(request: Request) {
  const bloqueo = await exigirAdmin();
  if (bloqueo) return bloqueo;

  const cuerpo = await leerJson(request);
  if (!esTipoSubida(cuerpo?.tipo)) {
    return NextResponse.json({ error: "Tipo de archivo no válido." }, { status: 400 });
  }

  const firma = crearFirmaSubida(cuerpo.tipo);
  if (!firma) {
    return NextResponse.json(
      { error: "Faltan CLOUDINARY_API_KEY y CLOUDINARY_API_SECRET en el servidor." },
      { status: 503 }
    );
  }
  return NextResponse.json(firma);
}
