import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Catalogo } from "@/components/sitio/Catalogo";
import { TilesCategorias } from "@/components/sitio/TilesCategorias";
import { CtaBand, Flecha, Hero, Intro, img } from "@/components/sitio/Piezas";
import { categorias, linea, lineas, productos, sitio } from "@/lib/datos";
import { urlLinea } from "@/lib/urls";

export const revalidate = 60;
export async function generateStaticParams() { return (await lineas()).map((l) => ({ linea: l.id })); }

export async function generateMetadata({ params }: PageProps<"/productos/linea/[linea]">): Promise<Metadata> {
  const l = await linea((await params).linea);
  if (!l) return {};
  return { title: `Línea ${l.nombre}`, description: l.descripcion ?? undefined, alternates: { canonical: urlLinea(l.id) } };
}

export default async function PaginaLinea({ params }: PageProps<"/productos/linea/[linea]">) {
  const { linea: id } = await params;
  const [l, ls, cs, ps, s] = await Promise.all([linea(id), lineas(), categorias(), productos(), sitio()]);
  if (!l) notFound();
  const cats = cs.filter((c) => c.linea_id === l.id);
  const prods = ps.filter((p) => cats.some((c) => c.id === p.categoria_id));
  return (
    <>
      <Hero ruta={[["/", "Inicio"], ["/productos", "Productos"], [urlLinea(l.id), l.nombre]]} titulo={`Línea ${l.nombre}`} foto={l.imagen_url || img("banner-repuestos")} />
      <Intro lead={l.descripcion ?? ""} titulo="¿Necesita algo que no está en la lista?">
        <p style={{ marginBottom: 18 }}>Lo conseguimos bajo pedido: envíenos la referencia, la marca o una foto de la placa.</p>
        <Flecha href="/cotizacion">Pídalo como repuesto especial</Flecha>
      </Intro>
      <section style={{ paddingTop: "clamp(16px,3vw,32px)" }}><div className="wrap">
        <nav className="cat-nav" aria-label="Líneas de producto">
          {ls.map((x) => <Link key={x.id} href={urlLinea(x.id)} aria-current={x.id === l.id ? "page" : undefined} className={x.id === l.id ? "on" : ""}>{x.nombre}</Link>)}
        </nav>
        <h2>Categorías de la línea {l.nombre}</h2>
        <TilesCategorias cats={cats} ps={ps} />
      </div></section>
      {prods.length > 0 && (
        <section style={{ paddingTop: 0 }} id="catalogo"><div className="wrap">
          <h2>Todos los productos de {l.nombre}</h2>
          <Catalogo categorias={cats} productos={prods} inicial={{ cat: "todas", q: "" }} />
        </div></section>
      )}
      <CtaBand sitio={s} titulo={`Asesoría para su línea ${l.nombre.toLowerCase()}`} texto="Un ingeniero le ayuda a elegir la referencia correcta y a encontrar equivalencias entre marcas." />
    </>
  );
}
