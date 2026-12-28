import type { Metadata } from "next";
import Link from "next/link";
import { Menu } from "@/components/admin/Menu";
import { requerirPersonal } from "@/lib/admin";
import { cerrarSesion } from "../acciones";

export const metadata: Metadata = { title: { default: "Panel", template: "%s · Panel INGENIX" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Protección: sin sesión → login (proxy); sin rol activo → /admin/sin-acceso. */
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { yo, sb } = await requerirPersonal();
  const [m, c, pd] = await Promise.all([
    sb.from("mensajes_contacto").select("id", { count: "exact", head: true }).eq("estado", "pendiente"),
    sb.from("cotizaciones").select("id", { count: "exact", head: true }).eq("estado", "nueva"),
    sb.from("pedidos").select("id", { count: "exact", head: true }).in("estado", ["pagado", "pendiente_pago"]),
  ]);
  return (
    <div className="adm">
      <aside className="adm-side">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <Link href="/admin" className="adm-side__brand"><img src="/logo.svg" alt="INGENIX" width={120} height={30} /></Link>
        <p className="t-label soft">Panel · {yo.rol === "admin" ? "Administración" : "Ventas"}</p>
        <Menu rol={yo.rol} avisos={{ "/admin/mensajes": m.count ?? 0, "/admin/cotizaciones": c.count ?? 0, "/admin/pedidos": pd.count ?? 0 }} />
        <div className="adm-side__foot">
          <p className="t-body-s">{yo.nombre}<br /><span className="soft">{yo.email}</span></p>
          <Link className="t-label link" href="/" target="_blank">Ver sitio ↗</Link>
          <form action={cerrarSesion}><button className="t-label link">Cerrar sesión</button></form>
        </div>
      </aside>
      <div className="adm-main">{children}</div>
    </div>
  );
}
