"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useBolsa, useCarrito } from "./carrito";

export type GrupoMenu = [string, [string, string][]];

/** Cabecera fija con menú lateral (foco atrapado), buscador y contador de la cotización. */
export function Cabecera({ grupos }: { grupos: GrupoMenu[] }) {
  const ruta = usePathname(), router = useRouter();
  const items = useCarrito();
  const n = items.reduce((a, i) => a + i.cantidad, 0);
  const nb = useBolsa().reduce((a, i) => a + i.cantidad, 0);
  const [abierto, setAbierto] = useState(false), [scroll, setScroll] = useState(false);
  const panel = useRef<HTMLDivElement>(null), boton = useRef<HTMLButtonElement>(null);

  useEffect(() => { const f = () => setScroll(scrollY > 4); f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, []);
  useEffect(() => { setAbierto(false); }, [ruta]);
  useEffect(() => {
    if (!abierto) return;
    const p = panel.current!;
    const focos = () => [...p.querySelectorAll<HTMLElement>("a[href],button")];
    focos()[0]?.focus();
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAbierto(false);
      if (e.key === "Tab") {
        const f = focos(), a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    };
    document.addEventListener("keydown", tecla);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", tecla); document.body.style.overflow = ""; boton.current?.focus(); };
  }, [abierto]);

  const activo = (p: string) => (ruta.startsWith(p) ? "on" : "");
  return (
    <>
      <a className="skip" href="#main">Saltar al contenido</a>
      <header className={`top ${scroll ? "scrolled" : ""}`}>
        <div className="top-in">
          <div className="top-l">
            <button ref={boton} className="circle" aria-label="Abrir menú" aria-expanded={abierto} aria-controls="drawer" onClick={() => setAbierto(true)}>
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>
            <nav className="main-nav" aria-label="Principal">
              <Link href="/productos" className={activo("/productos")}>Productos</Link>
              <Link href="/servicios" className={activo("/servicios")}>Servicios</Link>
              <Link href="/marcas-y-clientes" className={activo("/marcas-y-clientes")}>Marcas</Link>
              <Link href="/envios" className={activo("/envios")}>Envíos</Link>
            </nav>
          </div>
          <Link className="brand" href="/" aria-label="INGENIX, ir al inicio">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="INGENIX" width={151} height={38} />
          </Link>
          <div className="top-r">
            <form className="search" role="search" action="/productos" onSubmit={(e) => { e.preventDefault(); const q = new FormData(e.currentTarget).get("q"); if (q) router.push(`/productos?q=${encodeURIComponent(String(q))}#catalogo`); }}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" fill="none" /><path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
              <label className="sr" htmlFor="q">Buscar repuestos o servicios</label>
              <input id="q" name="q" type="search" placeholder="Buscar…" autoComplete="off" />
            </form>
            <Link className="icon-btn" href="/contacto" aria-label="Contacto">
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinejoin="round" /></svg>
            </Link>
            <Link className="icon-btn cart-btn" href="/cotizacion" aria-label={`Ver cotización de servicios (${n} ítems)`}>
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 3h7l4 4v14H7z" stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinejoin="round" /><path d="M10 11h6M10 15h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
              <span className="badge" hidden={!n}>{n}</span>
            </Link>
            <Link className="icon-btn cart-btn" href="/bolsa" aria-label={`Ver carrito de compras (${nb} artículos)`}>
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 8h14l-1 12H6z" stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinejoin="round" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinecap="round" /></svg>
              <span className="badge" hidden={!nb}>{nb}</span>
            </Link>
          </div>
        </div>
      </header>
      <div className="drawer" id="drawer" hidden={!abierto} onClick={(e) => { if (e.target === e.currentTarget) setAbierto(false); }}>
        <div className="drawer-panel" role="dialog" aria-modal="true" aria-label="Menú" ref={panel}>
          <div className="drawer-head">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="INGENIX" width={136} height={34} style={{ height: 34, width: "auto" }} />
            <button className="circle" aria-label="Cerrar menú" onClick={() => setAbierto(false)}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>
          </div>
          <nav className="drawer-nav" aria-label="Menú completo">
            <Link href="/">Inicio</Link>
            {grupos.map(([h, l]) => <div key={h}><h4>{h}</h4>{l.map(([a, t]) => <Link key={a} href={a}>{t}</Link>)}</div>)}
          </nav>
        </div>
      </div>
    </>
  );
}
