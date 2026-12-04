-- ============================================================
-- Panel de la tienda: columnas nuevas en "products"
-- Pégalo en Supabase > SQL Editor y ejecútalo. Es seguro repetirlo.
-- Hasta que lo ejecutes, la tienda funciona igual (sin videos ni ocultar productos).
-- ============================================================

-- Enlace del video de Cloudinary (feed vertical /videos)
alter table public.products add column if not exists video_url text;

-- false = el producto no se muestra ni se puede pedir en la tienda
-- (en tu sistema de inventario sigue existiendo con normalidad)
alter table public.products add column if not exists web_visible boolean not null default true;
