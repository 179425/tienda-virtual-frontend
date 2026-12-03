// Datos estructurados (JSON-LD) para Google. Se escapa "<" para que un texto de producto
// nunca pueda cerrar la etiqueta <script>. Todas las páginas deben usar este componente.
export function DatosEstructurados({ datos }: { datos: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(datos).replace(/</g, "\\u003c") }}
    />
  );
}
