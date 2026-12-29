"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Children, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { carrito, type ItemCot } from "./carrito";

const reducir = () => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Aviso (toast) con pausa al pasar el cursor ---------- */
export function Aviso() {
  const [txt, setTxt] = useState<{ texto: string; href: string; enlace: string }>({ texto: "", href: "/cotizacion", enlace: "" }), [ver, setVer] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const programar = useCallback(() => { clearTimeout(t.current); t.current = setTimeout(() => setVer(false), 3200); }, []);
  useEffect(() => {
    const f = (e: Event) => { setTxt((e as CustomEvent<{ texto: string; href: string; enlace: string }>).detail); setVer(true); programar(); };
    window.addEventListener("ingenix:aviso", f);
    return () => window.removeEventListener("ingenix:aviso", f);
  }, [programar]);
  return (
    <div className={`toast ${ver ? "show" : ""}`} role="status" aria-live="polite" onMouseEnter={() => clearTimeout(t.current)} onMouseLeave={programar} onFocus={() => clearTimeout(t.current)}>
      <span>{txt.texto}</span>{ver && txt.enlace && <Link href={txt.href} onClick={() => setVer(false)} style={{ color: "#BDEBFA" }}>{txt.enlace}</Link>}
    </div>
  );
}

/* ---------- Aparición al hacer scroll (el contenido ya está en el HTML) ---------- */
const REVEAL = ".intro > *, .lead-min > *, .prod, .cat-tiles li, .lin-tiles li, .pol-list details, .marquee, .split > *, .card, .feat, .story, .rail-head, .rail, .prov > div, .cover-top > *, .lists li, .values > div, .mv > div, .report-row, .cinfo > div, .form, .zone, .chips span, .cta-in > *, .stories > h2, .grid2, .results-head, main h2:not(.slide h2)";
export function Revelar() {
  const ruta = usePathname();
  useEffect(() => {
    document.documentElement.classList.add("js");
    const main = document.getElementById("main"); if (!main) return;
    const els = [...main.querySelectorAll<HTMLElement>(REVEAL)];
    els.forEach((el) => { const i = el.parentNode ? [...el.parentNode.children].indexOf(el) : 0; el.classList.add("rv"); el.style.setProperty("--d", `${Math.min(i % 6, 5) * 0.08}s`); });
    requestAnimationFrame(() => main.querySelectorAll(".hero-full,.hero-min").forEach((h) => h.classList.add("in")));
    if (reducir() || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
    els.forEach((e) => { if (e.getBoundingClientRect().top < innerHeight) e.classList.add("in"); else io.observe(e); });
    return () => io.disconnect();
  }, [ruta]);
  return null;
}

/* ---------- Barra "Esta sección" ---------- */
export function BarraSeccion({ secciones }: { secciones: [string, string][] }) {
  const [abierta, setAbierta] = useState(false), [actual, setActual] = useState(secciones[0][1]);
  useEffect(() => {
    const nombres = Object.fromEntries(secciones);
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setActual(nombres[e.target.id]); }), { rootMargin: "-40% 0px -55% 0px" });
    secciones.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [secciones]);
  return (
    <div className={`secbar ${abierta ? "open" : ""}`}><div className="wrap">
      <button className="tog" aria-expanded={abierta} aria-controls="secmenu" onClick={() => setAbierta(!abierta)}>
        <span><small>Esta sección:</small><b>{actual}</b></span>
        <svg className="chev" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
      </button>
      <div className="secmenu" id="secmenu">
        {secciones.map(([id, t]) => <button key={id} onClick={() => { setAbierta(false); document.getElementById(id)?.scrollIntoView(); }}>{t}</button>)}
      </div>
    </div></div>
  );
}

/* ---------- Carrusel "Explore más": encaje por tarjeta, flechas y barra de avance ---------- */
const Flechita = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d={d} stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>;
export function Rail({ titulo, children }: { titulo: string; children: ReactNode }) {
  const r = useRef<HTMLDivElement>(null);
  const [p, setP] = useState({ w: 30, m: 0, ini: true, fin: false });
  const pintar = useCallback(() => {
    const el = r.current; if (!el) return;
    const max = el.scrollWidth - el.clientWidth, w = Math.max(15, (el.clientWidth / el.scrollWidth) * 100);
    setP({ w, m: max > 0 ? (el.scrollLeft / max) * (100 - w) : 0, ini: el.scrollLeft < 4, fin: el.scrollLeft > max - 4 });
  }, []);
  useEffect(() => { pintar(); addEventListener("resize", pintar); return () => removeEventListener("resize", pintar); }, [pintar]);
  const ir = (d: number) => r.current?.scrollBy({ left: d * r.current.clientWidth * 0.8, behavior: reducir() ? "auto" : "smooth" });
  return (
    <>
      <div className="rail-head"><h2>{titulo}</h2>
        <div className="rail-ctl">
          <button aria-label="Anterior" disabled={p.ini} onClick={() => ir(-1)}><Flechita d="M15 6l-6 6 6 6" /></button>
          <button aria-label="Siguiente" disabled={p.fin} onClick={() => ir(1)}><Flechita d="m9 6 6 6-6 6" /></button>
        </div>
      </div>
      <div className="rail" ref={r} tabIndex={0} aria-label={titulo} onScroll={pintar}
        onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); ir(1); } if (e.key === "ArrowLeft") { e.preventDefault(); ir(-1); } }}>
        {children}
      </div>
      <div className="progress" aria-hidden="true"><i style={{ width: `${p.w}%`, marginLeft: `${p.m}%` }} /></div>
    </>
  );
}

