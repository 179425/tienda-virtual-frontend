import type { Metadata } from "next";
import { adminConfigurado } from "@/lib/admin/token";
import { haySesionAdmin } from "@/lib/admin/sesion";
import { LoginAdmin } from "@/features/admin/LoginAdmin";
import { PanelAdmin } from "@/features/admin/PanelAdmin";

// Ruta oculta: no aparece en ningún menú ni en el sitemap, y se le pide a los
// buscadores que no la indexen. Para cambiar la dirección, renombra esta carpeta
// (y la línea de robots.ts). Se protege con la clave ADMIN_CLAVE.
export const metadata: Metadata = {
  title: "Administración",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function PaginaAdmin() {
  if (!adminConfigurado()) {
    return (
      <div className="mx-auto max-w-md px-5 py-20">
        <h1 className="font-display text-2xl text-textoPrincipal">Panel desactivado</h1>
        <p className="mt-3 font-body text-sm text-textoEtiqueta">
          Define la variable <strong>ADMIN_CLAVE</strong> (mínimo 8 caracteres) en el servidor y vuelve a cargar.
        </p>
      </div>
    );
  }
  return (await haySesionAdmin()) ? <PanelAdmin /> : <LoginAdmin />;
}
