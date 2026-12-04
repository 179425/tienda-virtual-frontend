import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { adminConfigurado, NOMBRE_COOKIE_ADMIN, tokenValido } from "./token";

export async function haySesionAdmin(): Promise<boolean> {
  const almacen = await cookies();
  return tokenValido(almacen.get(NOMBRE_COOKIE_ADMIN)?.value);
}

// Para las rutas /api/admin/*: devuelve una respuesta de error si no se puede
// continuar, o null si la persona tiene sesión y puede seguir.
export async function exigirAdmin(): Promise<NextResponse | null> {
  if (!adminConfigurado()) {
    return NextResponse.json(
      { error: "El panel está desactivado: define ADMIN_CLAVE (mínimo 8 caracteres) en el servidor." },
      { status: 503 }
    );
  }
  if (!(await haySesionAdmin())) {
    return NextResponse.json({ error: "Tu sesión terminó. Vuelve a ingresar la clave." }, { status: 401 });
  }
  return null;
}
