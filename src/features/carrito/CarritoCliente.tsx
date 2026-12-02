"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CambiosCarrito, useCarritoStore } from "./store";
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
import {
  COSTO_DOMICILIO,
  DOMICILIO_GRATIS_DESDE,
  HORARIO_ATENCION,
  PEDIDO_MINIMO,
  ZONA_COBERTURA,
} from "@/features/checkout/config";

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

const claseInput = (hayError: boolean) =>
  `w-full rounded-xl border bg-white/80 px-4 py-2.5 font-body text-sm text-textoPrincipal placeholder:text-textoPrincipal/40 ${
    hayError ? "border-textoAlerta" : "border-bordeSuave/40"
  }`;

type Confirmado = { numero: string; enlace: string; abierto: boolean };

export function CarritoCliente() {
  const [montado, setMontado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [avisos, setAvisos] = useState<string[]>([]);
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [enlaceRespaldo, setEnlaceRespaldo] = useState<string | null>(null);
  const [errores, setErrores] = useState<ErroresCliente>({});
  const [trampa, setTrampa] = useState("");
  const [confirmado, setConfirmado] = useState<Confirmado | null>(null);
  // Número del intento en curso. Se conserva mientras el carrito y los datos no cambien,
  // así un reintento (por una red caída) es el MISMO pedido y no uno nuevo.
  const intento = useRef<{ firma: string; numero: string } | null>(null);

  const items = useCarritoStore((s) => s.items);
  const datos = useCarritoStore((s) => s.datosCliente);
  const actualizarCantidad = useCarritoStore((s) => s.actualizarCantidad);
  const quitar = useCarritoStore((s) => s.quitar);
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

  if (!montado) return null;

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
        {avisos.length > 0 && (
          <div className="mx-auto mb-6 max-w-md rounded-xl bg-fondoSuave p-4 text-left font-body text-sm text-textoPrincipal">
            {avisos.map((a) => (
              <p key={a}>{a}</p>
            ))}
          </div>
        )}
        <p className="font-display text-2xl text-textoAlerta">Tu carrito está vacío</p>
        <p className="mt-2 font-body text-sm text-textoPrincipal/60">
          Explora el catálogo y agrega lo que necesitas.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-full bg-botonPrimarioFondo px-6 py-3 font-body text-sm text-botonPrimarioTexto hover:bg-botonPrimarioFondoHover transition-colors"
        >
          Ver catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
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
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-fondoSuave">
                <ImagenProducto
                  src={producto.imagen}
                  alt={producto.nombre}
                  sizes="96px"
                  className="object-cover"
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
                    <p className="font-body tabular-nums text-sm text-textoPrincipal/60">
                      {formatearPrecio(producto.precio)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => quitar(producto.id)}
                    aria-label={`Quitar ${producto.nombre} del carrito`}
                    className="font-body text-xs text-textoAlerta hover:underline"
                  >
                    Quitar
                  </button>
                </div>

                <div className="flex items-center rounded-full border border-bordeSuave/40 w-fit">
                  <button
                    type="button"
                    aria-label="Reducir cantidad"
                    onClick={() => actualizarCantidad(producto.id, cantidad - 1)}
                    className="px-3 py-1 font-body text-base text-textoSubtitulo hover:text-textoPrincipal"
                  >
                    −
                  </button>
                  <span className="w-8 text-center font-body tabular-nums text-sm">{cantidad}</span>
                  <button
                    type="button"
                    aria-label="Aumentar cantidad"
                    onClick={() => actualizarCantidad(producto.id, cantidad + 1)}
                    disabled={cantidad >= producto.stock}
                    className="px-3 py-1 font-body text-base text-textoSubtitulo hover:text-textoPrincipal disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:text-textoSubtitulo"
                  >
                    +
                  </button>
                </div>
                {cantidad >= producto.stock && (
                  <p className="mt-1 font-body tabular-nums text-[11px] text-textoPrincipal/40">
                    Máximo disponible: {producto.stock}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>

        <form id="form-pedido" onSubmit={manejarConfirmarPedido} noValidate className="rounded-2xl bg-white/60 p-5 ring-1 ring-bordeSuave/20">
          <p className="font-display text-xl text-textoSubtitulo">Datos de entrega</p>
          <p className="mt-1 font-body text-xs text-textoPrincipal/60">
            Los guardamos en este dispositivo para que no tengas que escribirlos otra vez.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="campo-nombre" className="mb-1 block font-body text-sm text-textoPrincipal">
                Nombre
              </label>
              <input
                id="campo-nombre"
                type="text"
                autoComplete="name"
                maxLength={80}
                value={datos.nombre}
                onChange={(e) => cambiarCampo("nombre", e.target.value)}
                aria-invalid={Boolean(errores.nombre)}
                aria-describedby={errores.nombre ? "error-nombre" : undefined}
                placeholder="Tu nombre"
                className={claseInput(Boolean(errores.nombre))}
              />
              {errores.nombre && (
                <p id="error-nombre" className="mt-1 font-body text-xs text-textoAlerta">
                  {errores.nombre}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="campo-telefono" className="mb-1 block font-body text-sm text-textoPrincipal">
                Celular
              </label>
              <input
                id="campo-telefono"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                maxLength={16}
                value={datos.telefono}
                onChange={(e) => cambiarCampo("telefono", e.target.value)}
                aria-invalid={Boolean(errores.telefono)}
                aria-describedby={errores.telefono ? "error-telefono" : undefined}
                placeholder="3001234567"
                className={claseInput(Boolean(errores.telefono))}
              />
              {errores.telefono && (
                <p id="error-telefono" className="mt-1 font-body text-xs text-textoAlerta">
                  {errores.telefono}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="campo-direccion" className="mb-1 block font-body text-sm text-textoPrincipal">
                Dirección
              </label>
              <input
                id="campo-direccion"
                type="text"
                autoComplete="street-address"
                maxLength={160}
                value={datos.direccion}
                onChange={(e) => cambiarCampo("direccion", e.target.value)}
                aria-invalid={Boolean(errores.direccion)}
                aria-describedby={errores.direccion ? "error-direccion" : undefined}
                placeholder="Calle, número, barrio y referencias"
                className={claseInput(Boolean(errores.direccion))}
              />
              {errores.direccion && (
                <p id="error-direccion" className="mt-1 font-body text-xs text-textoAlerta">
                  {errores.direccion}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="campo-notas" className="mb-1 block font-body text-sm text-textoPrincipal">
                Notas <span className="text-textoPrincipal/50">(opcional)</span>
              </label>
              <textarea
                id="campo-notas"
                rows={2}
                maxLength={300}
                value={datos.notas}
                onChange={(e) => cambiarCampo("notas", e.target.value)}
                aria-invalid={Boolean(errores.notas)}
                placeholder="Ej: timbre dañado, llamar al llegar"
                className={claseInput(Boolean(errores.notas))}
              />
              {errores.notas && (
                <p className="mt-1 font-body text-xs text-textoAlerta">{errores.notas}</p>
              )}
            </div>
          </div>

          {/* Campo trampa anti-spam: las personas no lo ven, los bots sí lo llenan. */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>
              No llenar este campo
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={trampa}
                onChange={(e) => setTrampa(e.target.value)}
              />
            </label>
          </div>
        </form>
      </div>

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
    </div>
  );
}
