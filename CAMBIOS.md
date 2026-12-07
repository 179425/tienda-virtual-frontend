# Octava ronda: panel de administración y feed de videos

- **Panel oculto** `/gestion-searys` con clave (`ADMIN_CLAVE`): productos (foto, video, categoría, descripción, visible), anuncios de la portada.
- **Subida firmada a Cloudinary** (fotos reducidas antes de subir; videos validados y entregados optimizados).
- **Feed vertical** `/videos` estilo TikTok: un solo video activo, el siguiente precargado, botón Agregar al carrito.
- **Productos ocultos** (`web_visible = false`): no se muestran ni se pueden pedir.
- **SQL nuevo:** `supabase-panel-tienda.sql` (la tienda funciona sin él, con aviso).
- Botón de WhatsApp: se quitó el contorno verde que quedaba del estilo anterior.
- Pruebas nuevas: sesión, firma de Cloudinary (con el ejemplo oficial), validaciones, respaldo sin SQL.

---

# Séptima ronda: encabezado dinámico

- El encabezado queda fijo **solo en la portada**, y se encoge un poco al bajar (logo, carrito y espacios). Vuelve a su tamaño al subir cerca del inicio.
- En categorías, productos y carrito el encabezado se desplaza con la página y no estorba.
- Se cambia en `src/components/ui/Header.tsx` (`fijo` decide dónde se queda pegado).

---

# Sexta ronda: oro y negro

- **Paleta:** negro puro para encabezado, portada, pie y resumen del carrito; blanco para el catálogo; oro como único acento. Dos oros: `#D4AF37` (sobre negro o como relleno con texto negro, 10:1) y `#8A6508` (texto sobre blanco, 5,3:1).
- **Tipografía:** títulos en Marcellus (clásica, de rótulo grabado) y texto en Jost. Las fuentes se cargan en `src/app/layout.tsx`.
- **Elemento firma:** el filete doble dorado (`.filete-doble` en `globals.css`) bajo el encabezado y sobre el pie de página.
- **Formas:** esquinas casi rectas (se cambian en `borderRadius` de `tailwind.config.ts`); los círculos de categorías, carrito y botón "+" se mantienen.
- **Botones:** primario negro con oro (al pasar el mouse se invierte); el de confirmar por WhatsApp es oro macizo.
- Íconos, imagen para compartir, color del navegador móvil y la imagen "Sin imagen" actualizados al nuevo estilo.
- Para volver a la paleta anterior (encabezado blanco y magenta), restaurar `tailwind.config.ts`, `layout.tsx` y los componentes desde la "Quinta ronda".

---

# Quinta ronda: paleta con encabezado blanco

- Encabezado blanco con línea fucsia; logo, precios, subtítulos y botón primario en magenta `#A3239B` (6,4:1 con texto blanco).
- El fucsia `#d960d1` queda como acento (`acentoFucsia`): hero, iniciales de categorías y hover del botón "+".
- Botón de WhatsApp (menta) con contorno fino; bordes de campos más oscuros; fondos suaves menos rosados (`#FBF3FA`).
- Textos con opacidad baja (`/40`, `/50`, `/60`) subidos para cumplir contraste AA.
- Para volver a la paleta anterior: restaurar los valores de `tailwind.config.ts` (la anterior está en la "Tercera ronda").

---

# Cuarta ronda: envío del pedido al punto de venta

- **Stock apartado:** `web_create_order` (SQL) descuenta del disponible lo prometido por otros pedidos pendientes (24 h). Ya no se vende dos veces la última unidad.
- **Sin duplicados:** el navegador genera el número de pedido por intento; un reintento devuelve el pedido ya guardado (también tras caerse la red: hay un reintento automático).
- **Datos del cliente:** el respaldo ya no oculta errores que no son de columnas faltantes (solo `PGRST204` / `42703`).
- **Precio por línea** en `pending_orders.items`: el POS avisa si cambió.
- **Mensaje de respaldo por WhatsApp** incluye el número de pedido.
- **Pruebas:** `npm test` (11 pruebas de `/api/pedidos`).
- IVA: confirmado en el POS que `sale_price` ya incluye impuestos; no requiere cambios aquí.

Requiere ejecutar `supabase-pedidos-web.sql` (viene en el repo del POS).

---

# Tercera ronda: paleta de color

Se mantiene el fucsia `#d960d1` y el resto se armó alrededor de él (todo se cambia desde `tailwind.config.ts`):

| Papel | Color | Uso |
|---|---|---|
| Fucsia (principal, sin cambios) | `#d960d1` | Encabezado, hero, botón primario |
| Ciruela | `#2A1230` | Texto, pie de página, resumen del carrito (antes café) |
| Magenta profundo | `#8F1F89` | Títulos, precios, enlaces (antes rojo) |
| Menta | `#6EE7A8` | Botón de WhatsApp, contador del carrito (antes verde neón) |
| Mantequilla | `#FFD966` | Insignia "Últimas unidades" |
| Rosa suave | `#FCEBFA` | Fondos suaves (antes crema) |
| Rojo | `#C0262D` | Solo errores y "agotado" |

Todos los pares de texto y fondo cumplen contraste AA (el más bajo es 5,3:1). El aro de foco ahora lleva halo blanco para verse también sobre fondos oscuros.

---

# Segunda ronda: diseño, velocidad, SEO y Next 15

**Next 15**
- Next 15.5 + React 19. `params` ahora es asíncrono en las páginas; tipos de React 19 al día.
- Se quitó `dangerouslyAllowSVG` (innecesario) y se agregaron cabeceras de seguridad.

