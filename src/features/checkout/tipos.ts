import { ProductoCarrito } from "@/lib/supabase/types";
import { ErroresCliente } from "./validacion";

export type LineaPedido = { nombre: string; cantidad: number; precio: number };

export type PedidoOk = {
  ok: true;
  numeroPedido: string;
  subtotal: number;
  domicilio: number;
  total: number;
  lineas: LineaPedido[];
};

export type PedidoError = {
  ok: false;
  codigo: "DATOS" | "CAMBIOS" | "MINIMO" | "LIMITE" | "SERVIDOR" | "RED";
  error: string;
  campos?: ErroresCliente;
  productos?: ProductoCarrito[];
};

export type ResultadoPedido = PedidoOk | PedidoError;
