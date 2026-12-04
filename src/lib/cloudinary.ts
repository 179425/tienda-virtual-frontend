// Funciones para construir enlaces de Cloudinary. Funcionan en el servidor y en el navegador.
//
// En la base de datos se guarda UN solo enlace por archivo y la transformación
// (tamaño, calidad, formato) se aplica al pedirlo: así el cliente descarga solo
// lo necesario y, si un día cambia el criterio, no hay que volver a subir nada.

const HOST = "res.cloudinary.com";

export function esUrlCloudinary(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname === HOST;
  } catch {
    return false;
  }
}

function insertarTransformacion(url: string, tipo: "image" | "video", transformacion: string): string {
  const marca = `/${tipo}/upload/`;
  const i = url.indexOf(marca);
  if (!esUrlCloudinary(url) || i === -1) return url;
  const antes = url.slice(0, i + marca.length);
  const despues = url.slice(i + marca.length);
  return `${antes}${transformacion}/${despues}`;
}

// Imagen recién subida: calidad y formato automáticos (igual que las que ya tienes).
export function urlImagenGuardada(secureUrl: string): string {
  return insertarTransformacion(secureUrl, "image", "f_auto,q_auto");
}

// Video para el feed: MP4 (H.264) de máximo 540 px de ancho y calidad automática.
export function urlVideoOptimizado(url: string, ancho = 540): string {
  const conTransformacion = insertarTransformacion(url, "video", `c_limit,w_${ancho},q_auto,vc_h264`);
  return conTransformacion.replace(/\.[a-z0-9]+(\?.*)?$/i, ".mp4$1");
}

// Primer cuadro del video como imagen, para mostrar mientras carga.
export function urlPosterVideo(url: string, ancho = 540): string {
  const conTransformacion = insertarTransformacion(url, "video", `so_0,c_limit,w_${ancho},q_auto`);
  return conTransformacion.replace(/\.[a-z0-9]+(\?.*)?$/i, ".jpg$1");
}

// Reglas de subida (se validan en el navegador antes de gastar datos y en la
// firma, que solo autoriza estos formatos).
export const FORMATOS_IMAGEN = ["jpg", "jpeg", "png", "webp"];
export const FORMATOS_VIDEO = ["mp4", "mov", "webm"];
export const MAX_BYTES_IMAGEN = 8 * 1024 * 1024;
export const MAX_BYTES_VIDEO = 40 * 1024 * 1024;
export const MAX_SEGUNDOS_VIDEO = 20;
export const CARPETA_IMAGENES = "searys-store/products";
export const CARPETA_VIDEOS = "searys-store/videos";
export const CARPETA_ANUNCIOS = "searys-store/anuncios";
