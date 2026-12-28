"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Categoria, Producto } from "@/lib/datos";
import { dinero } from "@/lib/formato";
import { BotonAgregar, Cantidad, Segmentado } from "./Interactivos";

/** Catálogo con selector segmentado de categorías, búsqueda y filtro por aplicación. */
export function Catalogo({ categorias, productos, inicial }: { categorias: Categoria[]; productos: Producto[]; inicial: { cat: string; q: string } }) {
  const [cat, setCat] = useState(inicial.cat), [q, setQ] = useState(inicial.q), [apl, setApl] = useState("todas");
  const catDe = useMemo(() => Object.fromEntries(categorias.map((c) => [c.id, c])), [categorias]);
  const aplicaciones = useMemo(() => [...new Set(productos.map((p) => p.aplicacion).filter(Boolean) as string[])].sort(), [productos]);
  const lista = useMemo(() => {
    const t = q.trim().toLowerCase();
    return productos.filter((p) => (cat === "todas" || p.categoria_id === cat) && (apl === "todas" || p.aplicacion === apl)
      && (!t || `${p.nombre} ${p.referencia} ${p.especificacion} ${p.aplicacion} ${p.marca ?? ""} ${(p.equivalencias ?? []).join(" ")} ${(p.aplicaciones ?? []).join(" ")} ${catDe[p.categoria_id]?.nombre}`.toLowerCase().includes(t)));
  }, [productos, cat, apl, q, catDe]);
  const cambiarCat = (v: string) => { setCat(v); history.replaceState(null, "", v === "todas" ? "/productos" : `/productos?cat=${v}`); };
  return (
    <>
      <Segmentado etiqueta="Categorías" valor={cat} cambiar={cambiarCat} opciones={[["todas", "Todas"], ...categorias.map((c) => [c.id, c.nombre] as [string, string])]} />
      <div className="shop">
        <aside className="filters" aria-label="Filtros">
          <div className="field"><label htmlFor="fq">Buscar</label><input id="fq" type="search" placeholder="6205, banda B, filtro…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}><legend className="h4" style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>Aplicación</legend>
            {[["todas", "Todas"], ...aplicaciones.map((a) => [a, a])].map(([v, t]) => (
              <label key={v}><input type="radio" name="fapl" value={v} checked={apl === v} onChange={() => setApl(v)} />{t}</label>
            ))}
          </fieldset>
        </aside>
        <div>
          <div className="results-head"><p aria-live="polite">{lista.length} {lista.length === 1 ? "producto" : "productos"}</p><p className="note">La marca, el precio y el plazo se confirman en la cotización.</p></div>
          <div className="products">
            {lista.length ? lista.map((p) => <Tarjeta key={p.id} p={p} foto={p.imagen_url || catDe[p.categoria_id]?.imagen_url || null} cat={catDe[p.categoria_id]?.nombre ?? ""} />) : (
              <div className="empty" style={{ gridColumn: "1/-1" }}>
                <p style={{ marginBottom: 16 }}>No encontramos productos con esos filtros.</p>
                <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                  <Link className="btn" href="/cotizacion">Pedirlo como repuesto especial</Link>
                  <button className="btn ghost" onClick={() => { setQ(""); setApl("todas"); cambiarCat("todas"); }}>Ver todo el catálogo</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function Tarjeta({ p, foto, cat }: { p: Producto; foto: string | null; cat: string }) {
  const [n, setN] = useState(1);
  const nombre = [p.nombre, p.referencia].filter(Boolean).join(" ");
  return (
    <article className="prod">
      <div className="art">{foto && <Image src={foto} alt="" fill sizes="(max-width: 600px) 100vw, 260px" style={{ objectFit: "cover" }} />}</div>
      <div className="body">
        {p.referencia && <div className="ref">{p.referencia}</div>}
        <h3><Link href={`/productos/${p.id}`} className="prod-link">{p.nombre}</Link></h3>
        <p>{[p.marca, p.especificacion, p.aplicacion].filter(Boolean).join(" · ")}</p>
        {p.especificaciones?.length ? <Link href={`/productos/${p.id}`} className="ficha-link">Ver ficha técnica</Link> : null}
        {p.mostrar_precio && p.precio != null && <p className="precio">{dinero(p.precio)} <small className="note">+ IVA</small></p>}
      </div>
      <div className="act">
        <Cantidad valor={n} cambiar={setN} etiqueta={`Cantidad de ${p.nombre}`} />
        <BotonAgregar clase="btn sm" texto="Cotizar" cantidad={n} item={{ clave: `p:${p.id}`, tipo: "producto", ref: p.id, nombre, detalle: `${cat}${p.especificacion ? " · " + p.especificacion : ""}`, foto }} />
      </div>
    </article>
  );
}
