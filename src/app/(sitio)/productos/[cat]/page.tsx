import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Catalogo } from "@/components/sitio/Catalogo";
import { CtaBand, Flecha, Hero, Intro, img } from "@/components/sitio/Piezas";
import { categoria, categorias, productos, sitio } from "@/lib/datos";
import { urlCategoria } from "@/lib/urls";

export const revalidate = 60;
export async function generateStaticParams() {
  return (await categorias()).map((c) => ({ cat: c.id }));
}

/** Texto de presentación por categoría (si no está en la lista, se usa uno genérico). */
const TEXTOS: Record<string, { lead: string; ayuda: string }> = {
  rodamientos: { lead: "Rodamientos rígidos de bolas, de rodillos y chumaceras de las marcas que usa su planta. Busque por designación o por medidas (diámetro interior d, exterior D y ancho B) y revise la ficha técnica de cada uno.", ayuda: "¿No conoce la designación? Mida d, D y B de su rodamiento y búsquelo por medidas, o envíenos una foto." },
  filtros: { lead: "Filtros de aceite, combustible, aire e hidráulicos para vehículos, maquinaria pesada y motores industriales. Busque por referencia, por equivalencia o por el vehículo o equipo donde lo usa.", ayuda: "Envíenos el código de su filtro actual o la marca y modelo del vehículo o motor." },
};

export async function generateMetadata({ params }: PageProps<"/productos/[cat]">): Promise<Metadata> {
  const c = await categoria((await params).cat);
  if (!c) return {};
  return { title: c.nombre, description: TEXTOS[c.id]?.lead ?? `${c.nombre} para la industria. Cotice en línea con envío a todo el Ecuador.`, alternates: { canonical: urlCategoria(c.id) } };
}

export default async function CategoriaPage({ params, searchParams }: PageProps<"/productos/[cat]">) {
  const [{ cat }, sp] = await Promise.all([params, searchParams]);
  const [c, cs, ps, s] = await Promise.all([categoria(cat), categorias(), productos(), sitio()]);
  if (!c) notFound();
  const t = TEXTOS[c.id] ?? { lead: `${c.nombre} de diferentes marcas, originales o de calidad equivalente certificada. Agregue lo que necesita a su cotización y le respondemos con precio, marca y plazo de entrega.`, ayuda: "Envíenos la referencia, una foto o la pieza de muestra." };
  return (
    <>
      <Hero ruta={[["/", "Inicio"], ["/productos", "Productos"], [urlCategoria(c.id), c.nombre]]} titulo={c.nombre} foto={c.imagen_url || img("banner-repuestos")} />
      <Intro lead={t.lead} titulo="¿No encuentra su referencia?">
        <p style={{ marginBottom: 18 }}>{t.ayuda}</p>
        <Flecha href="/cotizacion">Pídalo como repuesto especial</Flecha>
      </Intro>
      <nav className="wrap cat-nav" aria-label="Otras categorías">
        {cs.map((x) => <Link key={x.id} href={urlCategoria(x.id)} aria-current={x.id === c.id ? "page" : undefined}>{x.nombre}</Link>)}
      </nav>
      <section style={{ paddingTop: "clamp(8px,2vw,20px)" }} id="catalogo"><div className="wrap">
        <h2>{c.nombre}</h2>
        <Catalogo fija categorias={cs} productos={ps} inicial={{ cat: c.id, q: typeof sp.q === "string" ? sp.q.slice(0, 80) : "" }} />
      </div></section>
      <CtaBand sitio={s} titulo="Compras para empresas y entidades públicas" texto="Emitimos proformas para procesos de ínfima cuantía y compras institucionales, con fichas técnicas y garantía." />
    </>
  );
}
