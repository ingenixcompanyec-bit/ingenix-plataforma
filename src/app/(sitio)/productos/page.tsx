import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Catalogo } from "@/components/sitio/Catalogo";
import { TilesCategorias } from "@/components/sitio/TilesCategorias";
import { Flecha, Hero, Lead } from "@/components/sitio/Piezas";
import { ICONO_LINEA, Icono } from "@/components/sitio/Iconos";
import { categorias, lineas, productos } from "@/lib/datos";
import { urlCategoria, urlLinea } from "@/lib/urls";

const Flechita = () => <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export const metadata: Metadata = { title: "Repuestos, equipos y maquinaria", description: "Productos industriales, automotrices, eléctricos, de filtración y lubricación de varias marcas. Compre o cotice en línea con envío a todo el Ecuador.", alternates: { canonical: "/productos" } };

export default async function Productos({ searchParams }: PageProps<"/productos">) {
  const sp = await searchParams;
  const [cs, ps, ls] = await Promise.all([categorias(), productos(), lineas()]);
  const grupos = [...ls.map((l) => ({ l, cats: cs.filter((c) => c.linea_id === l.id) })),
    { l: { id: "otras", nombre: "Otras categorías", descripcion: null, imagen_url: null, orden: 99 }, cats: cs.filter((c) => !c.linea_id || !ls.some((l) => l.id === c.linea_id)) }]
    .filter((g) => g.cats.length);
  if (typeof sp.cat === "string" && cs.some((c) => c.id === sp.cat)) redirect(urlCategoria(sp.cat));
  const cat = "todas";
  return (
    <>
      <Hero ruta={[["/", "Inicio"], ["/productos", "Productos"]]} titulo="Repuestos, equipos y maquinaria" />
      <Lead texto="Cinco líneas, varias marcas. Compre en línea o pida su cotización con precio y plazo.">
        <Flecha href="/cotizacion">¿No lo encuentra? Pídalo bajo pedido</Flecha>
      </Lead>
      <section style={{ paddingTop: "clamp(16px,3vw,32px)" }}><div className="wrap">
        <ul className="lin-tiles">
          {ls.map((l) => {
            const n = ps.filter((p) => cs.some((c) => c.id === p.categoria_id && c.linea_id === l.id)).length;
            return (
              <li key={l.id}><Link href={urlLinea(l.id)} className="spot">
                <span className="ico-b"><Icono n={ICONO_LINEA[l.id] ?? "package"} /></span>
                <strong>{l.nombre}</strong>
                <span>{n ? `${n} ${n === 1 ? "producto" : "productos"}` : "Bajo pedido"} <Flechita /></span>
              </Link></li>
            );
          })}
        </ul>
      </div></section>
      {grupos.map((g) => (
        <section key={g.l.id} id={g.l.id} className="lin-sec"><div className="wrap">
          <div className="lin-head">
            <h2 className="h-ico"><span className="ico-b"><Icono n={ICONO_LINEA[g.l.id] ?? "package"} /></span>{g.l.nombre}</h2>
            {g.l.id !== "otras" && <Flecha href={urlLinea(g.l.id)}>Ver la línea</Flecha>}
          </div>
          <TilesCategorias cats={g.cats} ps={ps} />
        </div></section>
      ))}
      <section style={{ paddingTop: 0 }} id="catalogo"><div className="wrap">
        <h2>Buscar en el catálogo</h2>
        <Catalogo categorias={cs} productos={ps} inicial={{ cat, q: typeof sp.q === "string" ? sp.q.slice(0, 80) : "" }} />
      </div></section>
    </>
  );
}

