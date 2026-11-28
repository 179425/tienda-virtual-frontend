import { createClient } from "@supabase/supabase-js";

// Cliente para el SERVIDOR (rutas /api). Dos diferencias con client.ts:
//  1. Nunca usa caché: el stock y los precios de un pedido deben ser los de
//     este instante, no los de hace 60 segundos.
//  2. Si defines SUPABASE_SERVICE_ROLE_KEY (sin NEXT_PUBLIC_), la usa en vez
//     de la anon key. Hoy no hace falta (estás en desarrollo, sin RLS), pero
//     el día que actives RLS basta con definirla para que los pedidos sigan
//     funcionando sin abrir la tabla al público. NUNCA le pongas el prefijo
//     NEXT_PUBLIC_: esa llave da acceso total.
export function getSupabaseFresco() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const llave =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !llave) return null;

  return createClient(url, llave, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
  });
}
