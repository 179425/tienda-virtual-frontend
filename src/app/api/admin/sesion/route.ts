import { NextResponse } from "next/server";
import { excedeLimiteAdmin } from "@/lib/limitador";
import { leerJson } from "@/lib/admin/validar";
import {
  adminConfigurado,
  claveCorrecta,
  crearToken,
  DURACION_SESION_S,
  NOMBRE_COOKIE_ADMIN,
} from "@/lib/admin/token";

export const dynamic = "force-dynamic";

// Entrar al panel: compara la clave con ADMIN_CLAVE y deja una cookie de sesión.
export async function POST(request: Request) {
  if (!adminConfigurado()) {
    return NextResponse.json(
      { error: "El panel está desactivado: define ADMIN_CLAVE (mínimo 8 caracteres) en el servidor." },
      { status: 503 }
    );
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "desconocida";
  if (excedeLimiteAdmin(ip)) {
    return NextResponse.json({ error: "Demasiados intentos. Espera unos minutos." }, { status: 429 });
  }

  const cuerpo = await leerJson(request);
  const clave = typeof cuerpo?.clave === "string" ? cuerpo.clave : "";

  if (!claveCorrecta(clave)) {
    // Pequeña pausa para que adivinar claves sea más lento.
    await new Promise((r) => setTimeout(r, 400));
    return NextResponse.json({ error: "Clave incorrecta." }, { status: 401 });
  }

  const respuesta = NextResponse.json({ ok: true });
  respuesta.cookies.set(NOMBRE_COOKIE_ADMIN, crearToken(), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DURACION_SESION_S,
  });
  return respuesta;
}

// Salir del panel.
export async function DELETE() {
  const respuesta = NextResponse.json({ ok: true });
  respuesta.cookies.set(NOMBRE_COOKIE_ADMIN, "", { path: "/", maxAge: 0 });
  return respuesta;
}
