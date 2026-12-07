"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CambiosCarrito, useCarritoStore } from "./store";
import { FormularioEntrega } from "./FormularioEntrega";
import { ResumenPedido } from "./ResumenPedido";
import { formatearPrecio } from "@/lib/formato";
import { Boton, EnlaceBoton } from "@/components/ui/Boton";
import { ImagenProducto } from "@/components/ui/ImagenProducto";
import {
  construirEnlaceWhatsApp,
  construirMensajePedido,
  lineasDesdeCarrito,
} from "@/features/checkout/whatsapp";
import { nuevoNumeroPedido } from "@/features/checkout/numero";
import { crearPedido, sincronizarProductos } from "@/features/checkout/pedidos";
import { calcularTotales } from "@/features/checkout/totales";
import {
  DatosCliente,
  ErroresCliente,
  limpiarDatosCliente,
  validarDatosCliente,
} from "@/features/checkout/validacion";
import { PEDIDO_MINIMO } from "@/features/checkout/config";
import { InfoEntrega } from "@/features/checkout/InfoEntrega";
import { ProductoCarrito } from "@/lib/supabase/types";

function describirCambios(c: CambiosCarrito): string[] {
  const avisos: string[] = [];
  if (c.removidos.length)
    avisos.push(`Ya no hay disponibilidad de: ${c.removidos.join(", ")}. Lo quitamos del carrito.`);
  if (c.cantidad.length)
    avisos.push(`Ajustamos la cantidad de ${c.cantidad.join(", ")} al stock disponible.`);
  if (c.precio.length)
    avisos.push(`Cambió el precio de: ${c.precio.join(", ")}. Revisa el total antes de confirmar.`);
  return avisos;
}

type Confirmado = { numero: string; enlace: string; abierto: boolean };
type Quitado = { producto: ProductoCarrito; cantidad: number };

