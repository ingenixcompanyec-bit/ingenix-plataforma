import { Cobertura, Flecha, Hero, InformeEjemplo, Intro, Tarjeta, img } from "@/components/sitio/Piezas";
import { aliados, sitio } from "@/lib/datos";

export default async function Inicio() {
  const [s, { marcas }] = await Promise.all([sitio(), aliados()]);
  const logos = marcas.filter((m) => m.logo_url);
  return (
    <>
      <Hero ruta={[["/", "Mantenimiento predictivo y repuestos"]]} titulo={s.hero_titulo || "Que ninguna máquina se detenga por sorpresa"} foto={s.hero_imagen_url || img("hero")} />
      <Intro lead={s.hero_texto || "Medimos la condición real de sus equipos con termografía, vibraciones, aislamiento, ultrasonido, análisis de gases de combustión y escaneo 3D, convertimos esos datos en decisiones de mantenimiento claras y le suministramos los repuestos y equipos correctos de varias marcas. Todo con un solo aliado, cerca de su planta."} titulo="¿Necesita asesoría técnica?">
        <Flecha href="/contacto">Hable con un ingeniero de INGENIX</Flecha>
      </Intro>
      <section id="s-serv" style={{ paddingTop: 0 }}><div className="wrap cards3">
        <Tarjeta foto={img("vibraciones")} kicker="Monitoreo de condición" titulo="Detecte la falla antes de que detenga su línea" texto="Termografía, vibraciones, aislamiento y ultrasonido en una sola visita, con un informe priorizado en 48 horas hábiles." href="/servicios" enlace="Explore el monitoreo de condición" />
        <Tarjeta foto={img("rodamientos")} kicker="Repuestos y equipos" titulo="El repuesto correcto, elegido a partir de la medición" texto="Rodamientos, bandas, retenedores, filtros, repuestos específicos y maquinaria de varias marcas, con garantía y trazabilidad." href="/productos" enlace="Explore el catálogo" />
        <Tarjeta foto={img("planes")} kicker="Ingeniería de mantenimiento" titulo="Un plan que su equipo pueda cumplir" texto="Planes preventivos y predictivos basados en la criticidad de sus activos y en sus modos de falla reales." href="/servicios/planes" enlace="Explore los planes de mantenimiento" />
      </div></section>
      {logos.length > 0 && (
        <section id="s-marcas" style={{ paddingTop: 0 }}><div className="wrap">
          <div className="lin-head"><h2>Marcas que comercializamos</h2><Flecha href="/marcas-y-clientes">Ver todas</Flecha></div>
          <div className="marquee" aria-label="Marcas que comercializamos"><ul>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {[...logos, ...logos].map((m, i) => <li key={i} aria-hidden={i >= logos.length || undefined}><img src={m.logo_url!} alt={i < logos.length ? m.nombre : ""} loading="lazy" /></li>)}
          </ul></div>
        </div></section>
      )}
      <section id="s-trab"><div className="wrap stories">
        <h2>Cómo trabajamos</h2>
        <article className="story">
          <div className="art" style={{ background: "var(--blue)", display: "grid", placeItems: "center", padding: "clamp(16px,4vw,48px)", aspectRatio: "auto" }}><InformeEjemplo /></div>
          <div className="body"><h3>Un informe que se entiende y se usa para decidir</h3>
            <p>Cada hallazgo llega con su semáforo de prioridad, la causa probable y una recomendación concreta. Los informes críticos siempre pasan por la revisión de un segundo ingeniero.</p>
            <Flecha href="/servicios">Vea qué incluye cada servicio</Flecha></div>
        </article>
      </div></section>
      <section id="s-por"><div className="wrap">
        <h2 style={{ maxWidth: 760, marginBottom: "clamp(36px,5vw,64px)" }}>Confiabilidad, control y respuesta local</h2>
        <div className="grid2">{s.ventajas.map((v) => <article className="feat" key={v.t}><h3>{v.t}</h3><p>{v.d}</p></article>)}</div>
      </div></section>
      <section className="panel-band" id="s-env"><div className="wrap split">
        <div className="txt"><h2>Enviamos sus repuestos a todo el Ecuador</h2>
          <p className="lead">Despachamos desde Ambato con Servientrega. Un paquete de 2 kg llega a la Sierra en 24 horas desde $5,50 y a la Costa, el Austro y la Amazonía en 24 a 72 horas.</p>
          <Flecha href="/envios">Tiempos, costos y devoluciones</Flecha></div>
      </div></section>
      <Cobertura sitio={s} />
    </>
  );
}
