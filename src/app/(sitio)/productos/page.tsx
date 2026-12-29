import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Catalogo } from "@/components/sitio/Catalogo";
import { TilesCategorias } from "@/components/sitio/TilesCategorias";
import { CtaBand, Flecha, Hero, Intro, Rail, img } from "@/components/sitio/Piezas";
import { categorias, lineas, productos, servicios, sitio } from "@/lib/datos";
import { urlCategoria, urlLinea } from "@/lib/urls";

const Flechita = () => <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export const metadata: Metadata = { title: "Repuestos, equipos y maquinaria", description: "Productos industriales, automotrices, eléctricos, de filtración y lubricación de varias marcas. Compre o cotice en línea con envío a todo el Ecuador.", alternates: { canonical: "/productos" } };

export default async function Productos({ searchParams }: PageProps<"/productos">) {
  const sp = await searchParams;
  const [s, cs, ps, sv, ls] = await Promise.all([sitio(), categorias(), productos(), servicios(), lineas()]);
  const grupos = [...ls.map((l) => ({ l, cats: cs.filter((c) => c.linea_id === l.id) })),
    { l: { id: "otras", nombre: "Otras categorías", descripcion: null, imagen_url: null, orden: 99 }, cats: cs.filter((c) => !c.linea_id || !ls.some((l) => l.id === c.linea_id)) }]
    .filter((g) => g.cats.length);
  if (typeof sp.cat === "string" && cs.some((c) => c.id === sp.cat)) redirect(urlCategoria(sp.cat));
  const cat = "todas";
  return (
    <>
      <Hero ruta={[["/", "Inicio"], ["/productos", "Productos"]]} titulo="Repuestos, equipos y maquinaria" foto={img("banner-repuestos")} />
      <Intro lead="Organizamos nuestro catálogo en cinco líneas: Industrial, Automotriz, Eléctrica, Filtración y Lubricación. Productos de diferentes marcas, originales o de calidad equivalente certificada; compre en línea o pida su cotización con precio, marca y plazo de entrega." titulo="¿No encuentra su repuesto?">
        <p style={{ marginBottom: 18 }}>Envíenos la referencia, una foto o la pieza de muestra.</p>
        <Flecha href="/cotizacion">Pídalo como repuesto especial</Flecha>
      </Intro>
      <section style={{ paddingTop: "clamp(16px,3vw,32px)" }}><div className="wrap">
        <h2>Nuestras líneas</h2>
        <ul className="lin-tiles">
          {ls.map((l) => {
            const n = ps.filter((p) => cs.some((c) => c.id === p.categoria_id && c.linea_id === l.id)).length;
            return (
              <li key={l.id}><Link href={urlLinea(l.id)}>
                <span className="lin-tiles__foto">{l.imagen_url && <Image src={l.imagen_url} alt="" fill sizes="(max-width: 700px) 50vw, 240px" style={{ objectFit: "cover" }} />}</span>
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
            <div><h2>{g.l.nombre}</h2>{g.l.descripcion && <p>{g.l.descripcion}</p>}</div>
            {g.l.id !== "otras" && <Flecha href={urlLinea(g.l.id)}>Ver toda la línea {g.l.nombre}</Flecha>}
          </div>
          <TilesCategorias cats={g.cats} ps={ps} />
        </div></section>
      ))}
      <section style={{ paddingTop: 0 }} id="catalogo"><div className="wrap">
        <h2>Buscar en todo el catálogo</h2>
        <Catalogo categorias={cs} productos={ps} inicial={{ cat, q: typeof sp.q === "string" ? sp.q.slice(0, 80) : "" }} />
      </div></section>
      <Rail titulo="Servicios que acompañan sus repuestos" items={sv.map((x) => ({ foto: x.imagen_url, t: x.nombre, href: `/servicios/${x.id}` }))} />
      <CtaBand sitio={s} titulo="Compras para empresas y entidades públicas" texto="Emitimos proformas para procesos de ínfima cuantía y compras institucionales, con fichas técnicas y garantía." />
    </>
  );
}

