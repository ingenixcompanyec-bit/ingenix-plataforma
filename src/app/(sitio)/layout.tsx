import "./sitio.css";
import { Cabecera, type GrupoMenu } from "@/components/sitio/Cabecera";
import { Pie } from "@/components/sitio/Pie";
import { Aviso, BotonFlotante, Revelar } from "@/components/sitio/Interactivos";
import { EfectosGlobales } from "@/components/sitio/Dinamico";
import { aliados, categorias, lineas, servicios, sitio } from "@/lib/datos";
import { urlCategoria, urlLinea } from "@/lib/urls";
import type { Mega } from "@/components/sitio/Cabecera";
import { ICONO_CATEGORIA, ICONO_LINEA, ICONO_SERVICIO } from "@/components/sitio/Iconos";
import { env } from "@/lib/env";

export const revalidate = 60;

export default async function LayoutSitio({ children }: { children: React.ReactNode }) {
  const [s, sv, ls, cs, al] = await Promise.all([sitio(), servicios(), lineas(), categorias(), aliados()]);
  const DESTACADAS = ["SKF", "Timken", "FAG", "Gates", "Mann", "Mahle", "Fluke", "Eaton", "Legrand", "DeWalt"];
  const marcasMenu = DESTACADAS.map((n) => al.marcas.find((m) => m.nombre.toLowerCase().startsWith(n.toLowerCase()))).filter((m): m is NonNullable<typeof m> => !!m && !!m.logo_url).slice(0, 10);
  const mega: Mega = {
    productos: ls.map((l) => ({ t: l.nombre, href: urlLinea(l.id), ico: ICONO_LINEA[l.id] ?? "package",
      hijos: cs.filter((c) => c.linea_id === l.id).map((c) => ({ t: c.nombre, href: urlCategoria(c.id), ico: ICONO_CATEGORIA[c.id] ?? "package" })) })),
    servicios: sv.map((x) => ({ t: x.nombre, href: `/servicios/${x.id}`, ico: ICONO_SERVICIO[x.id] ?? "wrench", sub: x.corto ?? undefined })),
    marcas: marcasMenu.map((m) => ({ t: m.nombre, href: m.categorias?.[0] ? urlCategoria(m.categorias[0]) : "/marcas-y-clientes", logo: m.logo_url! })),
    envios: [
      { t: "Zonas y tiempos de entrega", href: "/envios#zonas", ico: "truck", sub: "Envíos a las 24 provincias desde Ambato" },
      { t: "Política de envíos", href: "/envios#politica", ico: "package", sub: "Despacho, costos y recepción del pedido" },
      { t: "Devoluciones (15 días)", href: "/envios#pol-4", ico: "undo-2", sub: "Cómo devolver un producto" },
      { t: "Reembolsos y garantía", href: "/envios#pol-5", ico: "credit-card", sub: "Plazos y forma de devolución del dinero" },
    ],
  };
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
      <Cabecera grupos={grupos} mega={mega} />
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
