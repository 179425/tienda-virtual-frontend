import { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from "react";

type Variante = "primario" | "secundario" | "ghost";

const estilos: Record<Variante, string> = {
  primario:
    "bg-botonPrimarioFondo text-botonPrimarioTexto ring-1 ring-inset ring-acentoOro hover:bg-botonPrimarioFondoHover hover:text-botonPrimarioTextoHover transition-colors",
  secundario:
    "bg-botonSecundarioFondo text-botonSecundarioTexto ring-1 ring-inset ring-[#1FA971]/40 hover:brightness-95 transition-all",
  ghost:
    "bg-transparent text-botonTercerioTexto border border-bordeSuave hover:bg-fondoSuave transition-colors",
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-sm px-6 py-3 font-body font-medium text-sm tracking-wider disabled:opacity-40 disabled:cursor-not-allowed";

type BotonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: Variante;
  children: ReactNode;
};

export function Boton({ variante = "primario", className = "", children, ...props }: BotonProps) {
  return (
    <button className={`${base} ${estilos[variante]} ${className}`} {...props}>
      {children}
    </button>
  );
}

type EnlaceBotonProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variante?: Variante;
  children: ReactNode;
};

export function EnlaceBoton({ variante = "primario", className = "", children, ...props }: EnlaceBotonProps) {
  return (
    <a className={`${base} ${estilos[variante]} ${className}`} {...props}>
      {children}
    </a>
  );
}
