"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { Categoria, Producto } from "@/lib/datos";
import { dinero } from "@/lib/formato";
import { urlCategoria, urlProducto } from "@/lib/urls";
import { BotonAgregar, Cantidad, Segmentado } from "./Interactivos";
import { BotonComprar } from "./Tienda";

type Col = { sim: string; nombre: string; uni: string };
const num = (v: string) => Number(v.replace(/\./g, "").replace(",", "."));
/** Valor de un símbolo (d, D, B, C…) dentro de la ficha técnica del producto. */
const valor = (p: Producto, sim: string) => {
  for (const s of p.especificaciones ?? []) for (const f of s.f) if (f[0] === sim) return f[2];
  return "";
};
/** Columnas técnicas comunes a la categoría: los símbolos de las secciones de la ficha (máx. 6). */
function columnas(lista: Producto[]): Col[] {
  const out: Col[] = [];
  for (const p of lista) for (const s of p.especificaciones ?? []) if (!/variante|nota/i.test(s.s)) for (const [sim, nombre, , uni] of s.f) {
    if (sim && !sim.includes("/") && !out.some((c) => c.sim === sim) && out.length < 6) out.push({ sim, nombre, uni });
  }
  return out;
}

/**
 * Catálogo. En /productos muestra todas las categorías con un selector que lleva a cada sección;
 * dentro de una categoría (`fija`) ofrece la vista de tabla técnica (como los fabricantes) y filtros por medidas.
 */
