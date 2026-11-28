export type DatosCliente = {
  nombre: string;
  telefono: string;
  direccion: string;
  notas: string;
};

export type ErroresCliente = Partial<Record<keyof DatosCliente, string>>;

export const DATOS_CLIENTE_VACIOS: DatosCliente = {
  nombre: "",
  telefono: "",
  direccion: "",
  notas: "",
};

// Deja solo los dígitos y quita el indicativo 57 si lo escribieron.
export function normalizarTelefono(telefono: string): string {
  const digitos = telefono.replace(/\D/g, "");
  return digitos.length === 12 && digitos.startsWith("57") ? digitos.slice(2) : digitos;
}

export function limpiarDatosCliente(d: DatosCliente): DatosCliente {
  return {
    nombre: d.nombre.trim().replace(/\s+/g, " "),
    telefono: normalizarTelefono(d.telefono),
    direccion: d.direccion.trim().replace(/\s+/g, " "),
    notas: d.notas.trim(),
  };
}

// Se usa en el navegador (para avisar al instante) y en el servidor (porque
// nunca se debe confiar solo en lo que valida el navegador).
export function validarDatosCliente(d: DatosCliente): ErroresCliente {
  const errores: ErroresCliente = {};

  if (d.nombre.length < 2) errores.nombre = "Escribe tu nombre.";
  else if (d.nombre.length > 80) errores.nombre = "El nombre es muy largo.";

  if (!/^3\d{9}$/.test(d.telefono)) {
    errores.telefono = "Escribe un celular de 10 dígitos (ej: 3001234567).";
  }

  if (d.direccion.length < 6) errores.direccion = "Escribe la dirección de entrega.";
  else if (d.direccion.length > 160) errores.direccion = "La dirección es muy larga.";

  if (d.notas.length > 300) errores.notas = "Máximo 300 caracteres.";

  return errores;
}
