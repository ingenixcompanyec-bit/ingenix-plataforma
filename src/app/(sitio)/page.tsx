import Link from "next/link";
import { BarraSeccion, Banner } from "@/components/sitio/Interactivos";
import { Cobertura, Flecha, Foto, Hero, InformeEjemplo, Intro, Rail, Tarjeta, img } from "@/components/sitio/Piezas";
import { categorias, servicios, sitio } from "@/lib/datos";

const DESTACADOS = [
  { foto: "banner-repuestos", t: "Rodamientos, bandas, retenedores y filtros", d: "Repuestos de alta rotación y equipos de varias marcas, seleccionados por ingenieros.", h: "/productos", b: "Ver catálogo" },
  { foto: "banner-informe", t: "Su informe, en 48 horas hábiles", d: "Termografía con severidad por ΔT y recomendaciones listas para su orden de trabajo.", h: "/servicios/termografia", b: "Solicitar inspección" },
  { foto: "escaneo", t: "¿Su repuesto ya no se fabrica?", d: "Lo escaneamos en 3D y generamos el plano para fabricarlo localmente.", h: "/servicios/escaneo-3d", b: "Conozca el escaneo 3D" },
];

export default async function Inicio() {
  const [s, sv, cs] = await Promise.all([sitio(), servicios(), categorias()]);
  return (
    <>
      <Hero ruta={[["/", "Mantenimiento predictivo y repuestos"]]} titulo={s.hero_titulo || "Que ninguna máquina se detenga por sorpresa"} foto={s.hero_imagen_url || img("hero")} />
      <Intro lead={s.hero_texto || "Medimos la condición real de sus equipos con termografía, vibraciones, aislamiento, ultrasonido, análisis de gases de combustión y escaneo 3D, convertimos esos datos en decisiones de mantenimiento claras y le suministramos los repuestos y equipos correctos de varias marcas. Todo con un solo aliado, cerca de su planta."} titulo="¿Necesita asesoría técnica?">
        <Flecha href="/contacto">Hable con un ingeniero de INGENIX</Flecha>
      </Intro>
      <BarraSeccion secciones={[["s-sol", "Soluciones"], ["s-serv", "Servicios y productos"], ["s-ban", "Destacados"], ["s-trab", "Cómo trabajamos"], ["s-mas", "Explore más"], ["s-por", "Por qué INGENIX"], ["s-env", "Envíos"], ["s-cob", "Cobertura"]]} />
      <section id="s-sol"><div className="wrap split">
        <div className="txt"><h2>Diagnóstico y repuestos, con un solo aliado</h2>
          <p className="lead">Recomendamos el equipo o repuesto a partir de la medición, no por catálogo. Primero encontramos la causa del problema; después le entregamos la pieza correcta, de la marca que mejor se ajusta a su necesidad y presupuesto.</p>
          <Flecha href="/servicios">Conozca nuestros servicios</Flecha></div>
        <Foto src={img("mecanico")} />
      </div></section>
      <section id="s-serv" style={{ paddingTop: 0 }}><div className="wrap cards3">
        <Tarjeta foto={img("vibraciones")} kicker="Monitoreo de condición" titulo="Detecte la falla antes de que detenga su línea" texto="Termografía, vibraciones, aislamiento y ultrasonido en una sola visita, con un informe priorizado en 48 horas hábiles." href="/servicios" enlace="Explore el monitoreo de condición" />
        <Tarjeta foto={img("rodamientos")} kicker="Repuestos y equipos" titulo="El repuesto correcto, elegido a partir de la medición" texto="Rodamientos, bandas, retenedores, filtros, repuestos específicos y maquinaria de varias marcas, con garantía y trazabilidad." href="/productos" enlace="Explore el catálogo" />
        <Tarjeta foto={img("planes")} kicker="Ingeniería de mantenimiento" titulo="Un plan que su equipo pueda cumplir" texto="Planes preventivos y predictivos basados en la criticidad de sus activos y en sus modos de falla reales." href="/servicios/planes" enlace="Explore los planes de mantenimiento" />
      </div></section>
      <Banner>
        {DESTACADOS.map((d, i) => (
          <div className="slide" role="group" aria-label={`${i + 1} de ${DESTACADOS.length}`} key={d.t}>
            <Foto src={img(d.foto)} sizes="100vw" />
            <div className="box"><h2>{d.t}</h2><p>{d.d}</p><Link className="btn light" href={d.h}>{d.b}</Link></div>
          </div>
        ))}
      </Banner>
      <section id="s-trab"><div className="wrap stories">
        <h2>Cómo trabajamos</h2>
        <article className="story">
          <div className="art" style={{ background: "var(--blue)", display: "grid", placeItems: "center", padding: "clamp(16px,4vw,48px)", aspectRatio: "auto" }}><InformeEjemplo /></div>
          <div className="body"><h3>Un informe que se entiende y se usa para decidir</h3>
            <p>Cada hallazgo llega con su semáforo de prioridad, la causa probable y una recomendación concreta. Los informes críticos siempre pasan por la revisión de un segundo ingeniero.</p>
            <Flecha href="/servicios">Vea qué incluye cada servicio</Flecha></div>
        </article>
        <div className="story-row">
          <article className="story"><Foto src={img("tecnico")} /><div className="body"><h3>Varias técnicas en una sola visita</h3><p>Llegamos a la hora acordada, con equipos calibrados, permiso de trabajo y análisis de trabajo seguro listos.</p><Flecha href="/servicios/ultrasonido">Ultrasonido y rodamientos</Flecha></div></article>
          <article className="story"><Foto src={img("almacen")} /><div className="body"><h3>Del hallazgo al repuesto en 24 a 48 horas</h3><p>Si la medición indica cambiar una pieza, la cotizamos y la suministramos. Mantenemos stock de repuestos de alta rotación.</p><Flecha href="/productos">Ver repuestos disponibles</Flecha></div></article>
        </div>
      </div></section>
      <Rail titulo="Explore más" items={[...sv.map((x) => ({ foto: x.imagen_url, t: x.nombre, href: `/servicios/${x.id}` })), ...cs.map((c) => ({ foto: c.imagen_url, t: c.nombre, href: `/productos/${c.id}` }))]} />
      <section id="s-por"><div className="wrap">
        <h2 style={{ maxWidth: 760, marginBottom: "clamp(36px,5vw,64px)" }}>Confiabilidad, control y respuesta local</h2>
        <div className="grid2">{s.ventajas.map((v) => <article className="feat" key={v.t}><Foto src={v.img} /><h3>{v.t}</h3><p>{v.d}</p></article>)}</div>
      </div></section>
      <section className="panel-band" id="s-env"><div className="wrap split">
        <div className="txt"><h2>Enviamos sus repuestos a todo el Ecuador</h2>
          <p className="lead">Despachamos desde Ambato con Servientrega. Un paquete de 2 kg llega a la Sierra en 24 horas desde $5,50 y a la Costa, el Austro y la Amazonía en 24 a 72 horas.</p>
          <Flecha href="/envios">Vea tiempos y costos por provincia</Flecha></div>
        <Foto src={img("almacen")} />
      </div></section>
      <Cobertura sitio={s} />
    </>
  );
}
