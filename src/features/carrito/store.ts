import { create } from "zustand";
import { persist } from "zustand/middleware";
import { ProductoCarrito } from "@/lib/supabase/types";
import { aProductoCarrito } from "@/lib/producto";
import { DATOS_CLIENTE_VACIOS, DatosCliente } from "@/features/checkout/validacion";

export type ItemCarrito = {
  producto: ProductoCarrito;
  cantidad: number;
};

// Resumen de lo que cambió al comparar el carrito con el inventario actual
// (nombres de producto, para mostrárselos al cliente).
export type CambiosCarrito = {
  removidos: string[];
  cantidad: string[];
  precio: string[];
};

type EstadoCarrito = {
  items: ItemCarrito[];
  datosCliente: DatosCliente;
  // Devuelve cuántas unidades se agregaron de verdad (0 si ya está el máximo en stock).
  agregar: (producto: ProductoCarrito, cantidad?: number) => number;
  quitar: (productoId: string) => void;
  actualizarCantidad: (productoId: string, cantidad: number) => void;
  vaciar: () => void;
  sincronizar: (actuales: ProductoCarrito[]) => CambiosCarrito;
  guardarDatosCliente: (datos: Partial<DatosCliente>) => void;
  totalItems: () => number;
  totalPrecio: () => number;
};

export const useCarritoStore = create<EstadoCarrito>()(
  persist(
    (set, get) => ({
      items: [],
      datosCliente: DATOS_CLIENTE_VACIOS,

      agregar: (producto, cantidad = 1) => {
        const copia = aProductoCarrito(producto);
        const existente = get().items.find((i) => i.producto.id === copia.id);
        const enCarrito = existente?.cantidad ?? 0;

        // Nunca más que el stock, contando lo que ya había en el carrito.
        const permitido = Math.max(0, Math.min(cantidad, copia.stock - enCarrito));
        if (permitido === 0) return 0;

        set((estado) => ({
          items: existente
            ? estado.items.map((i) =>
                i.producto.id === copia.id
                  ? { producto: copia, cantidad: enCarrito + permitido }
                  : i
              )
            : [...estado.items, { producto: copia, cantidad: permitido }],
        }));
        return permitido;
      },

      quitar: (productoId) => {
        set((estado) => ({
          items: estado.items.filter((i) => i.producto.id !== productoId),
        }));
      },

      actualizarCantidad: (productoId, cantidad) => {
        if (cantidad <= 0) {
          get().quitar(productoId);
          return;
        }
        set((estado) => ({
          items: estado.items.map((i) =>
            i.producto.id === productoId
              ? { ...i, cantidad: Math.min(cantidad, i.producto.stock) }
              : i
          ),
        }));
      },

      // Vacía los productos pero conserva los datos de entrega: en la próxima
      // compra el cliente no tiene que volver a escribirlos.
      vaciar: () => set({ items: [] }),

      // Pone al día precio y stock con lo que dice el inventario ahora.
      sincronizar: (actuales) => {
        const porId = new Map<string, ProductoCarrito>(actuales.map((p) => [p.id, p] as [string, ProductoCarrito]));
        const cambios: CambiosCarrito = { removidos: [], cantidad: [], precio: [] };
        const nuevos: ItemCarrito[] = [];

        for (const item of get().items) {
          const actual = porId.get(item.producto.id);
          if (!actual || actual.stock <= 0) {
            cambios.removidos.push(item.producto.nombre);
            continue;
          }
          const cantidad = Math.min(item.cantidad, actual.stock);
          if (cantidad !== item.cantidad) cambios.cantidad.push(actual.nombre);
          if (actual.precio !== item.producto.precio) cambios.precio.push(actual.nombre);
          nuevos.push({ producto: aProductoCarrito(actual), cantidad });
        }

        set({ items: nuevos });
        return cambios;
      },

      guardarDatosCliente: (datos) =>
        set((estado) => ({ datosCliente: { ...estado.datosCliente, ...datos } })),

      totalItems: () => get().items.reduce((acc, i) => acc + i.cantidad, 0),

      totalPrecio: () =>
        get().items.reduce((acc, i) => acc + i.cantidad * i.producto.precio, 0),
    }),
    {
      // Nombre nuevo: la versión anterior guardaba el producto completo.
      name: "tienda-virtual-carrito-v2",
      version: 2,
      partialize: (estado) => ({ items: estado.items, datosCliente: estado.datosCliente }),
    }
  )
);
