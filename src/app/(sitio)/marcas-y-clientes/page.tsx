import type { Metadata } from "next";
import { Flecha, Hero, Intro, img } from "@/components/sitio/Piezas";
import { aliados, type Aliado } from "@/lib/datos";
import { MuroMarcas } from "@/components/sitio/MuroMarcas";

export const metadata: Metadata = {
  title: "Marcas y clientes",
  description: "Marcas de rodamientos, filtros, lubricantes, bandas, retenedores, frenos, bombas, material eléctrico y herramientas que INGENIX comercializa, y empresas del Ecuador que confían en nuestro mantenimiento predictivo.",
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
      <Hero ruta={[["/", "Inicio"], ["/marcas-y-clientes", "Marcas y clientes"]]} titulo="Las marcas que la industria ya conoce, con el criterio de un ingeniero" foto={img("almacen")} />
      <Intro lead="Comercializamos repuestos y equipos de fabricantes reconocidos y le ayudamos a elegir la referencia correcta a partir de la medición, no solo del catálogo. Toque una marca para ver los productos de esa línea." titulo="¿Busca una marca en particular?">
        <Flecha href="/contacto">Consúltenos su referencia</Flecha>
      </Intro>
      <section id="marcas"><div className="wrap">
        <small className="kicker">{marcas.length} marcas · 9 líneas de producto</small>
        <h2>Marcas que comercializamos</h2>
        <p className="lead">Rodamientos, filtros, lubricantes, transmisión, frenos, bombas, material eléctrico y herramientas. Si su marca no aparece, la conseguimos bajo pedido.</p>
        {marcas.length ? <MuroMarcas marcas={marcas} /> : <Muro items={marcas} vacios={12} etiqueta="Marcas que comercializamos" />}
        <p className="mm-legal">Los logotipos y marcas pertenecen a sus respectivos dueños y se muestran solo para identificar los productos que comercializamos. INGENIX no declara ser distribuidor oficial salvo que se indique.</p>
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
