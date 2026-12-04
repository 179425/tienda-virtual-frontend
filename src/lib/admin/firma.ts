import { createHash } from "node:crypto";
import {
  CARPETA_ANUNCIOS,
  CARPETA_IMAGENES,
  CARPETA_VIDEOS,
  FORMATOS_IMAGEN,
  FORMATOS_VIDEO,
} from "@/lib/cloudinary";

export type TipoSubida = "imagen" | "video" | "anuncio-imagen" | "anuncio-video";

const REGLAS: Record<TipoSubida, { carpeta: string; formatos: string[]; recurso: "image" | "video" }> = {
  imagen: { carpeta: CARPETA_IMAGENES, formatos: FORMATOS_IMAGEN, recurso: "image" },
  video: { carpeta: CARPETA_VIDEOS, formatos: FORMATOS_VIDEO, recurso: "video" },
  "anuncio-imagen": { carpeta: CARPETA_ANUNCIOS, formatos: FORMATOS_IMAGEN, recurso: "image" },
  "anuncio-video": { carpeta: CARPETA_ANUNCIOS, formatos: FORMATOS_VIDEO, recurso: "video" },
};

export function esTipoSubida(valor: unknown): valor is TipoSubida {
  return typeof valor === "string" && valor in REGLAS;
}

// Firma de Cloudinary: SHA-1 de "param=valor&param=valor" en orden alfabético
// (sin file, api_key, cloud_name ni resource_type) más el API secret.
export function firmarParametros(parametros: Record<string, string | number>, secreto: string): string {
  const texto = Object.keys(parametros)
    .sort()
    .map((k) => `${k}=${parametros[k]}`)
    .join("&");
  return createHash("sha1").update(texto + secreto).digest("hex");
}

export type FirmaSubida = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  allowedFormats: string;
  signature: string;
  resourceType: "image" | "video";
};

// Devuelve null si faltan las claves de Cloudinary en el servidor.
export function crearFirmaSubida(tipo: TipoSubida, ahoraS: number = Math.floor(Date.now() / 1000)): FirmaSubida | null {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || "dgjsxjxmm";
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const secreto = process.env.CLOUDINARY_API_SECRET;
  if (!apiKey || !secreto) return null;

  const { carpeta, formatos, recurso } = REGLAS[tipo];
  const allowedFormats = formatos.join(",");
  const signature = firmarParametros(
    { allowed_formats: allowedFormats, folder: carpeta, timestamp: ahoraS },
    secreto
  );
  return { cloudName, apiKey, timestamp: ahoraS, folder: carpeta, allowedFormats, signature, resourceType: recurso };
}
