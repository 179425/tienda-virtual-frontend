// Número de pedido: lo genera el NAVEGADOR una sola vez por intento y viaja al servidor.
// Así, si la respuesta se pierde y el cliente reintenta, el servidor reconoce el mismo
// pedido (por su número) en lugar de crear uno repetido.
const FORMATO = /^V-[A-Z0-9]{8,24}$/;

export function esNumeroPedidoValido(valor: unknown): valor is string {
  return typeof valor === "string" && FORMATO.test(valor);
}

export function nuevoNumeroPedido(): string {
  const bytes = new Uint8Array(4);
  globalThis.crypto.getRandomValues(bytes);
  const azar = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  return `V-${Date.now().toString(36).toUpperCase()}${azar}`;
}
