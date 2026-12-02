import { describe, it, expect, vi, beforeEach } from "vitest";

// ---- Base de datos falsa: solo lo que usa /api/pedidos ----
type Resp = { data?: unknown; error?: { code?: string; message: string } | null };
const db = {
  previo: null as unknown,
  rpc: vi.fn<(n: string, a: Record<string, unknown>) => Promise<Resp>>(),
  inserts: [] as Record<string, unknown>[],
  insertResultados: [] as Resp[],
};

vi.mock("@/lib/supabase/server", () => ({
  getSupabaseFresco: () => ({
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: db.previo, error: null }) }) }),
      insert: async (fila: Record<string, unknown>) => {
        db.inserts.push(fila);
        return db.insertResultados.shift() ?? { error: null };
      },
    }),
    rpc: (n: string, a: Record<string, unknown>) => db.rpc(n, a),
  }),
}));

vi.mock("@/features/catalogo/servidor", () => ({
  obtenerProductosFrescos: async () => [
    { id: "1", slug: "jabon-1", nombre: "Jabón", categoria: "Aseo", precio: 2000, descripcion: "", descripcion_corta: "", imagen: "", stock: 5 },
  ],
}));

const { POST } = await import("@/app/api/pedidos/route");

const cliente = { nombre: "Ana Pérez", telefono: "3001234567", direccion: "Calle 1 # 2-3", notas: "" };
let ip = 0;
const pedir = (extra: Record<string, unknown> = {}) =>
  POST(
    new Request("http://x/api/pedidos", {
      method: "POST",
      headers: { "x-forwarded-for": `10.0.0.${++ip}` },
      body: JSON.stringify({ items: [{ id: 1, cantidad: 2 }], cliente, totalEsperado: 4000, ...extra }),
    })
  );

