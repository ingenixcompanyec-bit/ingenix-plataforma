import Link from "next/link";
import { etiquetaEstado } from "@/lib/formato";

export function Encabezado({ titulo, children, volver }: { titulo: string; children?: React.ReactNode; volver?: { href: string; texto: string } }) {
  return (
    <header className="adm-head">
      <div>
        {volver && <Link className="t-label link" href={volver.href}>← {volver.texto}</Link>}
        <h1 className="t-display">{titulo}</h1>
      </div>
      {children && <div className="adm-head__acciones">{children}</div>}
    </header>
  );
}

/** Mensajes de resultado que llegan por la URL (?ok= / ?error=) tras una acción. */
export function Avisos({ sp }: { sp: Record<string, string | string[] | undefined> }) {
  const ok = typeof sp.ok === "string" ? sp.ok : null;
  const err = typeof sp.error === "string" ? (sp.error === "permiso" ? "Su rol no tiene acceso a esa sección." : sp.error) : null;
  return (
    <>
      {ok && <p className="adm-aviso adm-aviso--ok t-body-s" role="status">{ok}</p>}
      {err && <p className="adm-aviso adm-aviso--error t-body-s" role="alert">{err}</p>}
    </>
  );
}

export const Estado = ({ e }: { e: string }) => <span className={`adm-estado adm-estado--${e} t-label`}>{etiquetaEstado(e)}</span>;

export function Seccion({ titulo, children, descripcion }: { titulo: string; descripcion?: string; children: React.ReactNode }) {
  return (
    <section className="adm-sec">
      <h2 className="t-title"><em>{titulo}</em></h2>
      {descripcion && <p className="t-body-s soft">{descripcion}</p>}
      {children}
    </section>
  );
}

