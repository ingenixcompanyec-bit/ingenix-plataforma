import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BarraSeccion, BotonAgregar } from "@/components/sitio/Interactivos";
import { CtaBand, Flecha, Hero, InformeEjemplo, Intro, Rail } from "@/components/sitio/Piezas";
import { servicio, servicios, sitio } from "@/lib/datos";

export async function generateStaticParams() { return (await servicios()).map((s) => ({ id: s.id })); }

export async function generateMetadata({ params }: PageProps<"/servicios/[id]">): Promise<Metadata> {
  const s = await servicio((await params).id);
  if (!s) return {};
  return { title: s.nombre, description: s.corto ?? undefined, alternates: { canonical: `/servicios/${s.id}` }, openGraph: { images: s.imagen_url ? [s.imagen_url] : undefined } };
}

export default async function Servicio({ params }: PageProps<"/servicios/[id]">) {
  const { id } = await params;
  const [s, x, todos] = await Promise.all([sitio(), servicio(id), servicios()]);
  if (!x) notFound();
  return (
    <>
      <Hero ruta={[["/", "Inicio"], ["/servicios", "Servicios"], [`/servicios/${x.id}`, x.nombre]]} titulo={x.titulo || x.nombre} foto={x.imagen_url || "/img/repuestos.webp"} />
      <Intro lead={x.intro ?? ""} titulo={x.nombre}>
        <p style={{ marginBottom: 18 }}>{x.corto}</p>
        <div style={{ display: "grid", gap: 16, justifyItems: "start" }}>
          <BotonAgregar clase="btn" item={{ clave: `s:${x.id}`, tipo: "servicio", ref: x.id, nombre: x.nombre, detalle: "Servicio", foto: x.imagen_url }} />
          <Flecha href="/contacto">Hable con un ingeniero</Flecha>
        </div>
      </Intro>
      <BarraSeccion secciones={[["s-apl", "Aplicaciones y entregables"], ["s-norm", "Normas"], ["s-ben", "Beneficios"], ["s-mas", "Otros servicios"]]} />
      <section id="s-apl"><div className="wrap lists">
        <div><h2>Dónde aplica</h2><ul>{x.aplica.map((a) => <li key={a}>{a}</li>)}</ul></div>
        <div><h2>Qué recibe</h2><ul>{x.entrega.map((a) => <li key={a}>{a}</li>)}</ul></div>
      </div></section>
      <section className="panel-band" id="s-norm"><div className="wrap split">
        <div className="txt"><h2>Respaldo normativo</h2><p className="lead">El servicio sigue un procedimiento documentado de INGENIX basado en estas normas, con registros de campo y un informe firmado por el ingeniero responsable.</p>
          <div className="chips">{x.normas.map((n) => <span key={n}>{n}</span>)}</div></div>
        <InformeEjemplo />
      </div></section>
      <section id="s-ben"><div className="wrap">
        <h2 style={{ marginBottom: 40 }}>Lo que gana su operación</h2>
        <div className="cards3">{x.beneficios.map((b) => <article className="feat" key={b.t} style={{ borderTop: "2px solid var(--strong)", paddingTop: 22 }}><h3>{b.t}</h3><p>{b.d}</p></article>)}</div>
      </div></section>
      <Rail titulo="Otros servicios" items={todos.filter((o) => o.id !== x.id).map((o) => ({ foto: o.imagen_url, t: o.nombre, href: `/servicios/${o.id}` }))} />
      <CtaBand sitio={s} titulo="Agende una visita" texto="Atendemos Tungurahua, Cotopaxi, Chimborazo y Pastaza. Cuéntenos qué equipos quiere revisar y le enviamos una propuesta." />
    </>
  );
}
