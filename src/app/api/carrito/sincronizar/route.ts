import { NextResponse } from "next/server";
import { obtenerProductosFrescos } from "@/features/catalogo/servidor";
import { aProductoCarrito } from "@/lib/producto";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Recibe los ids que hay en el carrito y devuelve precio y stock ACTUALES.
// El carrito del navegador solo guarda una copia; esta ruta la mantiene al día.
export async function POST(request: Request) {
  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Solicitud inválida." }, { status: 400 });
  }

  const bruto = (cuerpo as { ids?: unknown } | null)?.ids;
  if (!Array.isArray(bruto) || bruto.length > 100) {
    return NextResponse.json({ ok: false, error: "Solicitud inválida." }, { status: 400 });
  }

  const ids = Array.from(
    new Set(bruto.map((x) => Number(x)).filter((n) => Number.isInteger(n) && n > 0))
  );

  try {
    const productos = await obtenerProductosFrescos(ids);
    return NextResponse.json({ ok: true, productos: productos.map(aProductoCarrito) });
  } catch (error) {
    console.error("Error sincronizando el carrito:", error);
    return NextResponse.json({ ok: false, error: "No pudimos revisar el carrito." }, { status: 500 });
  }
}
