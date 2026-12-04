"use client";

import { useState } from "react";
import { llamar } from "./api";

export function LoginAdmin() {
  const [clave, setClave] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setError(null);
    try {
      await llamar("/api/admin/sesion", { method: "POST", body: JSON.stringify({ clave }) }, false);
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo entrar.");
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={entrar} className="mx-auto max-w-sm px-5 py-20">
      <h1 className="font-display text-3xl text-textoPrincipal">Administración</h1>
      <label htmlFor="clave" className="mt-8 block font-body text-sm font-medium text-textoPrincipal">
        Clave
      </label>
      <input
        id="clave"
        type="password"
        autoComplete="current-password"
        value={clave}
        onChange={(e) => setClave(e.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "error-clave" : undefined}
        className="mt-1 w-full rounded-sm border border-bordeSuave bg-white px-4 py-3 font-body text-sm text-textoPrincipal"
      />
      {error && (
        <p id="error-clave" role="alert" className="mt-2 font-body text-sm text-textoAlerta">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={enviando || clave.length === 0}
        className="mt-5 w-full rounded-sm bg-botonPrimarioFondo px-6 py-3 font-body text-sm font-medium text-botonPrimarioTexto ring-1 ring-inset ring-acentoOro hover:bg-botonPrimarioFondoHover hover:text-botonPrimarioTextoHover disabled:opacity-40"
      >
        {enviando ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
