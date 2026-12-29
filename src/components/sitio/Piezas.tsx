import Image from "next/image";
import Link from "next/link";
import { Icono } from "./Iconos";
import type { ReactNode } from "react";
import type { Sitio } from "@/lib/datos";
import { enlaceWhatsapp } from "@/lib/formato";
import { Rail as RailCliente } from "./Interactivos";

/* Fotos de stock (Pexels, licencia libre) en /public/img. */
export const ALT: Record<string, string> = {
  termografia: "Cámara termográfica mostrando una imagen térmica", vibraciones: "Técnico revisando un equipo industrial",
  aislamiento: "Medición con multímetro en los cables de un motor", mecanico: "Técnico dando mantenimiento a un motor",
  gases: "Sala de máquinas con calderas y tuberías", planes: "Ingenieros revisando un plan en una tableta dentro de una planta", escaneo: "Medición dimensional de una pieza con calibrador digital",
  rodamientos: "Rodamientos de bolas", bandas: "Transmisión con banda dentada y poleas", retenedores: "Retenedores y sellos de caucho",
  filtros: "Filtro plisado", repuestos: "Engranes y repuestos mecánicos", equipos: "Motor eléctrico industrial", chimborazo: "Volcán Chimborazo",
  hero: "Ingeniero con tableta en una planta industrial", tablero: "Medición eléctrica en un tablero con multímetro",
  tecnico: "Técnico con tableta en una planta industrial", almacen: "Estanterías de repuestos organizadas", bombas: "Bombas centrífugas en una planta",
  control: "Ingeniero frente a un panel de control industrial", "banner-equipo": "Equipo de ingenieros trabajando en planta",
  "banner-repuestos": "Estanterías con bandas y repuestos", "banner-informe": "Electricista diagnosticando un tablero con multímetro",
};
export const img = (k: string) => `/img/${k}.webp`;
const altDe = (src: string) => ALT[src.replace(/^\/img\//, "").replace(/\.webp$/, "")] ?? "";

/** Foto que llena su contenedor `.art` (relación de aspecto definida en CSS). */
export function Foto({ src, alt, className = "", sizes = "(max-width: 700px) 100vw, 50vw", prioridad = false }:
  { src: string | null | undefined; alt?: string; className?: string; sizes?: string; prioridad?: boolean }) {
  const s = src || img("repuestos");
  return (
    <div className={`art ${className}`}>
      <Image src={s} alt={alt ?? altDe(s)} fill sizes={sizes} priority={prioridad} fetchPriority={prioridad ? "high" : undefined} style={{ objectFit: "cover" }} />
    </div>
  );
}

export const Flecha = ({ href, children }: { href: string; children: ReactNode }) =>
  <Link className="arrow" href={href}><span>{children}</span></Link>;

/** Título dividido en palabras para la animación de entrada. */
export const Palabras = ({ texto }: { texto: string }) =>
  <>{texto.split(" ").map((w, i) => <span key={i}><span className="w"><span style={{ "--i": i } as React.CSSProperties}>{w}</span></span>{" "}</span>)}</>;

export function Migas({ ruta }: { ruta: [string, string][] }) {
  return (
    <nav className="eyebrow" aria-label="Ruta">
      {ruta.map(([h, t], i) => i < ruta.length - 1
        ? <span key={h} style={{ display: "contents" }}><Link href={h}>{t}</Link><span aria-hidden="true">/</span></span>
        : <span key={h}>{t}</span>)}
    </nav>
  );
}

export function Hero({ ruta, titulo, foto }: { ruta: [string, string][]; titulo: string; foto?: string | null }) {
  if (!foto) {
    return <div className="hero-min"><div className="wrap"><Migas ruta={ruta} /><h1 className="wsplit"><Palabras texto={titulo} /></h1></div></div>;
  }
  return (
    <div className="hero-full">
      <Foto src={foto} className="hero-bg" sizes="100vw" prioridad />
      <div className="hero-shade" />
      <div className="wrap hero-txt"><Migas ruta={ruta} /><h1 className="wsplit"><Palabras texto={titulo} /></h1></div>
    </div>
  );
}

/** Párrafo de entrada sin cajas, para páginas minimalistas. */
export const Lead = ({ texto, children }: { texto: string; children?: ReactNode }) =>
  <div className="wrap lead-min"><p className="lead">{texto}</p>{children}</div>;

export function Intro({ lead, titulo, children }: { lead: string; titulo: string; children: ReactNode }) {
  return (
    <div className="wrap intro">
      <p className="lead">{lead}</p>
      <aside className="advice"><h2 className="h3">{titulo}</h2>{children}</aside>
    </div>
  );
}

export function Tarjeta({ foto, kicker, titulo, texto, href, enlace, extra, icono }:
  { foto: string | null; kicker?: string; titulo: string; texto: string | null; href: string; enlace: string; extra?: ReactNode; icono?: string }) {
  return (
    <article className="card">
      <Foto src={foto} sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw" />
      <div className="body">{icono && <span className="ico-b card-ico"><Icono n={icono} /></span>}{kicker && <div className="kicker">{kicker}</div>}<h3>{titulo}</h3><p>{texto}</p></div>
      <div className="foot-link"><Flecha href={href}>{enlace}</Flecha>{extra}</div>
    </article>
  );
}

export function Rail({ titulo, items, id = "s-mas" }: { titulo: string; items: { foto: string | null; t: string; href: string }[]; id?: string }) {
  return (
    <section className="panel-band" id={id}>
      <div className="wrap">
        <RailCliente titulo={titulo}>
          {items.map((i) => (
            <Link key={i.href} className="tile" href={i.href}><Foto src={i.foto} sizes="250px" /><span>{i.t}</span></Link>
          ))}
        </RailCliente>
      </div>
    </section>
  );
}

export function CtaBand({ titulo, texto, sitio }: { titulo: string; texto: string; sitio: Sitio }) {
  return (
    <section className="cta-band"><div className="wrap cta-in">
      <div style={{ maxWidth: 640, display: "grid", gap: 14 }}><h2>{titulo}</h2><p className="lead">{texto}</p></div>
      <div className="acts">
        <Link className="btn" href="/cotizacion">Armar cotización</Link>
        <a className="btn light" href={enlaceWhatsapp(sitio.whatsapp_numero, "Hola INGENIX, quisiera información sobre sus servicios y repuestos.")} target="_blank" rel="noopener">Escribir por WhatsApp</a>
      </div>
    </div></section>
  );
}

export function Cobertura({ sitio }: { sitio: Sitio }) {
  return (
    <section className="cover" id="s-cob"><div className="wrap">
      <div className="cover-top"><h2>Cobertura en la Sierra Centro y la Amazonía</h2><p className="lead">Base en Ambato y respuesta el mismo día o al día siguiente en nuestra zona de cobertura.</p></div>
      <div className="prov">{sitio.cobertura.map((p) => <div key={p.n}><h3>{p.n}</h3><p>{p.d}</p></div>)}</div>
    </div></section>
  );
}

const FILAS = [
  ["r", "Prioridad alta", "Breaker principal TDP-01, fase B", "Conexión floja · ΔT 38 °C", "Inmediato"],
  ["a", "Prioridad media", "Motor bomba P-104, lado acople", "Desalineación · 7,1 mm/s, zona C", "7 días"],
  ["a", "Prioridad media", "Ventilador V-02, rodamiento LOA", "Falta de lubricación · +9 dB", "15 días"],
  ["v", "Sin acción", "Motor M-210, devanado", "IR 5,4 GΩ · PI 3,2", "Aceptable"],
];
export function InformeEjemplo() {
  return (
    <div className="report" style={{ width: "min(640px,100%)" }}>
      <div className="report-head"><span><b style={{ color: "var(--strong)" }}>Resumen de hallazgos priorizados</b></span><span>Planta de ejemplo · Línea 2</span></div>
      {FILAS.map(([c, p, a, b, d]) => (
        <div className="report-row" key={a}>
          <i className={`dot ${c}`} role="img" aria-label={p} />
          <div><b>{a}</b><span>{b}</span></div><em>{d}</em>
        </div>
      ))}
      <p className="note">Informe ilustrativo con datos de ejemplo.</p>
    </div>
  );
}
