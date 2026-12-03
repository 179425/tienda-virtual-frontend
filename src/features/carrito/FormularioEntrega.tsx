"use client";

import { DatosCliente, ErroresCliente } from "@/features/checkout/validacion";

const claseInput = (hayError: boolean) =>
  `w-full rounded-xl border bg-white/80 px-4 py-2.5 font-body text-sm text-textoPrincipal placeholder:text-textoPrincipal/40 ${
    hayError ? "border-textoAlerta" : "border-bordeSuave/40"
  }`;

type Definicion = {
  campo: keyof DatosCliente;
  etiqueta: string;
  placeholder: string;
  maxLength: number;
  ancho?: boolean;
  opcional?: boolean;
  multilinea?: boolean;
  type?: string;
  inputMode?: "numeric";
  autoComplete?: string;
};

// Para agregar un campo al formulario basta con sumarlo a esta lista.
const CAMPOS: Definicion[] = [
  { campo: "nombre", etiqueta: "Nombre", placeholder: "Tu nombre", maxLength: 80, autoComplete: "name" },
  {
    campo: "telefono",
    etiqueta: "Celular",
    placeholder: "3001234567",
    maxLength: 16,
    type: "tel",
    inputMode: "numeric",
    autoComplete: "tel",
  },
  {
    campo: "direccion",
    etiqueta: "Dirección",
    placeholder: "Calle, número, barrio y referencias",
    maxLength: 160,
    ancho: true,
    autoComplete: "street-address",
  },
  {
    campo: "notas",
    etiqueta: "Notas",
    placeholder: "Ej: timbre dañado, llamar al llegar",
    maxLength: 300,
    ancho: true,
    opcional: true,
    multilinea: true,
  },
];

type CampoProps = {
  def: Definicion;
  valor: string;
  error?: string;
  onCambiar: (campo: keyof DatosCliente, valor: string) => void;
};

function CampoFormulario({ def, valor, error, onCambiar }: CampoProps) {
  const id = `campo-${def.campo}`;
  const comunes = {
    id,
    maxLength: def.maxLength,
    value: valor,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onCambiar(def.campo, e.target.value),
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `error-${def.campo}` : undefined,
    placeholder: def.placeholder,
    className: claseInput(Boolean(error)),
  };

  return (
    <div className={def.ancho ? "sm:col-span-2" : undefined}>
      <label htmlFor={id} className="mb-1 block font-body text-sm text-textoPrincipal">
        {def.etiqueta}
        {def.opcional && <span className="text-textoPrincipal/50"> (opcional)</span>}
      </label>
      {def.multilinea ? (
        <textarea rows={2} {...comunes} />
      ) : (
        <input
          type={def.type ?? "text"}
          inputMode={def.inputMode}
          autoComplete={def.autoComplete}
          {...comunes}
        />
      )}
      {error && (
        <p id={`error-${def.campo}`} className="mt-1 font-body text-xs text-textoAlerta">
          {error}
        </p>
      )}
    </div>
  );
}

type Props = {
  datos: DatosCliente;
  errores: ErroresCliente;
  trampa: string;
  onCambiar: (campo: keyof DatosCliente, valor: string) => void;
  onTrampa: (valor: string) => void;
  onEnviar: (e: React.FormEvent) => void;
};

export function FormularioEntrega({ datos, errores, trampa, onCambiar, onTrampa, onEnviar }: Props) {
  return (
    <form
      id="form-pedido"
      onSubmit={onEnviar}
      noValidate
      className="rounded-2xl bg-white/60 p-5 ring-1 ring-bordeSuave/20"
    >
      <p className="font-display text-xl text-textoSubtitulo">Datos de entrega</p>
      <p className="mt-1 font-body text-xs text-textoPrincipal/60">
        Los guardamos en este dispositivo para que no tengas que escribirlos otra vez.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {CAMPOS.map((def) => (
          <CampoFormulario
            key={def.campo}
            def={def}
            valor={datos[def.campo]}
            error={errores[def.campo]}
            onCambiar={onCambiar}
          />
        ))}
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
            onChange={(e) => onTrampa(e.target.value)}
          />
        </label>
      </div>
    </form>
  );
}
