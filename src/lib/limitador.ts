// ---- Limitadores básicos por IP ----
// Frenan el spam más simple. Viven en la memoria de cada instancia del servidor,
// así que en Vercel son una ayuda parcial, no una garantía (cuando actives RLS
// y quieras más protección, el siguiente paso es un limitador con Upstash/Redis
// o un captcha como Cloudflare Turnstile).
function crearLimitador(ventanaMs: number, maximo: number) {
  const intentos = new Map<string, number[]>();

  return function excede(ip: string): boolean {
    const ahora = Date.now();
    const recientes = (intentos.get(ip) ?? []).filter((t) => ahora - t < ventanaMs);

    if (recientes.length >= maximo) {
      intentos.set(ip, recientes);
      return true;
    }

    recientes.push(ahora);
    intentos.set(ip, recientes);

    if (intentos.size > 5000) {
      for (const [clave, marcas] of intentos) {
        if (marcas.every((t) => ahora - t >= ventanaMs)) intentos.delete(clave);
      }
    }
    return false;
  };
}

// Pedidos: 6 cada 10 minutos por IP.
export const excedeLimite = crearLimitador(10 * 60 * 1000, 6);

// Intentos de clave del panel de administración: 8 cada 10 minutos por IP.
export const excedeLimiteAdmin = crearLimitador(10 * 60 * 1000, 8);
