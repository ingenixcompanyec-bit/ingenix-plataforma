import type { Metadata } from "next";
import { Catalogo } from "@/components/sitio/Catalogo";
import { CtaBand, Flecha, Hero, Intro, Rail, img } from "@/components/sitio/Piezas";
import { categorias, productos, servicios, sitio } from "@/lib/datos";

export const metadata: Metadata = { title: "Repuestos, equipos y maquinaria", description: "Rodamientos, bandas, retenedores, filtros, repuestos específicos y maquinaria industrial de varias marcas. Cotice en línea con envío a todo el Ecuador.", alternates: { canonical: "/productos" } };

export default async function Productos({ searchParams }: PageProps<"/productos">) {
  const sp = await searchParams;
  const [s, cs, ps, sv] = await Promise.all([sitio(), categorias(), productos(), servicios()]);
  const cat = typeof sp.cat === "string" && cs.some((c) => c.id === sp.cat) ? sp.cat : "todas";
  return (
    <>
      <Hero ruta={[["/", "Inicio"], ["/productos", "Productos"]]} titulo="Repuestos, equipos y maquinaria" foto={img("banner-repuestos")} />
      <Intro lead="Suministramos rodamientos, bandas, retenedores, filtros, repuestos específicos y maquinaria de diferentes marcas, originales o de calidad equivalente certificada. Agregue lo que necesita a su cotización y le respondemos con precio, marca y plazo de entrega." titulo="¿No encuentra su repuesto?">
        <p style={{ marginBottom: 18 }}>Envíenos la referencia, una foto o la pieza de muestra.</p>
        <Flecha href="/cotizacion">Pídalo como repuesto especial</Flecha>
      </Intro>
      <section style={{ paddingTop: "clamp(16px,3vw,32px)" }} id="catalogo"><div className="wrap">
        <h2>Catálogo</h2>
        <Catalogo categorias={cs} productos={ps} inicial={{ cat, q: typeof sp.q === "string" ? sp.q.slice(0, 80) : "" }} />
      </div></section>
      <Rail titulo="Servicios que acompañan sus repuestos" items={sv.map((x) => ({ foto: x.imagen_url, t: x.nombre, href: `/servicios/${x.id}` }))} />
      <CtaBand sitio={s} titulo="Compras para empresas y entidades públicas" texto="Emitimos proformas para procesos de ínfima cuantía y compras institucionales, con fichas técnicas y garantía." />
    </>
  );
}
