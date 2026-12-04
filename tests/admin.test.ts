import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { claveCorrecta, crearToken, tokenValido, DURACION_SESION_S } from "@/lib/admin/token";
import { firmarParametros, crearFirmaSubida } from "@/lib/admin/firma";
import { enlaceAnuncioOpcional, idValido, textoOpcional, urlCloudinaryOpcional } from "@/lib/admin/validar";
import { urlImagenGuardada, urlPosterVideo, urlVideoOptimizado, esUrlCloudinary } from "@/lib/cloudinary";
import { consultarConFallback, faltaColumna } from "@/lib/supabase/columnas";

const entorno = { ...process.env };
beforeEach(() => {
  process.env.ADMIN_CLAVE = "una-clave-larga";
});
afterEach(() => {
  process.env = { ...entorno };
});

describe("sesión del panel", () => {
  it("acepta solo la clave correcta", () => {
    expect(claveCorrecta("una-clave-larga")).toBe(true);
    expect(claveCorrecta("otra")).toBe(false);
    expect(claveCorrecta("")).toBe(false);
  });

  it("queda desactivado si la clave es corta o no existe", () => {
    process.env.ADMIN_CLAVE = "corta";
    expect(claveCorrecta("corta")).toBe(false);
    expect(tokenValido(crearToken())).toBe(false);
    delete process.env.ADMIN_CLAVE;
    expect(claveCorrecta("")).toBe(false);
  });

  it("el token sirve, caduca y no se puede alterar", () => {
    const ahora = Date.now();
    const token = crearToken(ahora);
    expect(tokenValido(token, ahora + 1000)).toBe(true);
    expect(tokenValido(token, ahora + (DURACION_SESION_S + 5) * 1000)).toBe(false);

    const [caducidad, firma] = token.split(".");
    const alargado = `${Number(caducidad) + 99999}.${firma}`;
    expect(tokenValido(alargado, ahora)).toBe(false);
    expect(tokenValido(undefined)).toBe(false);
    expect(tokenValido("basura")).toBe(false);
  });

  it("cambiar la clave invalida las sesiones anteriores", () => {
    const token = crearToken();
    process.env.ADMIN_CLAVE = "clave-nueva-123";
    expect(tokenValido(token)).toBe(false);
  });
});

describe("firma de Cloudinary", () => {
  it("coincide con el ejemplo de la documentación oficial", () => {
    const firma = firmarParametros(
      { eager: "w_400,h_300,c_pad|w_260,h_200,c_crop", public_id: "sample_image", timestamp: 1315060510 },
      "abcd"
    );
    expect(firma).toBe("bfd09f95f331f558cbd1320e67aa8d488770583e");
  });

  it("devuelve null si faltan las claves y firma cuando están", () => {
    delete process.env.CLOUDINARY_API_KEY;
    delete process.env.CLOUDINARY_API_SECRET;
    expect(crearFirmaSubida("imagen")).toBeNull();

    process.env.CLOUDINARY_API_KEY = "123";
    process.env.CLOUDINARY_API_SECRET = "secreto";
    const f = crearFirmaSubida("video", 1700000000)!;
    expect(f.resourceType).toBe("video");
    expect(f.folder).toBe("searys-store/videos");
    expect(f.allowedFormats).toBe("mp4,mov,webm");
    expect(f.signature).toBe(
      firmarParametros({ allowed_formats: "mp4,mov,webm", folder: "searys-store/videos", timestamp: 1700000000 }, "secreto")
    );
    expect(JSON.stringify(f)).not.toContain("secreto");
  });
});

describe("enlaces de Cloudinary", () => {
  const video = "https://res.cloudinary.com/dgjsxjxmm/video/upload/v123/searys-store/videos/abc.mov";
  it("optimiza el video y genera la portada", () => {
    expect(urlVideoOptimizado(video)).toBe(
      "https://res.cloudinary.com/dgjsxjxmm/video/upload/c_limit,w_540,q_auto,vc_h264/v123/searys-store/videos/abc.mp4"
    );
    expect(urlPosterVideo(video)).toBe(
      "https://res.cloudinary.com/dgjsxjxmm/video/upload/so_0,c_limit,w_540,q_auto/v123/searys-store/videos/abc.jpg"
    );
  });
  it("las fotos nuevas llevan formato y calidad automáticos", () => {
    expect(urlImagenGuardada("https://res.cloudinary.com/dgjsxjxmm/image/upload/v1/searys-store/products/x.webp")).toBe(
      "https://res.cloudinary.com/dgjsxjxmm/image/upload/f_auto,q_auto/v1/searys-store/products/x.webp"
    );
  });
  it("no toca enlaces de otros sitios", () => {
    const otro = "https://ejemplo.com/video.mp4";
    expect(urlVideoOptimizado(otro)).toBe(otro);
    expect(esUrlCloudinary(otro)).toBe(false);
    expect(esUrlCloudinary("http://res.cloudinary.com/x")).toBe(false);
  });
});

describe("validaciones del panel", () => {
  it("ids", () => {
    expect(idValido("12")).toBe(12);
    expect(idValido("0")).toBeNull();
    expect(idValido("1; drop table")).toBeNull();
  });
  it("textos", () => {
    expect(textoOpcional("  Aseo ", 60)).toBe("Aseo");
    expect(textoOpcional("   ", 60)).toBeNull();
    expect(textoOpcional("x".repeat(61), 60)).toBeUndefined();
    expect(textoOpcional(5, 60)).toBeUndefined();
  });
  it("solo acepta archivos de Cloudinary", () => {
    expect(urlCloudinaryOpcional("https://res.cloudinary.com/a/image/upload/x.png")).toContain("cloudinary");
    expect(urlCloudinaryOpcional("")).toBeNull();
    expect(urlCloudinaryOpcional("javascript:alert(1)")).toBeUndefined();
    expect(urlCloudinaryOpcional("https://malo.com/x.png")).toBeUndefined();
  });
  it("enlaces de anuncios", () => {
    expect(enlaceAnuncioOpcional("/categoria/aseo")).toBe("/categoria/aseo");
    expect(enlaceAnuncioOpcional("https://a.com")).toBe("https://a.com");
    expect(enlaceAnuncioOpcional("//malo.com")).toBeUndefined();
    expect(enlaceAnuncioOpcional("javascript:1")).toBeUndefined();
    expect(enlaceAnuncioOpcional("")).toBeNull();
  });
});

describe("respaldo si falta el SQL de columnas nuevas", () => {
  it("reconoce el error de columna inexistente", () => {
    expect(faltaColumna({ code: "42703", message: "x" })).toBe(true);
    expect(faltaColumna({ message: 'column products.video_url does not exist' })).toBe(true);
    expect(faltaColumna({ code: "XX", message: "otro" })).toBe(false);
  });

  it("repite la consulta con las columnas de siempre", async () => {
    const consulta = vi.fn(async (columnas: string) =>
      columnas.includes("video_url")
        ? { data: null, error: { code: "42703", message: "column does not exist" } }
        : { data: [{ id: 1 }], error: null }
    );
    const r = await consultarConFallback(consulta);
    expect(consulta).toHaveBeenCalledTimes(2);
    expect(r.faltaSql).toBe(true);
    expect(r.data).toEqual([{ id: 1 }]);
  });

  it("no repite si todo va bien", async () => {
    const consulta = vi.fn(async () => ({ data: [], error: null }));
    const r = await consultarConFallback(consulta);
    expect(consulta).toHaveBeenCalledTimes(1);
    expect(r.faltaSql).toBe(false);
  });
});
