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
