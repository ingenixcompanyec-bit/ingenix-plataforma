import type { Metadata } from "next";
import { Cobertura, Flecha, Foto, Hero, Intro, img } from "@/components/sitio/Piezas";
import { sitio } from "@/lib/datos";

export const metadata: Metadata = { title: "Nosotros", description: "INGENIX: mantenimiento predictivo y suministro de repuestos industriales en la Sierra Centro y la Amazonía del Ecuador.", alternates: { canonical: "/nosotros" } };

export default async function Nosotros() {
  const s = await sitio();
  return (
    <>
      <Hero ruta={[["/", "Inicio"], ["/nosotros", "Nosotros"]]} titulo="Cuidamos los equipos para cuidar el trabajo" foto={img("planes")} />
      <Intro lead="Que ninguna planta, sistema de agua potable, hospital o negocio de nuestra región se detenga por una falla que se pudo anticipar o por un repuesto que no llegó a tiempo. Ese es el propósito de INGENIX." titulo="Trabaje con nosotros">
        <Flecha href="/contacto">Contáctenos</Flecha>
      </Intro>
      <section><div className="wrap mv">
        <div><small>Misión</small><h2>Equipos operando, decisiones claras</h2><p className="lead">{s.mision}</p></div>
        <div><small>Visión 2031</small><h2>Referentes en la Sierra Centro y la Amazonía</h2><p className="lead">{s.vision}</p></div>
      </div></section>
      <section className="panel-band"><div className="wrap"><h2>Nuestros valores</h2>
        <div className="values">{s.valores.map((v) => <div key={v.t}><h3>{v.t}</h3><p>{v.d}</p></div>)}</div>
      </div></section>
      <section><div className="wrap split rev">
        <div className="txt"><h2>Datos antes que opiniones</h2><p className="lead">Toda recomendación se sustenta en una medición. Los informes críticos pasan por la revisión de un segundo ingeniero y cada integrante tiene un plan anual de formación y certificación.</p><Flecha href="/servicios">Conozca nuestros servicios</Flecha></div>
        <Foto src={img("bombas")} />
      </div></section>
      <Cobertura sitio={s} />
    </>
  );
}
