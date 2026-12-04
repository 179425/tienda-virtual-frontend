import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// Sesión del panel de administración: sin base de datos ni usuarios. La cookie
// guarda "caducidad.firma", donde la firma se calcula con la clave del panel
// (ADMIN_CLAVE). Si alguien cambia la caducidad o no conoce la clave, no puede
// fabricar una cookie válida. Cambiar ADMIN_CLAVE cierra todas las sesiones.

export const NOMBRE_COOKIE_ADMIN = "searys_admin";
export const DURACION_SESION_S = 60 * 60 * 12; // 12 horas

// La clave del panel: mínimo 8 caracteres, o el panel queda desactivado.
export function claveAdmin(): string {
  return process.env.ADMIN_CLAVE ?? "";
}

export function adminConfigurado(): boolean {
  return claveAdmin().length >= 8;
}

function sha256(texto: string): Buffer {
  return createHash("sha256").update(texto).digest();
}

// Compara sin revelar (por el tiempo de respuesta) cuántos caracteres acertó.
export function claveCorrecta(intento: string): boolean {
  if (!adminConfigurado()) return false;
  return timingSafeEqual(sha256(intento), sha256(claveAdmin()));
}

function firmar(caducidad: number): string {
  return createHmac("sha256", `${claveAdmin()}|sesion`).update(String(caducidad)).digest("hex");
}

export function crearToken(ahoraMs: number = Date.now()): string {
  const caducidad = Math.floor(ahoraMs / 1000) + DURACION_SESION_S;
  return `${caducidad}.${firmar(caducidad)}`;
}

export function tokenValido(token: string | undefined, ahoraMs: number = Date.now()): boolean {
  if (!token || !adminConfigurado()) return false;
  const [caducidadTexto, firma] = token.split(".");
  const caducidad = Number(caducidadTexto);
  if (!firma || !Number.isInteger(caducidad)) return false;
  if (caducidad * 1000 < ahoraMs) return false;

  const esperada = Buffer.from(firmar(caducidad));
  const recibida = Buffer.from(firma);
  return esperada.length === recibida.length && timingSafeEqual(esperada, recibida);
}
