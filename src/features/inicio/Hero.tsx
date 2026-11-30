import { HORARIO_ATENCION, WHATSAPP_NUMERO, ZONA_COBERTURA } from "@/features/checkout/config";

const ENLACE_WHATSAPP = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent("¡Hola! Tengo una consulta sobre un pedido.")}`;

export function Hero() {
  const datos: { titulo: string; texto: string }[] = [];
  if (ZONA_COBERTURA) datos.push({ titulo: "Cobertura", texto: ZONA_COBERTURA });
  if (HORARIO_ATENCION) datos.push({ titulo: "Horario", texto: HORARIO_ATENCION });

  return (
    <section className="rounded-b-[2rem] bg-encabezadoFondo">
      <div className="mx-auto max-w-6xl px-5 pb-10 pt-8 md:pb-14 md:pt-12">
        <h1 className="max-w-3xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-textoPrincipal sm:text-5xl md:text-6xl">
          Aseo, mercado y mascotas para tu casa
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-textoPrincipal/85 md:text-lg">
          Arma tu pedido aquí y confírmalo por WhatsApp. Sin pagos en línea.
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <a
            href="#catalogo"
            className="inline-flex items-center justify-center rounded-full bg-textoPrincipal px-7 py-3.5 text-sm font-semibold text-blanco transition-colors hover:bg-blanco hover:text-textoPrincipal"
          >
            Ver productos
          </a>
          <a
            href={ENLACE_WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-full bg-botonSecundarioFondo px-7 py-3.5 text-sm font-semibold text-botonSecundarioTexto transition-all hover:brightness-95"
          >
            Escribir por WhatsApp
          </a>
        </div>

        {datos.length > 0 && (
          <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-3 text-sm text-textoPrincipal">
            {datos.map((d) => (
              <div key={d.titulo}>
                <dt className="font-bold">{d.titulo}</dt>
                <dd className="text-textoPrincipal/80">{d.texto}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
