"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Aliado } from "@/lib/datos";

const ORDEN_GRUPOS = ["Rodamientos", "Retenedores y sellos", "Bandas y transmisión", "Filtros", "Lubricantes y químicos", "Frenos y autopartes", "Bombas", "Material eléctrico", "Herramientas e instrumentos"];

/** Muro de marcas con filtros por grupo y buscador. Cada logo lleva a los productos de su categoría. */
export function MuroMarcas({ marcas }: { marcas: Aliado[] }) {
  const grupos = useMemo(() => {
    const g = Array.from(new Set(marcas.map((m) => m.grupo || "Otras")));
    return g.sort((a, b) => (ORDEN_GRUPOS.indexOf(a) + 1 || 99) - (ORDEN_GRUPOS.indexOf(b) + 1 || 99));
  }, [marcas]);
  const [g, setG] = useState<string>("Todas");
  const [q, setQ] = useState("");
  const t = q.trim().toLowerCase();
  const visibles = marcas.filter((m) => (g === "Todas" || (m.grupo || "Otras") === g) && (!t || `${m.nombre} ${m.grupo} ${m.descripcion}`.toLowerCase().includes(t)));
  const secciones = (g === "Todas" ? grupos : [g]).map((n) => ({ n, items: visibles.filter((m) => (m.grupo || "Otras") === n) })).filter((s) => s.items.length);

  return (
    <div className="mm">
      <div className="mm-bar">
        <div className="mm-pills" role="tablist" aria-label="Filtrar marcas por tipo de producto">
          {["Todas", ...grupos].map((n) => (
            <button key={n} type="button" role="tab" aria-selected={g === n} className={g === n ? "on" : ""} onClick={() => setG(n)}>
              {n}<span>{n === "Todas" ? marcas.length : marcas.filter((m) => (m.grupo || "Otras") === n).length}</span>
            </button>
          ))}
        </div>
        <label className="mm-buscar"><span className="sr">Buscar marca</span>
          <input type="search" placeholder="Buscar marca" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>
      {secciones.length === 0 && <p className="mm-vacio">No encontramos esa marca. <Link href="/contacto">Consúltenos</Link>: trabajamos con más fabricantes bajo pedido.</p>}
      {secciones.map((s) => (
        <section key={s.n} className="mm-grupo" aria-labelledby={`mm-${s.n}`}>
          <h3 id={`mm-${s.n}`}>{s.n}<small>{s.items.length} {s.items.length === 1 ? "marca" : "marcas"}</small></h3>
          <ul className="mm-grid">
            {s.items.map((m) => {
              const cat = m.categorias?.[0];
              const interior = (
                <>
                  <span className="mm-logo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {m.logo_url ? <img src={m.logo_url} alt={m.nombre} loading="lazy" decoding="async" /> : <span className="marca-txt">{m.nombre}</span>}
                  </span>
                  <span className="mm-pie"><strong>{m.nombre}</strong>{m.descripcion && <small>{m.descripcion}</small>}</span>
                </>
              );
              return <li key={m.id}>{cat ? <Link href={`/productos/${cat}`} aria-label={`${m.nombre}: ver productos`}>{interior}</Link> : <div>{interior}</div>}</li>;
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