export function Catalogo({ categorias, productos, inicial, fija = false }: { categorias: Categoria[]; productos: Producto[]; inicial: { cat: string; q: string }; fija?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState(inicial.q), [apl, setApl] = useState("todas");
  const catDe = useMemo(() => Object.fromEntries(categorias.map((c) => [c.id, c])), [categorias]);
  const base = useMemo(() => (inicial.cat === "todas" ? productos : productos.filter((p) => p.categoria_id === inicial.cat)), [productos, inicial.cat]);
  const cols = useMemo(() => (fija ? columnas(base) : []), [base, fija]);
  const dims = cols.filter((c) => c.uni === "mm").slice(0, 3);
  const [filtroDim, setFiltroDim] = useState<Record<string, string>>({});
  const [vista, setVista] = useState<"tabla" | "tarjetas">(cols.length ? "tabla" : "tarjetas");
  const aplicaciones = useMemo(() => [...new Set(base.map((p) => p.aplicacion).filter(Boolean) as string[])].sort(), [base]);
  const lista = useMemo(() => {
    const t = q.trim().toLowerCase();
    return base.filter((p) => (apl === "todas" || p.aplicacion === apl)
      && dims.every((c) => !filtroDim[c.sim] || valor(p, c.sim) === filtroDim[c.sim])
      && (!t || `${p.nombre} ${p.referencia} ${p.especificacion} ${p.aplicacion} ${p.marca ?? ""} ${(p.equivalencias ?? []).join(" ")} ${(p.aplicaciones ?? []).join(" ")} ${catDe[p.categoria_id]?.nombre}`.toLowerCase().includes(t)));
  }, [base, apl, q, catDe, dims, filtroDim]);
  const conPrecio = base.some((p) => p.mostrar_precio && p.precio != null);
  const opcionesDim = (sim: string) => [...new Set(base.map((p) => valor(p, sim)).filter(Boolean))].sort((a, b) => num(a) - num(b));
  const limpiar = () => { setQ(""); setApl("todas"); setFiltroDim({}); };

  return (
    <>
      {!fija && <Segmentado etiqueta="Categorías" valor="todas" cambiar={(v) => v !== "todas" && router.push(urlCategoria(v))} opciones={[["todas", "Todas"], ...categorias.map((c) => [c.id, c.nombre] as [string, string])]} />}
      <div className="shop">
        <aside className="filters" aria-label="Filtros">
          <div className="field"><label htmlFor="fq">Buscar</label><input id="fq" type="search" placeholder={fija ? "Referencia, marca o equivalencia" : "6205, banda B, filtro…"} value={q} onChange={(e) => setQ(e.target.value)} /></div>
          {dims.length > 0 && (
            <fieldset className="dimfil"><legend>Buscar por medidas</legend>
              {dims.map((c) => (
                <label key={c.sim} className="dimfil__campo"><span><b>{c.sim}</b> {c.nombre.toLowerCase()} ({c.uni})</span>
                  <select value={filtroDim[c.sim] ?? ""} onChange={(e) => setFiltroDim((f) => ({ ...f, [c.sim]: e.target.value }))}>
                    <option value="">Todos</option>{opcionesDim(c.sim).map((v) => <option key={v} value={v}>{v}</option>)}
                  </select>
                </label>
              ))}
            </fieldset>
          )}
          {aplicaciones.length > 1 && (
            <fieldset style={{ border: 0, padding: 0, margin: 0 }}><legend className="h4" style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>Aplicación</legend>
              {[["todas", "Todas"], ...aplicaciones.map((a) => [a, a])].map(([v, t]) => (
                <label key={v}><input type="radio" name="fapl" value={v} checked={apl === v} onChange={() => setApl(v)} />{t}</label>
              ))}
            </fieldset>
          )}
        </aside>
        <div>
          <div className="results-head">
            <p aria-live="polite">{lista.length} {lista.length === 1 ? "producto" : "productos"}</p>
            {cols.length > 0 ? (
              <div className="vista" role="group" aria-label="Vista">
                <button type="button" aria-pressed={vista === "tabla"} onClick={() => setVista("tabla")}>Tabla técnica</button>
                <button type="button" aria-pressed={vista === "tarjetas"} onClick={() => setVista("tarjetas")}>Tarjetas</button>
              </div>
            ) : <p className="note">La marca, el precio y el plazo se confirman en la cotización.</p>}
          </div>
          {!lista.length ? (
            <div className="empty">
              <p style={{ marginBottom: 16 }}>No encontramos productos con esos filtros.</p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <Link className="btn" href="/cotizacion">Pedirlo como repuesto especial</Link>
                <button className="btn ghost" onClick={limpiar}>Quitar filtros</button>
              </div>
            </div>
          ) : vista === "tabla" && cols.length ? (
            <div className="tabla-tec" role="region" aria-label="Tabla técnica" tabIndex={0}>
              <table>
                <thead><tr><th scope="col">Designación</th><th scope="col">Marca</th>{cols.map((c) => <th scope="col" key={c.sim} title={c.nombre}>{c.sim}{c.uni && <small> {c.uni}</small>}</th>)}{conPrecio && <th scope="col">Precio <small>+ IVA</small></th>}<th scope="col"><span className="sr">Agregar</span></th></tr></thead>
                <tbody>
                  {lista.map((p) => (
                    <tr key={p.id}>
                      <th scope="row"><Link href={urlProducto(p)}>{p.referencia ?? p.nombre}</Link></th>
                      <td className="td-marca">{p.marca ?? "Multimarca"}</td>
                      {cols.map((c) => <td key={c.sim}>{valor(p, c.sim) || "—"}</td>)}
                      {conPrecio && <td>{p.mostrar_precio && p.precio != null ? dinero(p.precio) : "Consultar"}</td>}
                      <td>{p.mostrar_precio && p.precio != null
                        ? <BotonComprar clase="btn sm" texto="Comprar" item={itemBolsa(p, p.imagen_url || catDe[p.categoria_id]?.imagen_url || null)} />
                        : <BotonAgregar clase="btn sm ghost" texto="Cotizar" cantidad={1} item={item(p, catDe[p.categoria_id]?.nombre ?? "", p.imagen_url || catDe[p.categoria_id]?.imagen_url || null)} />}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="note">Pase el cursor sobre cada símbolo para ver su significado. Haga clic en la designación para ver la ficha completa.</p>
            </div>
          ) : (
            <div className="products">
              {lista.map((p) => <Tarjeta key={p.id} p={p} foto={p.imagen_url || catDe[p.categoria_id]?.imagen_url || null} cat={catDe[p.categoria_id]?.nombre ?? ""} />)}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

const item = (p: Producto, cat: string, foto: string | null) => ({
  clave: `p:${p.id}`, tipo: "producto" as const, ref: p.id, nombre: [p.nombre, p.referencia].filter(Boolean).join(" "),
  detalle: `${cat}${p.especificacion ? " · " + p.especificacion : ""}`, foto,
});

const itemBolsa = (p: Producto, foto: string | null) => ({
  clave: p.id, ref: p.referencia ?? p.nombre, nombre: p.nombre, foto, url: urlProducto(p), precio: Number(p.precio), peso: Number(p.peso_kg ?? 0),
});

function Tarjeta({ p, foto, cat }: { p: Producto; foto: string | null; cat: string }) {
  const [n, setN] = useState(1);
  const url = urlProducto(p);
  return (
    <article className="prod">
      <Link href={url} className="art" tabIndex={-1} aria-hidden="true">{foto && <Image src={foto} alt="" fill sizes="(max-width: 600px) 100vw, 260px" style={{ objectFit: "cover" }} />}</Link>
      <div className="body">
        <div className="ref">{p.referencia && <span>{p.referencia}</span>}<span className="prod-marca">{p.marca ?? "Multimarca"}</span></div>
        <h3><Link href={url} className="prod-link">{p.nombre}</Link></h3>
        <p>{[p.especificacion, p.aplicacion].filter(Boolean).join(" · ")}</p>
        <Link href={url} className="ficha-link">{p.especificaciones?.length ? "Ver ficha técnica" : "Ver detalle"}</Link>
        {p.mostrar_precio && p.precio != null && <p className="precio">{dinero(p.precio)} <small className="note">+ IVA</small></p>}
      </div>
      <div className="act">
        <Cantidad valor={n} cambiar={setN} etiqueta={`Cantidad de ${p.nombre}`} />
        {p.mostrar_precio && p.precio != null
          ? <BotonComprar clase="btn sm" texto="Agregar" cantidad={n} item={itemBolsa(p, foto)} />
          : <BotonAgregar clase="btn sm ghost" texto="Cotizar" cantidad={n} item={item(p, cat, foto)} />}
      </div>
    </article>
  );
}
