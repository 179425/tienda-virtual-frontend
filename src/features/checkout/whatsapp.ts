import { ItemCarrito } from "@/features/carrito/store";
import { formatearPrecio } from "@/lib/formato";
import { WHATSAPP_NUMERO } from "./config";
import { DatosCliente } from "./validacion";
import { LineaPedido } from "./tipos";

export type DatosMensaje = {
  numeroPedido?: string;
  lineas: LineaPedido[];
  subtotal: number;
  domicilio: number;
  total: number;
};

export function lineasDesdeCarrito(items: ItemCarrito[]): LineaPedido[] {
  return items.map((i) => ({
    nombre: i.producto.nombre,
    cantidad: i.cantidad,
    precio: i.producto.precio,
  }));
}

export function construirMensajePedido(pedido: DatosMensaje, cliente: DatosCliente): string {
  const lineas = pedido.lineas.map(
    (l) => `• ${l.cantidad}x ${l.nombre} — ${formatearPrecio(l.precio * l.cantidad)}`
  );

  return [
    "¡Hola! Quiero hacer este pedido:",
    ...(pedido.numeroPedido ? ["", `Pedido: ${pedido.numeroPedido}`] : []),
    "",
    ...lineas,
    "",
    `Subtotal: ${formatearPrecio(pedido.subtotal)}`,
    ...(pedido.domicilio > 0 ? [`Domicilio: ${formatearPrecio(pedido.domicilio)}`] : []),
    `Total: ${formatearPrecio(pedido.total)}`,
    "",
    `Nombre: ${cliente.nombre}`,
    `Teléfono: ${cliente.telefono}`,
    `Dirección: ${cliente.direccion}`,
    ...(cliente.notas ? [`Notas: ${cliente.notas}`] : []),
  ].join("\n");
}

export function construirEnlaceWhatsApp(mensaje: string): string {
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensaje)}`;
}
