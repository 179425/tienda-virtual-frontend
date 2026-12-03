// ---- Limitador básico de pedidos por IP ----
// Frena el spam más simple. Vive en la memoria de cada instancia del servidor,
// así que en Vercel es una ayuda parcial, no una garantía (cuando actives RLS
// y quieras más protección, el siguiente paso es un limitador con Upstash/Redis
// o un captcha como Cloudflare Turnstile).
const VENTANA_MS = 10 * 60 * 1000;
const MAX_PEDIDOS_POR_VENTANA = 6;
const intentos = new Map<string, number[]>();

export function excedeLimite(ip: string): boolean {
  const ahora = Date.now();
  const recientes = (intentos.get(ip) ?? []).filter((t) => ahora - t < VENTANA_MS);

  if (recientes.length >= MAX_PEDIDOS_POR_VENTANA) {
    intentos.set(ip, recientes);
    return true;
  }

  recientes.push(ahora);
  intentos.set(ip, recientes);

  if (intentos.size > 5000) {
    for (const [clave, marcas] of intentos) {
      if (marcas.every((t) => ahora - t >= VENTANA_MS)) intentos.delete(clave);
    }
  }
  return false;
}