export function CarritoCliente() {
  const [montado, setMontado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [avisos, setAvisos] = useState<string[]>([]);
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [enlaceRespaldo, setEnlaceRespaldo] = useState<string | null>(null);
  const [errores, setErrores] = useState<ErroresCliente>({});
  const [trampa, setTrampa] = useState("");
  const [confirmado, setConfirmado] = useState<Confirmado | null>(null);
  const [quitado, setQuitado] = useState<Quitado | null>(null);
  const zonaError = useRef<HTMLDivElement>(null);
  // Número del intento en curso. Se conserva mientras el carrito y los datos no cambien,
  // así un reintento (por una red caída) es el MISMO pedido y no uno nuevo.
  const intento = useRef<{ firma: string; numero: string } | null>(null);

  const items = useCarritoStore((s) => s.items);
  const datos = useCarritoStore((s) => s.datosCliente);
  const actualizarCantidad = useCarritoStore((s) => s.actualizarCantidad);
  const quitar = useCarritoStore((s) => s.quitar);
  const agregar = useCarritoStore((s) => s.agregar);
  const vaciar = useCarritoStore((s) => s.vaciar);
  const sincronizar = useCarritoStore((s) => s.sincronizar);
  const guardarDatosCliente = useCarritoStore((s) => s.guardarDatosCliente);
  const totalPrecio = useCarritoStore((s) => s.totalPrecio());

  const totales = useMemo(() => calcularTotales(totalPrecio), [totalPrecio]);

  // Al abrir el carrito se revisa contra el inventario: lo que se guardó en el
  // navegador puede tener precios o stock de hace días.
  useEffect(() => {
    setMontado(true);

    const { items: iniciales } = useCarritoStore.getState();
    if (iniciales.length === 0) return;

    let activo = true;
    sincronizarProductos(iniciales.map((i) => i.producto.id)).then((actuales) => {
      if (!activo || !actuales) return;
      setAvisos(describirCambios(useCarritoStore.getState().sincronizar(actuales)));
    });
    return () => {
      activo = false;
    };
  }, []);

  // Quitar un producto se puede deshacer unos segundos (un toque sin querer no debe costar el pedido).
  function quitarConDeshacer(producto: ProductoCarrito, cantidad: number) {
    quitar(producto.id);
    setQuitado({ producto, cantidad });
  }

  function deshacerQuitar() {
    if (!quitado) return;
    agregar(quitado.producto, quitado.cantidad);
    setQuitado(null);
  }

  useEffect(() => {
    if (!quitado) return;
    const t = setTimeout(() => setQuitado(null), 6000);
    return () => clearTimeout(t);
  }, [quitado]);

  // En móvil el aviso de error queda sobre el formulario: se lleva a la vista para que no pase desapercibido.
  useEffect(() => {
    if (errorGeneral || enlaceRespaldo) zonaError.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [errorGeneral, enlaceRespaldo]);

  function cambiarCampo(campo: keyof DatosCliente, valor: string) {
    guardarDatosCliente({ [campo]: valor } as Partial<DatosCliente>);
    if (errores[campo]) setErrores((e) => ({ ...e, [campo]: undefined } as ErroresCliente));
  }

  async function manejarConfirmarPedido(e: React.FormEvent) {
    e.preventDefault();
    if (enviando) return;

    setErrorGeneral(null);
    setEnlaceRespaldo(null);

    const limpios = limpiarDatosCliente(datos);
    const erroresForm = validarDatosCliente(limpios);
    setErrores(erroresForm);

    const primerError = (Object.keys(erroresForm) as (keyof DatosCliente)[])[0];
    if (primerError) {
      document.getElementById(`campo-${primerError}`)?.focus();
      return;
    }

    if (totales.faltaParaMinimo > 0) {
      setErrorGeneral(`El pedido mínimo es de ${formatearPrecio(PEDIDO_MINIMO)}.`);
      return;
    }

    // Se abre la pestaña de WhatsApp AHORA, dentro del clic. Si se abriera
    // después de esperar al servidor, muchos navegadores del celular la
    // bloquearían como ventana emergente.
    const ventana = window.open("", "_blank");

    const firma = JSON.stringify([items.map((i) => [i.producto.id, i.cantidad]), limpios, totales.total]);
    if (intento.current?.firma !== firma) intento.current = { firma, numero: nuevoNumeroPedido() };
    const numeroIntento = intento.current.numero;

    setEnviando(true);
    try {
      const resultado = await crearPedido(items, limpios, totales.total, numeroIntento, trampa);

      if (resultado.ok) {
        const enlace = construirEnlaceWhatsApp(
          construirMensajePedido(
            {
              numeroPedido: resultado.numeroPedido,
              lineas: resultado.lineas,
              subtotal: resultado.subtotal,
              domicilio: resultado.domicilio,
              total: resultado.total,
            },
            limpios
          )
        );
        if (ventana) ventana.location.href = enlace;
        setConfirmado({ numero: resultado.numeroPedido, enlace, abierto: Boolean(ventana) });
        intento.current = null;
        vaciar();
        return;
      }

      // Si falla el servidor o la conexión no se bloquea la venta: el cliente
      // puede seguir por WhatsApp con el mismo mensaje.
      if (resultado.codigo === "SERVIDOR" || resultado.codigo === "RED") {
        const enlace = construirEnlaceWhatsApp(
          construirMensajePedido(
            {
              // Con el número, si el pedido sí se guardó la tienda lo reconoce y no lo duplica.
              numeroPedido: numeroIntento,
              lineas: lineasDesdeCarrito(items),
              subtotal: totales.subtotal,
              domicilio: totales.domicilio,
              total: totales.total,
            },
            limpios
          )
        );
        if (ventana) ventana.location.href = enlace;
        setEnlaceRespaldo(enlace);
        setErrorGeneral(
          "No pudimos registrar el pedido automáticamente, pero puedes enviarlo directo por WhatsApp."
        );
        return;
      }

      // Errores que el cliente puede corregir (datos, stock, precios, mínimo).
      ventana?.close();
      if (resultado.codigo === "CAMBIOS" && resultado.productos) {
        setAvisos(describirCambios(sincronizar(resultado.productos)));
      }
      if (resultado.campos) setErrores(resultado.campos);
      setErrorGeneral(resultado.error);
    } finally {
      setEnviando(false);
    }
  }

  if (!montado) {
    // Esqueleto con la altura aproximada del carrito: evita el parpadeo en blanco.
    return (
      <div aria-hidden="true" className="grid animate-pulse gap-4">
        <div className="h-28 rounded-2xl bg-fondoSuave" />
        <div className="h-28 rounded-2xl bg-fondoSuave" />
      </div>
    );
  }

  const avisoDeshacer = quitado && (
    <div
      role="status"
      className="fixed inset-x-4 bottom-24 z-50 mx-auto flex max-w-md items-center justify-between gap-4 rounded-sm bg-black px-4 py-3 font-body text-sm text-blanco shadow-lg ring-1 ring-acentoOro/60 lg:bottom-6"
    >
      <span className="line-clamp-1">Quitaste {quitado.producto.nombre}</span>
      <button
        type="button"
        onClick={deshacerQuitar}
        className="min-h-11 shrink-0 px-2 font-medium text-acentoOro underline underline-offset-4"
      >
        Deshacer
      </button>
    </div>
  );

  if (confirmado) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl bg-fondoSuave p-8 text-center">
        <p className="font-display text-3xl text-textoSubtitulo">¡Pedido registrado!</p>
        <p className="mt-2 font-body tabular-nums text-sm text-textoPrincipal/70">
          Número de pedido: {confirmado.numero}
        </p>
        <p className="mt-4 font-body text-sm text-textoPrincipal/80">
          {confirmado.abierto
            ? "Tu pedido quedó por confirmar. Te escribiremos al número que dejaste; si quieres agilizarlo, envía el detalle por WhatsApp."
            : "Tu pedido quedó por confirmar. Te escribiremos al número que dejaste; si quieres agilizarlo, toca el botón y envía el detalle por WhatsApp."}
        </p>
        <div className="mt-6 flex flex-col items-center gap-3">
          <EnlaceBoton
            href={confirmado.enlace}
            target="_blank"
            rel="noopener noreferrer"
            variante="secundario"
          >
            Abrir WhatsApp
          </EnlaceBoton>
          <Link href="/" className="font-body text-sm text-textoSubtitulo underline underline-offset-4">
            Seguir comprando
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-bordeSuave/40 py-20 text-center">
        {avisoDeshacer}
        {avisos.length > 0 && (
          <div className="mx-auto mb-6 max-w-md rounded-xl bg-fondoSuave p-4 text-left font-body text-sm text-textoPrincipal">
            {avisos.map((a) => (
              <p key={a}>{a}</p>
            ))}
          </div>
        )}
        <p className="font-display text-2xl text-textoAlerta">Tu carrito está vacío</p>
        <p className="mt-2 font-body text-sm text-textoPrincipal/70">
          Explora el catálogo y agrega lo que necesitas.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-sm bg-botonPrimarioFondo ring-1 ring-inset ring-acentoOro px-6 py-3 font-body text-sm text-botonPrimarioTexto hover:bg-botonPrimarioFondoHover hover:text-botonPrimarioTextoHover transition-colors"
        >
          Ver catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-10 pb-28 lg:grid-cols-[1fr_340px] lg:pb-0">
      {avisoDeshacer}
      <div className="flex flex-col gap-8">
        {avisos.length > 0 && (
          <div role="status" className="rounded-xl bg-fondoSuave p-4 font-body text-sm text-textoPrincipal">
            {avisos.map((a) => (
              <p key={a}>{a}</p>
            ))}
          </div>
        )}

        <ul className="flex flex-col gap-4">
          {items.map(({ producto, cantidad }) => (
            <li
              key={producto.id}
              className="flex gap-4 rounded-2xl bg-white/60 p-4 ring-1 ring-bordeSuave/20"
            >
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-bordeSuave/15">
                <ImagenProducto
                  src={producto.imagen}
                  alt={producto.nombre}
                  sizes="96px"
                  className="object-contain p-1"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/producto/${producto.slug}`}
                      className="font-display text-lg text-textoPrincipal hover:text-textoSubtitulo"
                    >
                      {producto.nombre}
                    </Link>
                    <p className="font-body tabular-nums text-sm text-textoPrincipal/70">
                      {formatearPrecio(producto.precio)} c/u
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => quitarConDeshacer(producto, cantidad)}
                    aria-label={`Quitar ${producto.nombre} del carrito`}
                    className="-mr-2 -mt-2 min-h-11 px-3 font-body text-sm text-textoAlerta hover:underline"
                  >
                    Quitar
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="flex w-fit items-center rounded-sm border border-bordeSuave/40">
                    <button
                      type="button"
                      aria-label={cantidad <= 1 ? `Quitar ${producto.nombre}` : "Reducir cantidad"}
                      onClick={() =>
                        cantidad <= 1
                          ? quitarConDeshacer(producto, cantidad)
                          : actualizarCantidad(producto.id, cantidad - 1)
                      }
                      className="flex h-11 w-11 items-center justify-center font-body text-xl text-textoSubtitulo hover:text-textoPrincipal"
                    >
                      −
                    </button>
                    <span className="w-9 text-center font-body tabular-nums text-sm" aria-live="polite">
                      {cantidad}
                    </span>
                    <button
                      type="button"
                      aria-label="Aumentar cantidad"
                      onClick={() => actualizarCantidad(producto.id, cantidad + 1)}
                      disabled={cantidad >= producto.stock}
                      className="flex h-11 w-11 items-center justify-center font-body text-xl text-textoSubtitulo hover:text-textoPrincipal disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:text-textoSubtitulo"
                    >
                      +
                    </button>
                  </div>
                  <p className="font-body text-base font-bold tabular-nums text-textoSubtitulo">
                    {formatearPrecio(producto.precio * cantidad)}
                  </p>
                </div>
                {cantidad >= producto.stock && (
                  <p className="mt-1 font-body tabular-nums text-xs text-textoPrincipal/70">
                    Máximo disponible: {producto.stock}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>

        <InfoEntrega variante="tarjeta" />

        <div ref={zonaError} className="lg:hidden">
          {errorGeneral && (
            <p role="alert" className="rounded-sm bg-textoAlerta/10 p-4 font-body text-sm text-textoAlerta">
              {errorGeneral}
            </p>
          )}
          {enlaceRespaldo && (
            <EnlaceBoton
              href={enlaceRespaldo}
              target="_blank"
              rel="noopener noreferrer"
              variante="secundario"
              className="mt-3 w-full"
            >
              Abrir WhatsApp
            </EnlaceBoton>
          )}
        </div>

        <FormularioEntrega
          datos={datos}
          errores={errores}
          trampa={trampa}
          onCambiar={cambiarCampo}
          onTrampa={setTrampa}
          onEnviar={manejarConfirmarPedido}
        />
      </div>

      <ResumenPedido
        totales={totales}
        enviando={enviando}
        errorGeneral={errorGeneral}
        enlaceRespaldo={enlaceRespaldo}
      />

      {/* Móvil: total y botón siempre a la mano, sin tener que bajar hasta el final. */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-acentoOro/40 bg-black px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-4">
          <div className="font-body text-resumenCarritoTexto">
            <p className="text-xs text-resumenCarritoTextoSecundario">Total</p>
            <p className="text-lg font-semibold tabular-nums">{formatearPrecio(totales.total)}</p>
          </div>
          <Boton
            type="submit"
            form="form-pedido"
            disabled={enviando || totales.faltaParaMinimo > 0}
            variante="secundario"
            className="flex-1"
          >
            {enviando ? "Enviando..." : "Confirmar por WhatsApp"}
          </Boton>
        </div>
      </div>
    </div>
  );
}
