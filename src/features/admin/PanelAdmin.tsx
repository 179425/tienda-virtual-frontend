"use client";

import { useState } from "react";
import { llamar } from "./api";
import { AnunciosAdmin } from "./AnunciosAdmin";
import { ProductosAdmin } from "./ProductosAdmin";

const PESTANAS = [
  { id: "productos", texto: "Productos" },
  { id: "anuncios", texto: "Anuncios" },
] as const;

export function PanelAdmin() {
  const [pestana, setPestana] = useState<(typeof PESTANAS)[number]["id"]>("productos");

  async function salir() {
    await llamar("/api/admin/sesion", { method: "DELETE" }).catch(() => {});
    window.location.reload();
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-10">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-3xl text-textoPrincipal">Administración</h1>
        <button
          type="button"
          onClick={salir}
          className="rounded-sm border border-bordeSuave px-4 py-2 font-body text-sm text-botonTercerioTexto hover:bg-fondoSuave"
        >
          Salir
        </button>
      </div>

      <div className="mt-6 flex gap-6 border-b border-bordeSuave/30" role="tablist" aria-label="Secciones">
        {PESTANAS.map((p) => (
          <button
            key={p.id}
            id={`pestana-${p.id}`}
            role="tab"
            type="button"
            aria-selected={pestana === p.id}
            aria-controls={`panel-${p.id}`}
            onClick={() => setPestana(p.id)}
            className={`-mb-px border-b-2 pb-3 font-body text-sm font-medium ${
              pestana === p.id ? "border-acentoOro text-textoPrincipal" : "border-transparent text-textoEtiqueta"
            }`}
          >
            {p.texto}
          </button>
        ))}
      </div>

      <div id={`panel-${pestana}`} role="tabpanel" aria-labelledby={`pestana-${pestana}`} className="mt-6">
        {pestana === "productos" ? <ProductosAdmin /> : <AnunciosAdmin />}
      </div>
    </div>
  );
}