**Diseño**
- Portada nueva: título claro, botón a WhatsApp y cobertura/horario si están configurados. Ya no se muestra el recuadro "Espacio para anuncio" cuando no hay anuncios.
- Contraste corregido (WCAG AA): texto oscuro sobre el fucsia, botón primario legible, etiquetas más oscuras.
- Tipografía: Bricolage Grotesque + Work Sans (antes 3 fuentes). Sin etiquetas en mayúsculas ni fuente monoespaciada.
- Tarjetas de producto cuadradas con botón "+" para agregar al carrito sin entrar al producto.
- Categorías como accesos rápidos bajo el hero; banner de anuncios sin tapar la imagen, con pausa si el sistema pide menos movimiento.

**Velocidad**
- El primer bloque de productos llega ya en el HTML (antes el catálogo esperaba a JavaScript).
- Imágenes prioritarias (LCP), AVIF/WebP y caché de 30 días; el banner usa `next/image`.
- Una fuente menos; secciones bajo el pliegue con `content-visibility`.
- Páginas de producto generadas bajo demanda y renovadas cada 60 s.

**SEO**
- Páginas `/categoria/[slug]` (HTML estático, con título, descripción y canónico propios).
- Datos estructurados: Store, WebSite con búsqueda, Product con vendedor y estado, BreadcrumbList, ItemList.
- Migas de pan visibles, enlaces de categorías en el pie, sitemap con categorías y fecha, manifest e ícono.
- Plantilla de título "… — SeArys" y canónico en la home (los filtros `?buscar=` no duplican contenido).

---

# Qué cambió

**Pedidos y seguridad**
- Nuevo `/api/pedidos`: el servidor calcula el total con los precios reales, valida stock y datos, y guarda el pedido. El navegador ya no inserta en `pending_orders`.
- Si cambió un precio o stock durante la compra, se avisa y se actualiza el carrito.
- Campo trampa anti-spam y límite de pedidos por IP.
- WhatsApp se abre dentro del clic (no lo bloquean los celulares) y hay pantalla de confirmación.
- Si el servidor falla, se puede seguir por WhatsApp.

**Compra**
- Formulario de entrega (nombre, celular, dirección, notas) con validación; se recuerda en el dispositivo.
- Domicilio, pedido mínimo, cobertura y horario configurables.
- Stock respetado en carrito y producto (incluye lo que ya está en el carrito).
- El carrito guarda solo lo necesario y se revisa contra el inventario al abrirlo.
- "Agotado" en tarjetas y página de producto; los agotados van al final.

**Rendimiento**
- Una sola consulta de productos por visita (antes eran 2–4); consulta puntual por producto.
- El catálogo envía listados livianos y muestra de 24 en 24.
- URLs de producto con id (no se rompen al renombrar); enlaces viejos redirigen.
- "Sigue explorando" muestra 8 relacionados, no todo el catálogo.
- Imágenes que no rompen la página aunque su dominio no esté autorizado.

**Búsqueda y navegación**
- Búsqueda sin tildes, por varias palabras y en vivo; categorías visibles con estado activo, orden por nombre/precio, "Limpiar filtros".

**SEO**
- Metadatos, Open Graph, imagen para compartir, datos estructurados de producto, sitemap, robots, 404 y página de error.

## Mejoras de experiencia de usuario (diciembre 2026)

- **Barra flotante del carrito** (`components/ui/BarraCarrito.tsx`): resumen y aviso "Agregado" en todas las páginas.
- **Información de entrega y pago** (`features/checkout/InfoEntrega.tsx`): franja en la portada y tarjeta en el carrito. Se alimenta de `checkout/config.ts` (nuevo `MEDIOS_PAGO`). **Completa ZONA_COBERTURA, HORARIO_ATENCION, COSTO_DOMICILIO y MEDIOS_PAGO.**
- **Búsqueda** lleva al catálogo al escribir; **volver** en el producto usa el historial real (`BotonVolver`); **"Mostrar más"** se recuerda por búsqueda/filtro.
- **Carrito móvil**: subtotal por línea, botones de 44 px, "Deshacer" al quitar, barra fija con total y botón de confirmar, esqueleto de carga.
- **Fotos** con `object-contain` y **selector de cantidad** en la tarjeta (− 2 +) cuando el producto ya está en el carrito.

### Búsqueda más clara
- Resultados **por relevancia** (nombre que empieza con lo escrito primero; coincidencias solo en la descripción al final) y con la coincidencia **resaltada**.
- Barra de resultados compacta (cantidad + "Borrar búsqueda" + orden en una fila) para que las tarjetas se vean antes.
- El título del catálogo ya no queda tapado por el encabezado fijo al saltar a los resultados; el teclado se cierra al presionar buscar.
- Si hay una categoría activa, avisa cuántos resultados hay en otras y ofrece "Buscar en todas".
- Sin resultados: sugerencias, "Borrar búsqueda" y botón "Pedirlo por WhatsApp" con el mensaje prellenado.

### Búsqueda en celular: sin saltos al escribir
- El catálogo se lleva a la vista **una sola vez** por búsqueda (antes se repetía en varias letras en el celular). Se reinicia al borrar el texto o salir del campo; al presionar buscar se vuelve a llevar si hace falta.
- El salto es directo (sin animación, que chocaba con la del teclado) y la URL de la búsqueda en vivo ya no lleva `#catalogo`.
