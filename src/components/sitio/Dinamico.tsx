"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

const quieto = () => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Palabra que rota con un deslizamiento vertical. */
export function PalabraRotativa({ palabras, cada = 2200 }: { palabras: string[]; cada?: number }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (quieto()) return;
    const t = setInterval(() => setI((x) => (x + 1) % palabras.length), cada);
    return () => clearInterval(t);
  }, [palabras.length, cada]);
  return (
    <span className="rota" aria-live="off">
      <span className="sr">{palabras.join(", ")}</span>
      <span className="rota-in" aria-hidden="true" key={i}>{palabras[i]}</span>
    </span>
  );
}

/** Botón que se acerca al cursor (efecto magnético). */
export function Magnetico({ href, children, clase = "btn" }: { href: string; children: ReactNode; clase?: string }) {
  const r = useRef<HTMLAnchorElement>(null);
  const mover = (e: React.PointerEvent) => {
    if (quieto() || e.pointerType !== "mouse") return;
    const el = r.current!; const b = el.getBoundingClientRect();
    el.style.transform = `translate(${(e.clientX - b.left - b.width / 2) * 0.25}px, ${(e.clientY - b.top - b.height / 2) * 0.35}px)`;
  };
  return <Link ref={r} href={href} className={`${clase} magnet`} onPointerMove={mover} onPointerLeave={() => { if (r.current) r.current.style.transform = ""; }}>{children}</Link>;
}

/** Efectos globales: barra de progreso de lectura y luz que sigue al cursor en tarjetas (.spot). */
export function EfectosGlobales() {
  useEffect(() => {
    const barra = document.getElementById("progreso");
    const scroll = () => { if (barra) barra.style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))})`; };
    const luz = (e: PointerEvent) => {
      const hx = document.querySelector<HTMLElement>(".hx");
      if (hx && e.pointerType === "mouse" && !quieto()) { hx.style.setProperty("--px", String(e.clientX / innerWidth - 0.5)); hx.style.setProperty("--py", String(e.clientY / innerHeight - 0.5)); }
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(".spot"); if (!el) return;
      const b = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - b.left}px`); el.style.setProperty("--my", `${e.clientY - b.top}px`);
    };
    addEventListener("scroll", scroll, { passive: true }); addEventListener("pointermove", luz, { passive: true }); scroll();
    return () => { removeEventListener("scroll", scroll); removeEventListener("pointermove", luz); };
  }, []);
  return <div id="progreso" className="progreso" aria-hidden="true" />;
}
