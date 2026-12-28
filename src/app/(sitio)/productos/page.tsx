import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Catalogo } from "@/components/sitio/Catalogo";
import { CtaBand, Flecha, Hero, Intro, Rail, img } from "@/components/sitio/Piezas";
import { categorias, productos, servicios, sitio } from "@/lib/datos";
import { urlCategoria } from "@/lib/urls";

const Flechita = () => <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export const metadata: Metadata = { title: "Repuestos, equipos y maquinaria", description: "Rodamientos, bandas, retenedores, filtros, repuestos específicos y maquinaria industrial de varias marcas. Cotice en línea con envío a todo el Ecuador.", alternates: { canonical: "/productos" } };

export default async function Productos({ searchParams }: PageProps<"/productos">) {
  const sp = await searchParams;
  const [s, cs, ps, sv] = await Promise.all([sitio(), categorias(), productos(), servicios()]);
  if (typeof sp.cat === "string" && cs.some((c) => c.id === sp.cat)) redirect(urlCategoria(sp.cat));
  const cat = "todas";
  return (
    <>
      <Hero ruta={[["/", "Inicio"], ["/productos", "Productos"]]} titulo="Repuestos, equipos y maquinaria" foto={img("banner-repuestos")} />
      <Intro lead="Suministramos rodamientos, bandas, retenedores, filtros, repuestos específicos y maquinaria de diferentes marcas, originales o de calidad equivalente certificada. Agregue lo que necesita a su cotización y le respondemos con precio, marca y plazo de entrega." titulo="¿No encuentra su repuesto?">
        <p style={{ marginBottom: 18 }}>Envíenos la referencia, una foto o la pieza de muestra.</p>
        <Flecha href="/cotizacion">Pídalo como repuesto especial</Flecha>
      </Intro>
      <section style={{ paddingTop: "clamp(16px,3vw,32px)" }}><div className="wrap">
        <h2>Elija una categoría</h2>
        <ul className="cat-tiles">
          {cs.map((c) => {
            const n = ps.filter((p) => p.categoria_id === c.id).length;
            return (
              <li key={c.id}><Link href={urlCategoria(c.id)}>
                <span className="cat-tiles__foto">{c.imagen_url && <Image src={c.imagen_url} alt="" fill sizes="(max-width: 700px) 100vw, 380px" style={{ objectFit: "cover" }} />}</span>
                <span className="cat-tiles__txt"><strong>{c.nombre}</strong><span>{n} {n === 1 ? "producto" : "productos"} <Flechita /></span></span>
              </Link></li>
            );
          })}
        </ul>
      </div></section>
      <section style={{ paddingTop: 0 }} id="catalogo"><div className="wrap">
        <h2>Buscar en todo el catálogo</h2>
        <Catalogo categorias={cs} productos={ps} inicial={{ cat, q: typeof sp.q === "string" ? sp.q.slice(0, 80) : "" }} />
      </div></section>
      <Rail titulo="Servicios que acompañan sus repuestos" items={sv.map((x) => ({ foto: x.imagen_url, t: x.nombre, href: `/servicios/${x.id}` }))} />
      <CtaBand sitio={s} titulo="Compras para empresas y entidades públicas" texto="Emitimos proformas para procesos de ínfima cuantía y compras institucionales, con fichas técnicas y garantía." />
    </>
  );
}
