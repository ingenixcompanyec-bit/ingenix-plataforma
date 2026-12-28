import type { Metadata } from "next";
import { Flecha, Hero, Intro, img } from "@/components/sitio/Piezas";
import { aliados, type Aliado } from "@/lib/datos";

export const metadata: Metadata = {
  title: "Marcas y clientes",
  description: "Marcas de equipos y repuestos industriales que INGENIX representa y empresas del Ecuador que confían en nuestro mantenimiento predictivo.",
  alternates: { canonical: "/marcas-y-clientes" },
};

/** Muro de logos. Mientras no haya logos cargados, muestra espacios reservados. */
function Muro({ items, vacios, etiqueta }: { items: Aliado[]; vacios: number; etiqueta: string }) {
  if (!items.length) {
    return (
      <ul className="logos" aria-label={etiqueta}>
        {Array.from({ length: vacios }, (_, i) => <li key={i} className="logo logo--vacio" aria-hidden="true"><span>Espacio para logo</span></li>)}
      </ul>
    );
  }
  return (
    <ul className="logos" aria-label={etiqueta}>
      {items.map((a) => {
        const interior = (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {a.logo_url ? <img src={a.logo_url} alt={a.nombre} loading="lazy" decoding="async" /> : <strong className="logo__nombre">{a.nombre}</strong>}
            {a.descripcion ? <small>{a.descripcion}</small> : null}
          </>
        );
        return (
          <li key={a.id} className="logo">
            {a.enlace ? <a href={a.enlace} target="_blank" rel="noopener noreferrer" aria-label={`${a.nombre} (abre en otra pestaña)`}>{interior}</a> : <div>{interior}</div>}
          </li>
        );
      })}
    </ul>
  );
}

export default async function MarcasYClientes() {
  const { marcas, clientes } = await aliados();
  return (
    <>
      <Hero ruta={[["/", "Inicio"], ["/marcas-y-clientes", "Marcas y clientes"]]} titulo="Marcas que respaldan nuestro trabajo, empresas que confían en él" foto={img("almacen")} />
      <Intro lead="Trabajamos con fabricantes reconocidos para que cada repuesto y equipo que entregamos tenga garantía, trazabilidad y soporte técnico. Y lo hacemos para empresas e instituciones que no pueden permitirse una parada." titulo="¿Busca una marca en particular?">
        <Flecha href="/contacto">Consúltenos su referencia</Flecha>
      </Intro>
      <section id="marcas"><div className="wrap">
        <small className="kicker">Respaldo de fábrica</small>
        <h2>Marcas que representamos</h2>
        <p className="lead">Equipos, repuestos y componentes originales, elegidos a partir de la medición y no solo por catálogo.</p>
        <Muro items={marcas} vacios={12} etiqueta="Marcas que representamos" />
      </div></section>
      <section id="clientes" className="panel-band"><div className="wrap">
        <small className="kicker">Nuestros clientes</small>
        <h2>Empresas que confían en nosotros</h2>
        <p className="lead">Industrias, comercios e instituciones que cuidan la continuidad de su operación con INGENIX.</p>
        <Muro items={clientes} vacios={12} etiqueta="Empresas que confían en nosotros" />
      </div></section>
      <section><div className="wrap intro">
        <p className="lead">¿Quiere que su empresa sea la próxima? Coordinemos una visita de diagnóstico sin compromiso.</p>
        <div><Flecha href="/contacto">Solicitar una visita</Flecha></div>
      </div></section>
    </>
  );
}
