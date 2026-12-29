import Link from "next/link";
import type { Sitio } from "@/lib/datos";
import { enlaceWhatsapp } from "@/lib/formato";
import type { GrupoMenu } from "./Cabecera";

const ICO: Record<string, React.ReactNode> = {
  facebook: <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v6h4v-6h3l1-4h-4V8Z" fill="currentColor" />,
  instagram: <><rect x="4" y="4" width="16" height="16" rx="5" stroke="currentColor" strokeWidth="1.8" fill="none" /><circle cx="12" cy="12" r="3.6" stroke="currentColor" strokeWidth="1.8" fill="none" /><circle cx="17" cy="7" r="1.1" fill="currentColor" /></>,
  linkedin: <><rect x="4" y="4" width="16" height="16" rx="3" fill="currentColor" /><path d="M8 10v6M8 7.5v.1M11.5 16v-3.5a2 2 0 0 1 4 0V16M11.5 10v6" stroke="var(--panel)" strokeWidth="1.8" strokeLinecap="round" /></>,
  whatsapp: <><path d="M4 20l1.3-4A8 8 0 1 1 8 18.8L4 20Z" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinejoin="round" /><path d="M9 9.5c.3 2 2.2 4 4.5 4.6l1-1.2 1.6.8c-.2 1-1 1.6-2 1.6-3 0-6.3-3.2-6.3-6.2 0-1 .6-1.8 1.6-2l.8 1.6-1.2.8Z" fill="currentColor" /></>,
};

export function Pie({ sitio, grupos }: { sitio: Sitio; grupos: GrupoMenu[] }) {
  const redes: [string, string, string][] = [
    ...(["facebook", "instagram", "linkedin"] as const).filter((k) => sitio.redes?.[k]).map((k) => [k, k[0].toUpperCase() + k.slice(1), sitio.redes[k]] as [string, string, string]),
    ["whatsapp", "WhatsApp", enlaceWhatsapp(sitio.whatsapp_numero, "Hola INGENIX")],
  ];
  return (
    <footer className="foot"><div className="wrap">
      <div className="foot-grid">
        <div className="about"><h2 className="h4">INGENIX</h2><p>Mantenimiento predictivo y suministro de equipos y repuestos industriales para la Sierra Centro y la Amazonía del Ecuador.</p></div>
        {grupos.map(([h, l]) => <div key={h}><h2 className="h4">{h}</h2>{l.slice(0, 7).map(([a, t]) => <Link key={a} href={a}>{t}</Link>)}</div>)}
        <div><h2 className="h4">Contacto</h2>
          {sitio.telefono && <a href={`tel:${sitio.telefono.replace(/\s/g, "")}`}>{sitio.telefono}</a>}
          {sitio.email && <a href={`mailto:${sitio.email}`}>{sitio.email}</a>}
          {sitio.direccion && <p style={{ fontSize: 15, paddingTop: 5 }}>{sitio.direccion}</p>}
        </div>
      </div>
      <div className="foot-mid">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <Link href="/" aria-label="INGENIX, inicio"><img src="/logo.svg" alt="INGENIX" width={175} height={44} /></Link>
        <Link className="btn" href="/servicios">Cotizar un servicio</Link>
      </div>
      <div className="foot-bot">
        <span>© {new Date().getFullYear()} INGENIX · Ambato, Ecuador{sitio.datos_de_ejemplo ? " · Datos de contacto de ejemplo" : ""} · Fotografías: Pexels (licencia libre)</span>
        <div className="social">{redes.map(([k, l, h]) => (
          <a key={k} href={h} aria-label={l} target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">{ICO[k]}</svg></a>
        ))}</div>
      </div>
    </div></footer>
  );
}
