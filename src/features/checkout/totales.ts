import { COSTO_DOMICILIO, DOMICILIO_GRATIS_DESDE, PEDIDO_MINIMO } from "./config";

export type Totales = {
  subtotal: number;
  domicilio: number;
  total: number;
  faltaParaMinimo: number;
  faltaParaDomicilioGratis: number | null;
};

// Misma función en el navegador (para mostrar) y en el servidor (para cobrar),
// así los números nunca se contradicen.
export function calcularTotales(subtotal: number): Totales {
  const gratis = DOMICILIO_GRATIS_DESDE !== null && subtotal >= DOMICILIO_GRATIS_DESDE;
  const domicilio = gratis ? 0 : COSTO_DOMICILIO;

  return {
    subtotal,
    domicilio,
    total: subtotal + domicilio,
    faltaParaMinimo: Math.max(0, PEDIDO_MINIMO - subtotal),
    faltaParaDomicilioGratis:
      DOMICILIO_GRATIS_DESDE !== null && COSTO_DOMICILIO > 0 && !gratis
        ? DOMICILIO_GRATIS_DESDE - subtotal
        : null,
  };
}
