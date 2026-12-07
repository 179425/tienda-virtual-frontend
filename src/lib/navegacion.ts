// Cuenta las navegaciones dentro de la tienda (sin recargar). Sirve para saber si
// "volver" puede usar el historial real o si la persona llegó directo a esta página.
let navegaciones = 0;

export function registrarNavegacion() {
  navegaciones += 1;
}

export function hayHistorialInterno(): boolean {
  return navegaciones > 0;
}
