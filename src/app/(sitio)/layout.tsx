import "./sitio.css";
import { Cabecera, type GrupoMenu } from "@/components/sitio/Cabecera";
import { Pie } from "@/components/sitio/Pie";
import { Aviso, BotonFlotante, Revelar } from "@/components/sitio/Interactivos";
import { EfectosGlobales } from "@/components/sitio/Dinamico";
import { lineas, servicios, sitio } from "@/lib/datos";
import { urlLinea } from "@/lib/urls";
import { env } from "@/lib/env";

export const revalidate = 60;

export default async function LayoutSitio({ children }: { children: React.ReactNode }) {
  const [s, sv, ls] = await Promise.all([sitio(), servicios(), lineas()]);
  const grupos: GrupoMenu[] = [
    ["Servicios", [["/servicios", "Todos los servicios"], ...sv.map((x) => [`/servicios/${x.id}`, x.nombre] as [string, string])]],
    ["Productos", [["/productos", "Catálogo completo"], ...ls.map((l) => [urlLinea(l.id), `Línea ${l.nombre}`] as [string, string])]],
    ["Empresa", [["/nosotros", "Nosotros"], ["/marcas-y-clientes", "Marcas y clientes"], ["/envios", "Envíos"], ["/envios#politica", "Envíos y devoluciones"], ["/contacto", "Contacto"], ["/cotizacion", "Mi cotización"]]],
  ];
  const negocio = {
    "@context": "https://schema.org", "@type": "LocalBusiness", name: "INGENIX", url: env.sitioUrl, image: `${env.sitioUrl}/img/hero.webp`,
    description: "Mantenimiento predictivo y venta de repuestos industriales en la Sierra Centro del Ecuador.",
    telephone: s.datos_de_ejemplo ? undefined : s.telefono, email: s.datos_de_ejemplo ? undefined : s.email,
    address: { "@type": "PostalAddress", addressLocality: "Ambato", addressRegion: "Tungurahua", addressCountry: "EC" },
    areaServed: s.cobertura.map((c) => c.n),
  };
  return (
    <>
      <Cabecera grupos={grupos} />
      <main id="main" tabIndex={-1}>{children}</main>
      <Pie sitio={s} grupos={grupos} />
      <BotonFlotante />
      <Aviso />
      <Revelar />
      <EfectosGlobales />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(negocio).replace(/</g, "\\u003c") }} />
    </>
  );
}
