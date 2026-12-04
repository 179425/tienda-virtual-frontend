import { esUrlCloudinary } from "@/lib/cloudinary";

// Validaciones de lo que llega a las rutas /api/admin (nunca se confía en el navegador).

export function idValido(texto: string): number | null {
  if (!/^\d{1,9}$/.test(texto)) return null;
  const n = Number(texto);
  return n > 0 ? n : null;
}

// Texto opcional con límite. "" se guarda como null. Devuelve undefined si es inválido.
export function textoOpcional(valor: unknown, max: number): string | null | undefined {
  if (valor === null) return null;
  if (typeof valor !== "string") return undefined;
  const limpio = valor.trim();
  if (limpio.length > max) return undefined;
  return limpio === "" ? null : limpio;
}

// Enlace de Cloudinary (o vacío para quitar el archivo). undefined si es inválido.
export function urlCloudinaryOpcional(valor: unknown): string | null | undefined {
  if (valor === null || valor === "") return null;
  if (typeof valor !== "string" || valor.length > 500) return undefined;
  return esUrlCloudinary(valor) ? valor : undefined;
}

// Enlace de un anuncio: ruta interna ("/categoria/aseo") o https.
export function enlaceAnuncioOpcional(valor: unknown): string | null | undefined {
  const texto = textoOpcional(valor, 300);
  if (texto === null || texto === undefined) return texto;
  if (texto.startsWith("/") && !texto.startsWith("//")) return texto;
  try {
    return new URL(texto).protocol === "https:" ? texto : undefined;
  } catch {
    return undefined;
  }
}

export async function leerJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const cuerpo = await request.json();
    return cuerpo && typeof cuerpo === "object" && !Array.isArray(cuerpo)
      ? (cuerpo as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}
