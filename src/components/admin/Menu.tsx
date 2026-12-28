"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS: { href: string; texto: string; solo?: "admin" }[] = [
  { href: "/admin", texto: "Resumen" },
  { href: "/admin/pedidos", texto: "Pedidos de la tienda" },
  { href: "/admin/cotizaciones", texto: "Cotizaciones y ventas" },
  { href: "/admin/mensajes", texto: "Mensajes" },
  { href: "/admin/productos", texto: "Productos", solo: "admin" },
  { href: "/admin/precios", texto: "Precios y pesos", solo: "admin" },
  { href: "/admin/servicios", texto: "Servicios", solo: "admin" },
  { href: "/admin/envios", texto: "Envíos", solo: "admin" },
  { href: "/admin/marcas", texto: "Marcas y clientes", solo: "admin" },
  { href: "/admin/configuracion", texto: "Contenido y contacto", solo: "admin" },
  { href: "/admin/usuarios", texto: "Usuarios", solo: "admin" },
  { href: "/admin/actividad", texto: "Actividad", solo: "admin" },
];

export function Menu({ rol, avisos }: { rol: string; avisos: Record<string, number> }) {
  const ruta = usePathname();
  return (
    <nav className="adm-nav" aria-label="Panel">
      {ITEMS.filter((i) => !i.solo || i.solo === rol).map((i) => {
        const activo = i.href === "/admin" ? ruta === "/admin" : ruta.startsWith(i.href);
        const n = avisos[i.href];
        return (
          <Link key={i.href} href={i.href} className={`adm-nav__link t-label ${activo ? "is-active" : ""}`} aria-current={activo ? "page" : undefined}>
            {i.texto}{n ? <span className="adm-badge" aria-label={`${n} pendientes`}>{n}</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}
