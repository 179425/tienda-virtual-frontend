// Llamadas del panel a /api/admin/*. Si la sesión terminó (401) recarga la
// página, que vuelve a mostrar la pantalla de la clave. (La pantalla de la clave
// misma pide no recargar, para poder mostrar "Clave incorrecta".)
export class ErrorApi extends Error {
  constructor(mensaje: string, public estado: number) {
    super(mensaje);
  }
}

export async function llamar<T>(
  url: string,
  opciones: RequestInit = {},
  recargarSiExpira = true
): Promise<T> {
  const respuesta = await fetch(url, {
    ...opciones,
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...opciones.headers },
  });
  const datos = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    if (respuesta.status === 401 && recargarSiExpira && typeof window !== "undefined") window.location.reload();
    throw new ErrorApi(datos.error ?? "Algo salió mal. Inténtalo de nuevo.", respuesta.status);
  }
  return datos as T;
}
