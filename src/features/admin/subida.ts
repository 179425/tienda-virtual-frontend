import {
  FORMATOS_IMAGEN,
  FORMATOS_VIDEO,
  MAX_BYTES_IMAGEN,
  MAX_BYTES_VIDEO,
  MAX_SEGUNDOS_VIDEO,
  urlImagenGuardada,
} from "@/lib/cloudinary";
import type { FirmaSubida, TipoSubida } from "@/lib/admin/firma";
import { llamar } from "./api";

const LADO_MAXIMO = 1200; // px: suficiente para la tienda y mucho más liviano que una foto de celular

const extension = (nombre: string) => nombre.split(".").pop()?.toLowerCase() ?? "";

// Reduce la foto antes de subirla (menos datos, menos espacio y descarga en Cloudinary).
// Si el navegador no puede procesarla, se sube tal cual mientras no pese demasiado.
export async function prepararImagen(archivo: File): Promise<File> {
  if (!FORMATOS_IMAGEN.includes(extension(archivo.name)) && !archivo.type.startsWith("image/")) {
    throw new Error("Elige una foto (JPG, PNG o WebP).");
  }

  try {
    const bitmap = await createImageBitmap(archivo, { imageOrientation: "from-image" });
    const escala = Math.min(1, LADO_MAXIMO / Math.max(bitmap.width, bitmap.height));
    const lienzo = document.createElement("canvas");
    lienzo.width = Math.round(bitmap.width * escala);
    lienzo.height = Math.round(bitmap.height * escala);
    lienzo.getContext("2d")?.drawImage(bitmap, 0, 0, lienzo.width, lienzo.height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((ok) => lienzo.toBlob(ok, "image/webp", 0.85));
    if (blob && (blob.size < archivo.size || escala < 1)) {
      return new File([blob], archivo.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" });
    }
  } catch {
    // Se intenta subir el original.
  }

  if (archivo.size > MAX_BYTES_IMAGEN) {
    throw new Error(`La foto pesa ${(archivo.size / 1048576).toFixed(1)} MB; el máximo es ${MAX_BYTES_IMAGEN / 1048576} MB.`);
  }
  return archivo;
}

// Revisa el video ANTES de subirlo para no gastar datos con un archivo que no sirve.
export async function validarVideo(archivo: File): Promise<void> {
  if (!FORMATOS_VIDEO.includes(extension(archivo.name))) {
    throw new Error("Elige un video MP4, MOV o WebM.");
  }
  if (archivo.size > MAX_BYTES_VIDEO) {
    throw new Error(
      `El video pesa ${(archivo.size / 1048576).toFixed(0)} MB; el máximo es ${MAX_BYTES_VIDEO / 1048576} MB. Grábalo más corto o en menor calidad.`
    );
  }

  // Duración: si el navegador no puede leerla (algunos formatos de iPhone) se deja pasar.
  const duracion = await new Promise<number | null>((resolver) => {
    const url = URL.createObjectURL(archivo);
    const video = document.createElement("video");
    const terminar = (valor: number | null) => {
      URL.revokeObjectURL(url);
      resolver(valor);
    };
    const espera = setTimeout(() => terminar(null), 8000);
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      clearTimeout(espera);
      terminar(Number.isFinite(video.duration) ? video.duration : null);
    };
    video.onerror = () => {
      clearTimeout(espera);
      terminar(null);
    };
    video.src = url;
  });

  if (duracion !== null && duracion > MAX_SEGUNDOS_VIDEO + 0.5) {
    throw new Error(`El video dura ${Math.round(duracion)} segundos; el máximo es ${MAX_SEGUNDOS_VIDEO}.`);
  }
}

// Sube el archivo directo a Cloudinary con una firma que entrega el servidor.
export async function subirArchivo(
  archivo: File,
  tipo: TipoSubida,
  alProgreso: (porcentaje: number) => void
): Promise<string> {
  const firma = await llamar<FirmaSubida>("/api/admin/firma", {
    method: "POST",
    body: JSON.stringify({ tipo }),
  });

  const datos = new FormData();
  datos.append("file", archivo);
  datos.append("api_key", firma.apiKey);
  datos.append("timestamp", String(firma.timestamp));
  datos.append("folder", firma.folder);
  datos.append("allowed_formats", firma.allowedFormats);
  datos.append("signature", firma.signature);

  const respuesta = await new Promise<{ secure_url?: string; error?: { message: string } }>((resolver, rechazar) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${firma.cloudName}/${firma.resourceType}/upload`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) alProgreso(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      try {
        resolver(JSON.parse(xhr.responseText));
      } catch {
        rechazar(new Error("Cloudinary respondió algo inesperado."));
      }
    };
    xhr.onerror = () => rechazar(new Error("No se pudo subir. Revisa tu conexión."));
    xhr.send(datos);
  });

  if (!respuesta.secure_url) {
    throw new Error(respuesta.error?.message ?? "Cloudinary no aceptó el archivo.");
  }
  return firma.resourceType === "image" ? urlImagenGuardada(respuesta.secure_url) : respuesta.secure_url;
}
