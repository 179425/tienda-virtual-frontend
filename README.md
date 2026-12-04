# SeArys — Frontend de tienda virtual

Tienda en Next.js (App Router) + Tailwind + Zustand + Supabase. El cliente arma su
carrito, deja sus datos de entrega y el pedido queda registrado en Supabase (para el POS
de facturación) y se envía por WhatsApp.

## Cómo correrlo

```bash
npm install
cp .env.example .env.local   # y completa los valores
npm run dev
```

Abre http://localhost:3000. Después de cambiar `.env.local` hay que reiniciar `npm run dev`.

## Estructura (por funcionalidad)

```
src/
  app/
    page.tsx                    → inicio + catálogo
    producto/[slug]/            → página de producto (SEO + datos estructurados)
    categoria/[slug]/           → listado por categoría (SEO, se genera sola)
    carrito/                    → carrito + datos de entrega
    api/pedidos/                → crea el pedido (valida precios y stock en el servidor)
    api/carrito/sincronizar/    → precios y stock actuales de lo que hay en el carrito
    sitemap.ts, robots.ts, opengraph-image.tsx, not-found.tsx, error.tsx
  features/
    catalogo/     → datos, listado, filtros, orden, tarjetas
    producto/     → detalle de producto
    carrito/      → estado global del carrito (Zustand)
    checkout/     → configuración del negocio, validación, totales, WhatsApp
    inicio/       → hero y categorías de la home
    anuncios/     → banner de la home (solo aparece si hay anuncios activos)
  components/ui/  → Header, Buscador, Footer, Boton, ImagenProducto
  lib/            → formato, imágenes, URL del sitio, clientes de Supabase
```

## Ajustes del negocio — `src/features/checkout/config.ts`

- `WHATSAPP_NUMERO`: formato internacional sin "+" (ej: `573001234567`).
- `COSTO_DOMICILIO`, `DOMICILIO_GRATIS_DESDE`, `PEDIDO_MINIMO`: en pesos. Con `0`/`null`
  no se muestra ni se cobra nada.
- `ZONA_COBERTURA`, `HORARIO_ATENCION`: textos que aparecen en el carrito y el pie de página.

## Cómo funciona un pedido

1. El navegador genera un **número de pedido** (una vez por intento) y envía a `/api/pedidos` solo **qué productos y cuántos**,
   más los datos de entrega.
2. El servidor lee precios y stock reales de Supabase, calcula el total y valida los datos.
3. Si cambió un precio o se acabó el stock, no se guarda: se actualiza el carrito y se avisa.
4. El pedido se guarda con `web_create_order` (SQL en el repo del POS: `supabase-pedidos-web.sql`), que en una sola operación
   **aparta el stock** (descontando lo que ya prometieron otros pedidos pendientes), **evita duplicados** (mismo número de pedido
   = mismo pedido) y confirma que el precio siga vigente. Cada línea guarda su precio.
5. Con el pedido guardado se abre WhatsApp con el detalle (con el mismo total que se registró). El negocio lo ve al instante en la
   pestaña **Pedidos web** del POS y le escribe al cliente para confirmarlo.
6. Si la conexión se corta, se reintenta una vez con el mismo número: si el pedido sí se había guardado, se devuelve ese mismo.
   Si el servidor falla del todo, la venta no se bloquea: se ofrece enviar el pedido directo por WhatsApp (con su número, para que
   el negocio lo reconozca y no lo duplique).

> Si aún no ejecutaste `supabase-pedidos-web.sql`, la tienda sigue funcionando como antes (guarda directo, sin reservar stock) y
> lo avisa en el log del servidor.

### Datos del cliente en el pedido (opcional)

Para guardar nombre, celular, dirección y notas junto al pedido, agrega estas columnas
(SQL Editor de Supabase):

```sql
alter table public.pending_orders
  add column if not exists customer_name    text,
  add column if not exists customer_phone   text,
  add column if not exists customer_address text,
  add column if not exists notes            text;
```

Si no las agregas, el pedido se guarda igual sin esos datos (el cliente los envía en el mensaje
de WhatsApp). Si prefieres no intentarlo, pon `GUARDAR_DATOS_CLIENTE_EN_PEDIDO = false`.
Recuerda que tu POS debe leer esas columnas si quieres verlas ahí.

## Panel de administración y videos

El panel vive en una ruta oculta: **`/gestion-searys`** (no aparece en menús, ni en el sitemap, y `robots.txt` la excluye).
Para cambiar la dirección, renombra la carpeta `src/app/gestion-searys` y la línea de `src/app/robots.ts`.

