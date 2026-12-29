"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useBolsa, useCarrito } from "./carrito";
import { Icono } from "./Iconos";

export type GrupoMenu = [string, [string, string][]];
type ItemMega = { t: string; href: string; ico?: string; sub?: string; logo?: string; hijos?: ItemMega[] };
export type Mega = { productos: ItemMega[]; servicios: ItemMega[]; marcas: ItemMega[]; envios: ItemMega[] };
type Clave = keyof Mega;

function PanelMega({ clave, mega }: { clave: Clave; mega: Mega }) {
  if (clave === "productos") return (
    <div className="mega-in mega-prod">
      {mega.productos.map((l) => (
        <div key={l.href} className="mega-col">
          <Link href={l.href} className="mega-h"><span className="ico-b sm"><Icono n={l.ico!} tam={20} /></span>{l.t}</Link>
          {l.hijos?.length ? l.hijos.map((c) => <Link key={c.href} href={c.href} className="mega-l">{c.t}</Link>) : <Link href={l.href} className="mega-l mega-dim">Bajo pedido</Link>}
        </div>
      ))}
      <Link href="/productos" className="mega-todo">Ver todo el catálogo →</Link>
    </div>
  );
  if (clave === "marcas") return (
    <div className="mega-in">
      <div className="mega-logos">
        {mega.marcas.map((m) => (
          // eslint-disable-next-line @next/next/no-img-element
          <Link key={m.t} href={m.href} title={m.t}><img src={m.logo} alt={m.t} loading="lazy" /></Link>
        ))}
      </div>
      <Link href="/marcas-y-clientes" className="mega-todo">Ver todas las marcas →</Link>
    </div>
  );
  const lista = mega[clave];
  return (
    <div className="mega-in">
      <div className="mega-grid">
        {lista.map((x) => (
          <Link key={x.href} href={x.href} className="mega-card">
            <span className="ico-b sm"><Icono n={x.ico!} tam={20} /></span>
            <span><strong>{x.t}</strong>{x.sub && <small>{x.sub}</small>}</span>
          </Link>
        ))}
      </div>
      <Link href={clave === "servicios" ? "/servicios" : "/envios"} className="mega-todo">{clave === "servicios" ? "Ver todos los servicios →" : "Ir a envíos →"}</Link>
    </div>
  );
}

/** Cabecera fija con menú lateral (foco atrapado), buscador y contador de la cotización. */
export function Cabecera({ grupos, mega }: { grupos: GrupoMenu[]; mega: Mega }) {
  const ruta = usePathname(), router = useRouter();
  const items = useCarrito();
  const n = items.reduce((a, i) => a + i.cantidad, 0);
  const nb = useBolsa().reduce((a, i) => a + i.cantidad, 0);
  const [abierto, setAbierto] = useState(false), [scroll, setScroll] = useState(false);
  const panel = useRef<HTMLDivElement>(null), boton = useRef<HTMLButtonElement>(null);
  const [menu, setMenu] = useState<Clave | null>(null);
  const espera = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const abrir = (k: Clave) => { clearTimeout(espera.current); setMenu(k); };
  const cerrar = () => { clearTimeout(espera.current); espera.current = setTimeout(() => setMenu(null), 160); };
  useEffect(() => { if (!menu) return; const f = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(null); }; addEventListener("keydown", f); return () => removeEventListener("keydown", f); }, [menu]);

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
            <nav className="main-nav" aria-label="Principal" onMouseLeave={cerrar}>
              {([["productos", "/productos", "Productos"], ["servicios", "/servicios", "Servicios"], ["marcas", "/marcas-y-clientes", "Marcas"], ["envios", "/envios", "Envíos"]] as [Clave, string, string][]).map(([k, h, t]) => (
                <Link key={k} href={h} className={`${activo(h)} ${menu === k ? "abre" : ""}`} aria-expanded={menu === k} aria-haspopup="true"
                  onMouseEnter={() => abrir(k)} onFocus={() => abrir(k)}>
                  {t}<svg className="chev" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </Link>
              ))}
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
        <div className={`mega ${menu ? "on" : ""}`} onMouseEnter={() => menu && abrir(menu)} onMouseLeave={cerrar} hidden={!menu}
          onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setMenu(null); }}>
          {menu && <PanelMega key={menu} clave={menu} mega={mega} />}
        </div>
      </header>
      <div className={`mega-velo ${menu ? "on" : ""}`} aria-hidden="true" onMouseEnter={() => setMenu(null)} />
      <div className="drawer" id="drawer" hidden={!abierto} onClick={(e) => { if (e.target === e.currentTarget) setAbierto(false); }}>
        <div className="drawer-panel" role="dialog" aria-modal="true" aria-label="Menú" ref={panel}>
          <div className="drawer-head">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="INGENIX" width={136} height={34} style={{ height: 34, width: "auto" }} />
            <button className="circle" aria-label="Cerrar menú" onClick={() => setAbierto(false)}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>
          </div>
          <nav className="drawer-nav acc" aria-label="Menú completo" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setAbierto(false); }}>
            <Link href="/" className="acc-top">Inicio</Link>
            <details name="menu">
              <summary><span className="ico-b sm"><Icono n="package" tam={18} /></span>Productos</summary>
              <div className="acc-body">
                <Link href="/productos" className="acc-all">Ver todo el catálogo</Link>
                {mega.productos.map((l) => l.hijos?.length ? (
                  <details key={l.href} name="linea" className="acc-sub">
                    <summary><Icono n={l.ico!} tam={18} />{l.t}</summary>
                    <div className="acc-body">
                      <Link href={l.href} className="acc-all">Toda la línea {l.t}</Link>
                      {l.hijos.map((c) => <Link key={c.href} href={c.href}>{c.t}</Link>)}
                    </div>
                  </details>
                ) : <Link key={l.href} href={l.href} className="acc-leaf"><Icono n={l.ico!} tam={18} />{l.t}</Link>)}
              </div>
            </details>
            <details name="menu">
              <summary><span className="ico-b sm"><Icono n="activity" tam={18} /></span>Servicios</summary>
              <div className="acc-body">
                <Link href="/servicios" className="acc-all">Todos los servicios</Link>
                {mega.servicios.map((x) => <Link key={x.href} href={x.href} className="acc-leaf"><Icono n={x.ico!} tam={18} />{x.t}</Link>)}
              </div>
            </details>
            <details name="menu">
              <summary><span className="ico-b sm"><Icono n="tag" tam={18} /></span>Marcas</summary>
              <div className="acc-body">
                <Link href="/marcas-y-clientes" className="acc-all">Todas las marcas</Link>
                {mega.marcas.map((m) => <Link key={m.t} href={m.href}>{m.t}</Link>)}
              </div>
            </details>
            <details name="menu">
              <summary><span className="ico-b sm"><Icono n="truck" tam={18} /></span>Envíos</summary>
              <div className="acc-body">
                {mega.envios.map((x) => <Link key={x.href} href={x.href} className="acc-leaf"><Icono n={x.ico!} tam={18} />{x.t}</Link>)}
              </div>
            </details>
            {grupos.filter(([h]) => h === "Empresa").map(([h, l]) => (
              <details key={h} name="menu">
                <summary><span className="ico-b sm"><Icono n="factory" tam={18} /></span>{h}</summary>
                <div className="acc-body">{l.filter(([a]) => !a.startsWith("/envios")).map(([a, t]) => <Link key={a} href={a}>{t}</Link>)}</div>
              </details>
            ))}
          </nav>
        </div>
      </div>
    </>
  );
}
