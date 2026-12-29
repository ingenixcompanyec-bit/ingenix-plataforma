import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Catalogo } from "@/components/sitio/Catalogo";
import { TilesCategorias } from "@/components/sitio/TilesCategorias";
import { Hero, Lead } from "@/components/sitio/Piezas";
import { categorias, linea, lineas, productos } from "@/lib/datos";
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
  const [l, ls, cs, ps] = await Promise.all([linea(id), lineas(), categorias(), productos()]);
  if (!l) notFound();
  const cats = cs.filter((c) => c.linea_id === l.id);
  const prods = ps.filter((p) => cats.some((c) => c.id === p.categoria_id));
  return (
    <>
      <Hero ruta={[["/", "Inicio"], ["/productos", "Productos"], [urlLinea(l.id), l.nombre]]} titulo={`Línea ${l.nombre}`} />
      {l.descripcion && <Lead texto={l.descripcion} />}
      <section style={{ paddingTop: "clamp(16px,3vw,32px)" }}><div className="wrap">
        <nav className="cat-nav" aria-label="Líneas de producto">
          {ls.map((x) => <Link key={x.id} href={urlLinea(x.id)} aria-current={x.id === l.id ? "page" : undefined} className={x.id === l.id ? "on" : ""}>{x.nombre}</Link>)}
        </nav>
        <TilesCategorias cats={cats} ps={ps} />
      </div></section>
      {prods.length > 0 && (
        <section style={{ paddingTop: 0 }} id="catalogo"><div className="wrap">
          <h2>Todos los productos de {l.nombre}</h2>
          <Catalogo categorias={cats} productos={prods} inicial={{ cat: "todas", q: "" }} />
        </div></section>
      )}
    </>
  );
}
