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
          background: "#000000",
          color: "#D4AF37",
        }}
      >
        <div style={{ fontSize: 150, display: "flex", letterSpacing: 4 }}>SeArys</div>
        <div style={{ width: 360, height: 6, marginTop: 8, borderTop: "4px solid #D4AF37", borderBottom: "1px solid #D4AF37", display: "flex" }} />
        <div style={{ fontSize: 46, marginTop: 24, color: "#F4EFE2", display: "flex" }}>
          Aseo, mercado y mascotas
        </div>
        <div
          style={{
            marginTop: 44,
            fontSize: 32,
            background: "#D4AF37",
            color: "#000000",
            padding: "14px 36px",
            borderRadius: 2,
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
