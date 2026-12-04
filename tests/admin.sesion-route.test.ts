import { describe, it, expect, beforeEach } from "vitest";
import { POST, DELETE } from "@/app/api/admin/sesion/route";
import { NOMBRE_COOKIE_ADMIN, tokenValido } from "@/lib/admin/token";

const pedir = (clave: unknown, ip = "1.1.1.1") =>
  POST(
    new Request("http://localhost/api/admin/sesion", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": ip },
      body: JSON.stringify({ clave }),
    })
  );

beforeEach(() => {
  process.env.ADMIN_CLAVE = "una-clave-larga";
});

describe("POST /api/admin/sesion", () => {
  it("clave correcta: 200 y cookie httpOnly con un token válido", async () => {
    const r = await pedir("una-clave-larga", "2.2.2.2");
    expect(r.status).toBe(200);
    const cookie = r.cookies.get(NOMBRE_COOKIE_ADMIN)!;
    expect(tokenValido(cookie.value)).toBe(true);
    expect(r.headers.get("set-cookie")).toMatch(/HttpOnly/i);
    expect(r.headers.get("set-cookie")).toMatch(/SameSite=strict/i);
  });

  it("clave incorrecta: 401 y sin cookie", async () => {
    const r = await pedir("mala", "3.3.3.3");
    expect(r.status).toBe(401);
    expect(r.cookies.get(NOMBRE_COOKIE_ADMIN)).toBeUndefined();
  });

  it("sin ADMIN_CLAVE el panel está desactivado (503)", async () => {
    delete process.env.ADMIN_CLAVE;
    expect((await pedir("lo-que-sea", "4.4.4.4")).status).toBe(503);
  });

  it("bloquea tras demasiados intentos desde la misma IP (429)", async () => {
    let ultimo = 0;
    for (let i = 0; i < 9; i++) ultimo = (await pedir("mala", "5.5.5.5")).status;
    expect(ultimo).toBe(429);
  });

  it("salir borra la cookie", async () => {
    const r = await DELETE();
    expect(r.cookies.get(NOMBRE_COOKIE_ADMIN)?.value).toBe("");
  });
});
