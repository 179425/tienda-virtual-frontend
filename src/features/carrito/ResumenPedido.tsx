import { formatearPrecio } from "@/lib/formato";
import { Boton, EnlaceBoton } from "@/components/ui/Boton";
import { Totales } from "@/features/checkout/totales";
import {
  COSTO_DOMICILIO,
  DOMICILIO_GRATIS_DESDE,
  HORARIO_ATENCION,
  PEDIDO_MINIMO,
  ZONA_COBERTURA,
} from "@/features/checkout/config";

type Props = {
  totales: Totales;
  enviando: boolean;
  errorGeneral: string | null;
  enlaceRespaldo: string | null;
};

export function ResumenPedido({ totales, enviando, errorGeneral, enlaceRespaldo }: Props) {
  return (
    <aside className="h-fit rounded-2xl bg-resumenCarritoFondo p-6 text-resumenCarritoTexto lg:sticky lg:top-28">
      <p className="font-display text-xl">Resumen</p>

      <div className="mt-4 flex flex-col gap-2 font-body text-sm text-resumenCarritoTextoSecundario">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span className="font-body tabular-nums">{formatearPrecio(totales.subtotal)}</span>
        </div>
        {(COSTO_DOMICILIO > 0 || DOMICILIO_GRATIS_DESDE !== null) && (
          <div className="flex justify-between">
            <span>Domicilio</span>
            <span className="font-body tabular-nums">
              {totales.domicilio === 0 ? "Gratis" : formatearPrecio(totales.domicilio)}
            </span>
          </div>
        )}
        <div className="mt-1 flex justify-between border-t border-resumenCarritoTexto/15 pt-3">
          <span>Total</span>
          <span className="font-body tabular-nums text-lg text-resumenCarritoTexto">
            {formatearPrecio(totales.total)}
          </span>
        </div>
      </div>

      {totales.faltaParaDomicilioGratis !== null && (
        <p className="mt-3 font-body text-xs text-resumenCarritoTextoSecundario">
          Te faltan {formatearPrecio(totales.faltaParaDomicilioGratis)} para el domicilio gratis.
        </p>
      )}
      {totales.faltaParaMinimo > 0 && (
        <p className="mt-3 font-body text-xs text-[#FFB3B8]">
          El pedido mínimo es de {formatearPrecio(PEDIDO_MINIMO)}. Agrega{" "}
          {formatearPrecio(totales.faltaParaMinimo)} más para continuar.
        </p>
      )}

      <p className="mt-3 font-body text-xs text-resumenCarritoTextoSecundario/60">
        El pago se coordina directamente por WhatsApp.
      </p>
      {ZONA_COBERTURA && (
        <p className="mt-1 font-body text-xs text-resumenCarritoTextoSecundario/60">
          Cobertura: {ZONA_COBERTURA}
        </p>
      )}
      {HORARIO_ATENCION && (
        <p className="mt-1 font-body text-xs text-resumenCarritoTextoSecundario/60">
          Horario: {HORARIO_ATENCION}
        </p>
      )}

      <Boton
        type="submit"
        form="form-pedido"
        disabled={enviando || totales.faltaParaMinimo > 0}
        variante="secundario"
        className="mt-6 w-full"
      >
        {enviando ? "Enviando..." : "Confirmar pedido por WhatsApp"}
      </Boton>

      {errorGeneral && (
        <p role="alert" className="mt-3 font-body text-xs text-[#FFB3B8]">
          {errorGeneral}
        </p>
      )}
      {enlaceRespaldo && (
        <EnlaceBoton
          href={enlaceRespaldo}
          target="_blank"
          rel="noopener noreferrer"
          variante="ghost"
          className="mt-3 w-full !text-resumenCarritoTexto"
        >
          Abrir WhatsApp
        </EnlaceBoton>
      )}
    </aside>
  );
}
