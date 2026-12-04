import Link from "next/link";
import { HORARIO_ATENCION, WHATSAPP_NUMERO, ZONA_COBERTURA } from "@/features/checkout/config";

const ENLACE_WHATSAPP = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent("¡Hola! Tengo una consulta sobre un pedido.")}`;

export function Hero({ hayVideos = false }: { hayVideos?: boolean }) {
  const datos: { titulo: string; texto: string }[] = [];
  if (ZONA_COBERTURA) datos.push({ titulo: "Cobertura", texto: ZONA_COBERTURA });
  if (HORARIO_ATENCION) datos.push({ titulo: "Horario", texto: HORARIO_ATENCION });

  return (
    <section className="bg-encabezadoFondo text-blanco">
      <div className="mx-auto max-w-6xl px-5 pb-14 pt-12 md:pb-20 md:pt-20">
        <h1 className="max-w-3xl font-display text-4xl leading-[1.08] sm:text-5xl md:text-6xl">
          Aseo, mercado y mascotas para tu casa
        </h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-piePaginaTexto md:text-lg">
          Arma tu pedido aquí y confírmalo por WhatsApp. Sin pagos en línea.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href="#catalogo"
            className="inline-flex items-center justify-center rounded-sm bg-botonSecundarioFondo px-7 py-3.5 text-sm font-medium tracking-wider text-botonSecundarioTexto transition-colors hover:bg-blanco"
          >
            Ver productos
          </a>
          <a
            href={ENLACE_WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-sm px-7 py-3.5 text-sm font-medium tracking-wider text-acentoOro ring-1 ring-inset ring-acentoOro transition-colors hover:bg-acentoOro hover:text-botonSecundarioTexto"
          >
            Escribir por WhatsApp
          </a>
          {hayVideos && (
            <Link
              href="/videos"
              className="inline-flex items-center justify-center gap-2 rounded-sm px-7 py-3.5 text-sm font-medium tracking-wider text-blanco ring-1 ring-inset ring-blanco/40 transition-colors hover:bg-blanco/10"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
              Ver en video
            </Link>
          )}
        </div>

        {datos.length > 0 && (
          <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-3 border-t border-acentoOro/30 pt-6 text-sm">
            {datos.map((d) => (
              <div key={d.titulo}>
                <dt className="font-medium text-acentoOro">{d.titulo}</dt>
                <dd className="text-piePaginaTexto">{d.texto}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
