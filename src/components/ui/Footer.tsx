import Link from "next/link";
import { HORARIO_ATENCION, WHATSAPP_NUMERO, ZONA_COBERTURA } from "@/features/checkout/config";
import { getCategorias } from "@/features/catalogo/data";
import { urlCategoria } from "@/lib/formato";

export async function Footer() {
  const categorias = await getCategorias();

  return (
    <footer className="mt-24 bg-piePaginaFondo text-piePaginaTexto">
      <div className="filete-doble" aria-hidden="true" />
      <div className="mx-auto max-w-6xl px-5 py-12 grid gap-8 md:grid-cols-4">
        <div>
          <p className="font-display text-xl text-acentoOro">SeArys</p>
          <p className="mt-2 max-w-xs font-body text-sm text-piePaginaTexto/80">
            Aseo, cuidado personal, alimentos, bebidas, mecatos y productos para mascotas.
          </p>
        </div>
        {categorias.length > 0 && (
          <nav aria-label="Categorías" className="font-body text-sm text-piePaginaTexto/80">
            <p className="mb-2 font-medium text-blanco">Categorías</p>
            <ul className="space-y-1">
              {categorias.slice(0, 8).map((c) => (
                <li key={c}>
                  <Link href={urlCategoria(c)} className="hover:text-blanco hover:underline">
                    {c}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <div className="font-body text-sm text-piePaginaTexto/80">
          <p className="mb-2 font-medium text-blanco">Pedidos</p>
          <p>Arma tu carrito y confirma por WhatsApp.</p>
          <p>Sin pagos en línea por ahora.</p>
          <a
            href={`https://wa.me/${WHATSAPP_NUMERO}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block text-blanco underline underline-offset-4"
          >
            Escríbenos por WhatsApp
          </a>
        </div>
        <div className="font-body text-sm text-piePaginaTexto/80">
          <p className="mb-2 font-medium text-blanco">Domicilios</p>
          <p>Coordinamos la entrega directo por WhatsApp al confirmar tu pedido.</p>
          {ZONA_COBERTURA && <p className="mt-1">Cobertura: {ZONA_COBERTURA}</p>}
          {HORARIO_ATENCION && <p className="mt-1">Horario: {HORARIO_ATENCION}</p>}
        </div>
      </div>
      <div className="border-t border-blanco/10 py-4 text-center font-body tabular-nums text-xs text-piePaginaTexto/60">
        © {new Date().getFullYear()} SeArys
      </div>
    </footer>
  );
}
