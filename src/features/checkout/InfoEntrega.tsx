import { formatearPrecio } from "@/lib/formato";
import {
  COSTO_DOMICILIO,
  DOMICILIO_GRATIS_DESDE,
  HORARIO_ATENCION,
  MEDIOS_PAGO,
  PEDIDO_MINIMO,
  ZONA_COBERTURA,
} from "./config";

type Dato = { titulo: string; texto: string };

// Lo que el cliente quiere saber antes de pedir: domicilio, cobertura, horario y pago.
// Todo sale de config.ts; lo que no esté configurado se dice de forma honesta.
function construirDatos(): Dato[] {
  let domicilio = "Coordinamos la entrega por WhatsApp según tu dirección.";
  if (COSTO_DOMICILIO > 0) {
    domicilio = `${formatearPrecio(COSTO_DOMICILIO)}`;
    if (DOMICILIO_GRATIS_DESDE) domicilio += `, gratis desde ${formatearPrecio(DOMICILIO_GRATIS_DESDE)}`;
  }

  const datos: Dato[] = [{ titulo: "Domicilio", texto: domicilio }];
  if (PEDIDO_MINIMO > 0) datos.push({ titulo: "Pedido mínimo", texto: formatearPrecio(PEDIDO_MINIMO) });
  if (ZONA_COBERTURA) datos.push({ titulo: "Cobertura", texto: ZONA_COBERTURA });
  if (HORARIO_ATENCION) datos.push({ titulo: "Horario", texto: HORARIO_ATENCION });
  datos.push({
    titulo: "Pago",
    texto: MEDIOS_PAGO || "Se coordina por WhatsApp al confirmar tu pedido.",
  });
  return datos;
}

export function InfoEntrega({ variante = "franja" }: { variante?: "franja" | "tarjeta" }) {
  const datos = construirDatos();

  if (variante === "tarjeta") {
    return (
      <dl className="rounded-2xl bg-fondoSuave p-5 font-body text-sm">
        {datos.map((d) => (
          <div key={d.titulo} className="flex gap-3 py-1">
            <dt className="w-28 shrink-0 font-medium text-textoSubtitulo">{d.titulo}</dt>
            <dd className="text-textoPrincipal/80">{d.texto}</dd>
          </div>
        ))}
      </dl>
    );
  }

  return (
    <section aria-label="Información de entrega y pago" className="border-b border-bordeSuave/20 bg-fondoSuave">
      <dl className="mx-auto grid max-w-6xl gap-x-8 gap-y-3 px-5 py-5 font-body text-sm sm:grid-cols-2 lg:grid-cols-4">
        {datos.map((d) => (
          <div key={d.titulo}>
            <dt className="font-medium text-textoSubtitulo">{d.titulo}</dt>
            <dd className="text-textoPrincipal/80">{d.texto}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
