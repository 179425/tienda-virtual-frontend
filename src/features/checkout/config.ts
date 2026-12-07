// ===== AJUSTES DEL NEGOCIO =====

// Número de WhatsApp de la tienda, en formato internacional sin "+" ni espacios.
// Ejemplo Colombia: 57 3xxxxxxxxx
export const WHATSAPP_NUMERO = "573173404951";

// Domicilio y pedido mínimo (en pesos). Con 0 / null / "" no se muestra ni se cobra nada.
export const COSTO_DOMICILIO = 0;
export const DOMICILIO_GRATIS_DESDE: number | null = null; // ej: 40000
export const PEDIDO_MINIMO = 0; // ej: 10000

// Textos informativos que se muestran en el carrito y el pie de página.
export const ZONA_COBERTURA = ""; // ej: "Barrios del centro y zonas aledañas"
export const HORARIO_ATENCION = ""; // ej: "Lunes a sábado, 8:00 a. m. a 7:00 p. m."

// Guarda nombre, teléfono, dirección y notas del cliente en la tabla
// "pending_orders". Requiere estas columnas (ver README, sección "Datos del
// cliente en el pedido"). Si no existen, el pedido se guarda igual sin esos
// datos y el cliente los envía en el mensaje de WhatsApp.
export const GUARDAR_DATOS_CLIENTE_EN_PEDIDO = true;

// Medios de pago que aceptas (texto libre que se muestra al cliente).
// Ej: "Efectivo, Nequi o transferencia al recibir". Si lo dejas vacío se dice
// que el pago se coordina por WhatsApp.
export const MEDIOS_PAGO = "";
