import { ImageResponse } from "next/og";

// Imagen que aparece al compartir el enlace de la tienda (WhatsApp, Facebook, etc.).
export const alt = "SeArys — Aseo, mercado y mascotas";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function ImagenCompartir() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#d960d1",
          color: "#241A14",
        }}
      >
        <div style={{ fontSize: 150, fontWeight: 700, display: "flex" }}>SeArys</div>
        <div style={{ fontSize: 46, marginTop: 12, color: "#241A14", display: "flex" }}>
          Aseo, mercado y mascotas
        </div>
        <div
          style={{
            marginTop: 44,
            fontSize: 32,
            background: "#57f51f",
            color: "#241A14",
            padding: "14px 36px",
            borderRadius: 999,
            display: "flex",
          }}
        >
          Pide por WhatsApp
        </div>
      </div>
    ),
    { ...size }
  );
}
