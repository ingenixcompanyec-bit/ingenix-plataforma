import Link from "next/link";
import { Cobertura, Flecha, InformeEjemplo } from "@/components/sitio/Piezas";
import { Magnetico, PalabraRotativa } from "@/components/sitio/Dinamico";
import { Icono } from "@/components/sitio/Iconos";
import { aliados, sitio } from "@/lib/datos";

export default async function Inicio() {
  const [s, { marcas }] = await Promise.all([sitio(), aliados()]);
  const logos = marcas.filter((m) => m.logo_url);
  return (
    <>
      <section className="hx">
        <div className="wrap hx-in">
          <p className="hx-pill"><i aria-hidden="true" />Mantenimiento predictivo · Repuestos · Ambato</p>
          <h1 className="hx-t">Que ninguna máquina<br />se detenga por <PalabraRotativa palabras={["sorpresa", "calor", "vibración", "desgaste", "un rodamiento"]} /></h1>
          <p className="hx-lead">Medimos, diagnosticamos y le entregamos el repuesto correcto. Todo con un solo aliado, cerca de su planta.</p>
          <div className="hx-acts">
            <Magnetico href="/servicios">Cotizar un servicio</Magnetico>
            <Magnetico href="/productos" clase="btn ghost">Comprar repuestos</Magnetico>
          </div>
        </div>
        <div className="hx-chips" aria-hidden="true">
          <span style={{ "--x": "72%", "--y": "16%", "--d": "0s" } as React.CSSProperties}>ΔT 38 °C</span>
          <span style={{ "--x": "86%", "--y": "30%", "--d": "-2s" } as React.CSSProperties}>7,1 mm/s</span>
          <span style={{ "--x": "80%", "--y": "58%", "--d": "-4s" } as React.CSSProperties}>IR 5,4 GΩ</span>
          <span style={{ "--x": "90%", "--y": "76%", "--d": "-1s" } as React.CSSProperties}>O₂ 3,2 %</span>
          <span style={{ "--x": "70%", "--y": "84%", "--d": "-3s" } as React.CSSProperties}>+9 dB</span>
        </div>
      </section>
      <div className="cinta" aria-hidden="true"><div>
        {[0, 1].map((k) => <span key={k}>Termografía ✦ Vibraciones ✦ Ultrasonido ✦ Aislamiento ✦ Gases de combustión ✦ Escaneo 3D ✦ Planes de mantenimiento ✦ Rodamientos ✦ Filtros ✦ Bandas ✦ </span>)}
      </div></div>
      <section id="s-serv"><div className="wrap bento">
        <Link href="/servicios" className="bento-c spot b1"><span className="bento-ico"><Icono n="activity" tam={28} /></span><small>01 · Servicios</small><h2>Detecte la falla antes de que detenga su línea</h2><p>Termografía, vibraciones, ultrasonido, aislamiento y gases, con informe en 48 horas.</p><span className="bento-go">Cotizar servicios →</span></Link>
        <Link href="/productos" className="bento-c spot b2"><span className="bento-ico"><Icono n="package" tam={28} /></span><small>02 · Tienda</small><h2>Repuestos con precio y envío a todo el país</h2><p>Rodamientos, filtros, bandas, retenedores y más, de las marcas que conoce.</p><span className="bento-go">Ver productos →</span></Link>
        <Link href="/servicios/planes" className="bento-c spot b3"><span className="bento-ico"><Icono n="clipboard-list" tam={28} /></span><small>03 · Ingeniería</small><h2>Un plan que su equipo pueda cumplir</h2><span className="bento-go">Planes de mantenimiento →</span></Link>
        <Link href="/servicios/gases-calderas" className="bento-c spot b4"><span className="bento-ico"><Icono n="flame" tam={28} /></span><small>Nuevo</small><h2>Análisis de gases en calderas</h2><span className="bento-go">Conocer →</span></Link>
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