**Puesta en marcha (una sola vez):**
1. Ejecuta `supabase-panel-tienda.sql` en Supabase (agrega `video_url` y `web_visible`). Mientras no lo hagas, la tienda funciona igual y el panel avisa.
2. En Vercel (y `.env.local`) define `ADMIN_CLAVE` (mínimo 8 caracteres), `CLOUDINARY_API_KEY` y `CLOUDINARY_API_SECRET`. Sin `ADMIN_CLAVE` el panel queda desactivado.

**Qué se puede hacer:** buscar productos (filtros sin foto, sin categoría, sin video, ocultos), subir foto y video, elegir categoría (o crear una),
editar la descripción, ocultar un producto de la tienda y administrar los anuncios de la portada.

**Cómo funciona la subida:** el servidor firma la subida y el navegador envía el archivo directo a Cloudinary; la clave secreta nunca sale del servidor.
Las fotos se reducen a 1200 px antes de subir. Los videos se validan antes (MP4/MOV/WebM, máx. 20 s y 40 MB). Al mostrarlos, Cloudinary los entrega
reducidos (540 px, calidad automática) y el feed solo carga el video que se ve y el siguiente.
Los archivos reemplazados no se borran de Cloudinary: de vez en cuando limpia la carpeta `searys-store` desde su panel.

**Feed vertical:** `/videos`. Aparece el botón "Ver en video" en la portada solo si hay al menos un producto con video.

**Antes de publicar:** el panel se protege con una clave compartida (suficiente para empezar). Cuando actives RLS, este panel sigue funcionando
porque usa `SUPABASE_SERVICE_ROLE_KEY` en el servidor; el paso siguiente sería pasar a usuarios con Supabase Auth.

## Seguridad: RLS (para cuando termines el desarrollo)

Por ahora estás en desarrollo sin RLS y todo funciona con la anon key. **Antes de publicar**
conviene activarlo, porque la anon key viaja en el navegador y cualquiera puede usarla.

Cuando lo actives, haz esto en este orden:

1. En Vercel (y `.env.local`), agrega `SUPABASE_SERVICE_ROLE_KEY` (**sin** `NEXT_PUBLIC_`). Las
   rutas `/api` la usan automáticamente en lugar de la anon key, así los pedidos siguen
   funcionando aunque la tabla quede cerrada al público.
2. En el SQL Editor:

```sql
-- Lectura pública solo de lo que muestra la tienda
alter table public.products enable row level security;
create policy "Lectura publica de productos" on public.products for select using (true);

alter table public.anuncios enable row level security;
create policy "Lectura publica de anuncios" on public.anuncios for select using (activo = true);

-- Todo lo demás queda cerrado para la anon key (sin políticas públicas)
alter table public.pending_orders enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
alter table public.suppliers enable row level security;
alter table public.receptions enable row level security;
alter table public.users enable row level security;
```

3. Revisa que tu app de inventario/POS siga entrando (si usa la anon key sin sesión, deberá
   usar sesión autenticada o su propia service key).

Mientras no actives RLS: `/api/pedidos` incluye validación en el servidor, un campo trampa
anti-spam y un límite de 6 pedidos por IP cada 10 minutos (parcial en Vercel, porque la memoria
no se comparte entre instancias).

## SEO

Define `NEXT_PUBLIC_SITE_URL` en producción (ej. `https://tu-dominio.com`). Con eso se generan
enlaces canónicos, `sitemap.xml`, `robots.txt`, la imagen al compartir el enlace y los datos
estructurados de cada producto (precio y disponibilidad para Google).

Las URLs de producto ahora terminan en el id (`/producto/jabon-liquido-12`). Los enlaces
antiguos siguen funcionando y redirigen al nuevo.

## Si el catálogo aparece vacío

Revisa la consola del servidor (la terminal de `npm run dev`) y del navegador (F12):
- `.env.local` con la URL o la key mal copiadas (y reiniciar el servidor).
- RLS activado sin política de lectura para `products`.

## Imágenes de productos

Las imágenes de dominios no autorizados en `next.config.mjs` se muestran sin optimizar en vez
de romper la página. Si usas un dominio nuevo con frecuencia, agrégalo en `next.config.mjs` y en
`src/lib/imagenes.ts` para que también se optimice.

## Publicar en Vercel

Conecta el repositorio desde vercel.com y define las variables de `.env.example` en
*Settings → Environment Variables*. Cada push a la rama principal publica una versión nueva.

> Versión: Next.js 15 + React 19 (Node 18.18 o superior). `npm audit` aún marca avisos menores
> dentro de las dependencias internas de Next que solo se corrigen en Next 16 (cambio mayor).