beforeEach(() => {
  db.previo = null;
  db.inserts = [];
  db.insertResultados = [];
  db.rpc.mockReset();
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("/api/pedidos", () => {
  it("guarda con web_create_order, con precio por línea y el número que mandó el navegador", async () => {
    db.rpc.mockResolvedValue({
      data: { duplicate: false, order: { order_number: "V-ABCDEFGH12", items: [{ product_id: 1, quantity: 2, name: "Jabón", price: 2000 }], subtotal: 4000, total: 4000 } },
    });
    const r = await (await pedir({ numeroPedido: "V-ABCDEFGH12" })).json();
    expect(r.ok).toBe(true);
    expect(r.numeroPedido).toBe("V-ABCDEFGH12");
    const [nombre, args] = db.rpc.mock.calls[0];
    expect(nombre).toBe("web_create_order");
    expect(args.p_order_number).toBe("V-ABCDEFGH12");
    expect(args.p_items).toEqual([{ product_id: 1, quantity: 2, name: "Jabón", price: 2000 }]);
  });

  it("un número con formato raro se ignora y el servidor genera el suyo", async () => {
    db.rpc.mockResolvedValue({ data: { duplicate: false, order: { order_number: "x", items: [], subtotal: 4000, total: 4000 } } });
    await pedir({ numeroPedido: "'; drop table" });
    expect(String(db.rpc.mock.calls[0][1].p_order_number)).toMatch(/^V-[A-Z0-9]{8,24}$/);
  });

  it("reintento de un pedido ya guardado: devuelve el mismo, sin llamar a la reserva", async () => {
    db.previo = { order_number: "V-ABCDEFGH12", items: [{ product_id: 1, quantity: 2, name: "Jabón", price: 2000 }], subtotal: 4000, total: 4000 };
    const r = await (await pedir({ numeroPedido: "V-ABCDEFGH12" })).json();
    expect(r.ok).toBe(true);
    expect(r.lineas).toEqual([{ nombre: "Jabón", cantidad: 2, precio: 2000 }]);
    expect(db.rpc).not.toHaveBeenCalled();
  });

  it("el reintento no gasta el límite de pedidos por IP", async () => {
    db.previo = { order_number: "V-ABCDEFGH12", items: [], subtotal: 4000, total: 4000 };
    const mismaIp = () =>
      POST(new Request("http://x", { method: "POST", headers: { "x-forwarded-for": "9.9.9.9" },
        body: JSON.stringify({ numeroPedido: "V-ABCDEFGH12", items: [{ id: 1, cantidad: 2 }], cliente, totalEsperado: 4000 }) }));
    for (let i = 0; i < 10; i++) expect((await mismaIp()).status).toBe(200);
  });

  it("mismo número pero otro total: se trata como pedido nuevo", async () => {
    db.previo = { order_number: "V-ABCDEFGH12", items: [], subtotal: 9999, total: 9999 };
    db.rpc.mockResolvedValue({ data: { duplicate: false, order: { order_number: "V-NUEVO", items: [], subtotal: 4000, total: 4000 } } });
    await pedir({ numeroPedido: "V-ABCDEFGH12" });
    expect(db.rpc.mock.calls[0][1].p_order_number).not.toBe("V-ABCDEFGH12");
  });

  it("sin stock (otro pedido lo apartó): 409 con el carrito actualizado a lo disponible", async () => {
    db.rpc.mockResolvedValue({ error: { code: "P0001", message: "OUT_OF_STOCK:1:1" } });
    const res = await pedir();
    const r = await res.json();
    expect(res.status).toBe(409);
    expect(r.codigo).toBe("CAMBIOS");
    expect(r.error).toContain("solo quedan 1");
    expect(r.productos.find((p: { id: string }) => p.id === "1").stock).toBe(1);
  });

  it("producto apartado por completo: dice que ya no está disponible", async () => {
    db.rpc.mockResolvedValue({ error: { code: "P0001", message: "OUT_OF_STOCK:1:0" } });
    const r = await (await pedir()).json();
    expect(r.error).toContain("ya no está disponible");
  });

  it("precio cambiado: 409 y se pide confirmar de nuevo", async () => {
    db.rpc.mockResolvedValue({ error: { code: "P0001", message: "PRICE_CHANGED:1" } });
    const res = await pedir();
    expect(res.status).toBe(409);
    expect((await res.json()).error).toContain("precios cambiaron");
  });

  it("si web_create_order no está instalada, guarda directo (con precio por línea)", async () => {
    db.rpc.mockResolvedValue({ error: { code: "PGRST202", message: "Could not find the function public.web_create_order" } });
    const r = await (await pedir()).json();
    expect(r.ok).toBe(true);
    expect(db.inserts).toHaveLength(1);
    expect((db.inserts[0].items as { price: number }[])[0].price).toBe(2000);
    expect(db.inserts[0].customer_name).toBe("Ana Pérez");
  });

  it("directo + faltan columnas del cliente (PGRST204): guarda sin ellas y lo deja en el log", async () => {
    db.rpc.mockResolvedValue({ error: { code: "PGRST202", message: "Could not find the function" } });
    db.insertResultados = [{ error: { code: "PGRST204", message: "Could not find the 'customer_name' column" } }];
    const r = await (await pedir()).json();
    expect(r.ok).toBe(true);
    expect(db.inserts).toHaveLength(2);
    expect(db.inserts[1].customer_name).toBeUndefined();
    expect(console.error).toHaveBeenCalled();
  });

  it("directo + error NO relacionado con columnas (aunque diga 'column'): falla, no se oculta", async () => {
    db.rpc.mockResolvedValue({ error: { code: "PGRST202", message: "Could not find the function" } });
    db.insertResultados = [{ error: { code: "23502", message: 'null value in column "total" violates not-null constraint' } }];
    const res = await pedir();
    expect(res.status).toBe(500);
    expect(db.inserts).toHaveLength(1);   // no hubo un segundo intento silencioso
  });
});
