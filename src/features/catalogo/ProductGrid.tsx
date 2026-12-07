import { ProductoLista } from "@/lib/supabase/types";
import { ProductCard } from "./ProductCard";

// Las primeras imágenes se cargan con prioridad: son lo primero que ve el cliente.
export function ProductGrid({
  productos,
  prioridad = 0,
  terminos = [],
}: {
  productos: ProductoLista[];
  prioridad?: number;
  terminos?: string[];
}) {
  if (productos.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-bordeSuave/40 py-16 text-center">
        <p className="font-display text-xl text-textoPrincipal">No encontramos nada por acá</p>
        <p className="mt-2 font-body text-sm text-textoPrincipal/70">
          Prueba con otra palabra o revisa el catálogo completo.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
      {productos.map((p, i) => (
        <ProductCard key={p.id} producto={p} prioridad={i < prioridad} terminos={terminos} />
      ))}
    </div>
  );
}