/* ---------- Banner de destacados con pausa ---------- */
export function Banner({ children }: { children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  const n = Children.count(children);
  const [act, setAct] = useState(0), [juega, setJuega] = useState(false);
  useEffect(() => { setJuega(!reducir()); }, []);
  const actual = () => (el.current ? Math.round(el.current.scrollLeft / el.current.clientWidth) : 0);
  const ir = useCallback((i: number) => el.current?.scrollTo({ left: (((i % n) + n) % n) * el.current.clientWidth, behavior: "smooth" }), [n]);
  useEffect(() => { if (!juega) return; const t = setInterval(() => ir(actual() + 1), 6500); return () => clearInterval(t); }, [juega, ir]);
  return (
    <section className="banner" id="s-ban" aria-roledescription="carrusel" aria-label="Destacados">
      <div className="slides" ref={el} tabIndex={0} onScroll={() => setAct(actual())}
        onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); ir(actual() + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); ir(actual() - 1); } }}>
        {children}
      </div>
      <div className="banner-ctl">
        <button aria-label={juega ? "Pausar carrusel" : "Reproducir carrusel"} onClick={() => setJuega(!juega)}>
          {juega ? <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
            : <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5l11 7-11 7Z" fill="currentColor" /></svg>}
        </button>
      </div>
      <div className="dots">{Array.from({ length: n }, (_, i) => <button key={i} className={i === act ? "on" : ""} aria-label={`Ir al destacado ${i + 1}`} aria-current={i === act} onClick={() => ir(i)} />)}</div>
    </section>
  );
}

/* ---------- Botón "Agregar a cotización" con confirmación ---------- */
export function BotonAgregar({ item, cantidad = 1, texto = "Agregar a cotización", clase = "btn ghost sm", estilo }:
  { item: Omit<ItemCot, "cantidad">; cantidad?: number; texto?: string; clase?: string; estilo?: React.CSSProperties }) {
  const [ok, setOk] = useState(false);
  useEffect(() => { if (!ok) return; const t = setTimeout(() => setOk(false), 1800); return () => clearTimeout(t); }, [ok]);
  return (
    <button type="button" className={`${clase} ${ok ? "added" : ""}`} style={estilo} onClick={() => { carrito.agregar(item, cantidad); setOk(true); }}>
      {ok ? <><svg className="chk" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>Agregado</> : texto}
    </button>
  );
}

/** Selector − / + de cantidad. */
export function Cantidad({ valor, cambiar, etiqueta }: { valor: number; cambiar: (n: number) => void; etiqueta: string }) {
  return (
    <div className="qty">
      <button type="button" aria-label="Menos" onClick={() => cambiar(Math.max(1, valor - 1))}>−</button>
      <input type="number" min={1} value={valor} aria-label={etiqueta} onChange={(e) => cambiar(Math.max(1, parseInt(e.target.value) || 1))} />
      <button type="button" aria-label="Más" onClick={() => cambiar(valor + 1)}>+</button>
    </div>
  );
}

/* ---------- Píldora deslizante del selector segmentado ---------- */
export function Segmentado({ opciones, valor, cambiar, etiqueta }: { opciones: [string, string][]; valor: string; cambiar: (v: string) => void; etiqueta: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, w: 0 });
  useLayoutEffect(() => {
    const b = caja.current?.querySelector<HTMLButtonElement>(`[data-v="${CSS.escape(valor)}"]`);
    if (b) { setPos({ x: b.offsetLeft, w: b.offsetWidth }); b.scrollIntoView({ block: "nearest", inline: "nearest" }); }
  }, [valor, opciones]);
  return (
    <div className="seg" ref={caja} role="group" aria-label={etiqueta}>
      <span className="pill" aria-hidden="true" style={{ transform: `translateX(${pos.x}px)`, width: pos.w }} />
      {opciones.map(([v, t]) => <button key={v} type="button" data-v={v} aria-pressed={v === valor} onClick={() => cambiar(v)}>{t}</button>)}
    </div>
  );
}

/* ---------- Ocultar el botón flotante donde estorba ---------- */
export function BotonFlotante() {
  const ruta = usePathname();
  if (["/cotizacion", "/contacto", "/bolsa", "/pago", "/productos"].some((r) => ruta.startsWith(r))) return null;
  return (
    <Link className="float-cta" href="/servicios">Cotizar un servicio
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </Link>
  );
}

