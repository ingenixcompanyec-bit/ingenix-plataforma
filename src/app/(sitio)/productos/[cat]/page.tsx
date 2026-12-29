import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Catalogo } from "@/components/sitio/Catalogo";
import { Flecha, Hero, Lead } from "@/components/sitio/Piezas";
import { categoria, categorias, lineas, productos } from "@/lib/datos";
import { urlCategoria, urlLinea } from "@/lib/urls";
import { tiposDe } from "@/lib/tipos";

export const revalidate = 60;
export async function generateStaticParams() {
  return (await categorias()).map((c) => ({ cat: c.id }));
}

/** Texto de presentación por categoría (si no está en la lista, se usa uno genérico). */
const TEXTOS: Record<string, { lead: string; ayuda: string }> = {
  rodamientos: { lead: "Rodamientos rígidos de bolas, de rodillos y chumaceras de las marcas que usa su planta. Busque por designación o por medidas (diámetro interior d, exterior D y ancho B) y revise la ficha técnica de cada uno.", ayuda: "¿No conoce la designación? Mida d, D y B de su rodamiento y búsquelo por medidas, o envíenos una foto." },
  filtros: { lead: "Filtros de aceite, combustible, aire e hidráulicos para motores diésel, compresores, generadores y maquinaria pesada. Busque por referencia o por equivalencia y revise la ficha técnica.", ayuda: "Envíenos el código de su filtro actual o la marca y modelo del motor o equipo." },
  "filtros-automotrices": { lead: "Filtros de aceite, aire, combustible y cabina para los vehículos más vendidos del Ecuador: Toyota, Chevrolet, Kia y Hyundai. Busque por código o por el vehículo donde lo usa.", ayuda: "Díganos marca, modelo, año y motor de su vehículo y le confirmamos el filtro correcto." },
  "motores-electricos": { lead: "Motores eléctricos trifásicos y variadores de frecuencia para bombas, ventiladores, transportadores y compresores. Le ayudamos a elegir potencia, velocidad y eficiencia.", ayuda: "Envíenos los datos de la placa del motor (potencia, voltaje, r/min y armazón)." },
  "control-proteccion": { lead: "Contactores, guardamotores, relés térmicos, breakers y equipos de protección para tableros de baja tensión. Se atiende bajo pedido según la marca que usa su planta.", ayuda: "Envíenos la referencia o una foto del equipo y del tablero." },
  lubricantes: { lead: "Grasas para rodamientos y aceites para reductores, compresores e hidráulica, con la viscosidad (ISO VG) y la especificación que pide el fabricante de su equipo. Se atiende bajo pedido.", ayuda: "Díganos el equipo y el lubricante que usa hoy, o el que indica el manual." },
};

export async function generateMetadata({ params }: PageProps<"/productos/[cat]">): Promise<Metadata> {
  const c = await categoria((await params).cat);
  if (!c) return {};
  return { title: c.nombre, description: TEXTOS[c.id]?.lead ?? `${c.nombre} para la industria. Cotice en línea con envío a todo el Ecuador.`, alternates: { canonical: urlCategoria(c.id) } };
}

export default async function CategoriaPage({ params, searchParams }: PageProps<"/productos/[cat]">) {
  const [{ cat }, sp] = await Promise.all([params, searchParams]);
  const [c, todas, ps, ls] = await Promise.all([categoria(cat), categorias(), productos(), lineas()]);
  if (!c) notFound();
  const l = ls.find((x) => x.id === c.linea_id) ?? null;
  const cs = l ? todas.filter((x) => x.linea_id === l.id) : todas;
  const tipos = tiposDe(c.id);
  const deCat = ps.filter((p) => p.categoria_id === c.id);
  const sel = typeof sp.tipo === "string" ? tipos.find((x) => x.id === sp.tipo) ?? null : null;
  const lista = sel ? ps.filter((p) => p.categoria_id !== c.id || p.tipo === sel.id) : ps;
  const hay = lista.some((p) => p.categoria_id === c.id);
  const cuenta = (id: string) => deCat.filter((p) => p.tipo === id).length;
  const t = TEXTOS[c.id] ?? { lead: `${c.nombre} de diferentes marcas, originales o de calidad equivalente certificada. Agregue lo que necesita a su cotización y le respondemos con precio, marca y plazo de entrega.`, ayuda: "Envíenos la referencia, una foto o la pieza de muestra." };
  return (
    <>
      <Hero ruta={[["/", "Inicio"], ["/productos", "Productos"], ...(l ? [[urlLinea(l.id), l.nombre] as [string, string]] : []), [urlCategoria(c.id), c.nombre]]} titulo={c.nombre} />
      <Lead texto={t.lead} />
      <nav className="wrap cat-nav" aria-label={l ? `Categorías de la línea ${l.nombre}` : "Otras categorías"}>
        {cs.map((x) => <Link key={x.id} href={urlCategoria(x.id)} aria-current={x.id === c.id ? "page" : undefined}>{x.nombre}</Link>)}
      </nav>
      {tipos.length > 0 && (
        <section className="tipos-sec" aria-label={`Tipos de ${c.nombre.toLowerCase()}`}><div className="wrap">
          <h2 className="tipos-h">Elija el tipo</h2>
          <div className="tipos-grid">
            <Link href={`${urlCategoria(c.id)}#catalogo`} scroll={false} className={`tipo-c ${sel ? "" : "on"}`} aria-current={sel ? undefined : "true"}>
              <strong>Todos</strong><small>{deCat.length} productos</small>
            </Link>
            {tipos.map((x) => { const n = cuenta(x.id); return (
              <Link key={x.id} href={`${urlCategoria(c.id)}?tipo=${x.id}#catalogo`} scroll={false} className={`tipo-c ${sel?.id === x.id ? "on" : ""} ${n ? "" : "vacio"}`} aria-current={sel?.id === x.id ? "true" : undefined} title={x.ayuda}>
                <strong>{x.nombre}</strong><small>{n ? `${n} producto${n === 1 ? "" : "s"}` : "Bajo pedido"}</small>
              </Link>
            ); })}
          </div>
          {sel && <p className="tipos-ayuda">{sel.ayuda}</p>}
        </div></section>
      )}
      <section style={{ paddingTop: "clamp(8px,2vw,20px)" }} id="catalogo"><div className="wrap">
        {hay ? <Catalogo key={sel?.id ?? "todos"} fija categorias={cs} productos={lista} inicial={{ cat: c.id, q: typeof sp.q === "string" ? sp.q.slice(0, 80) : "" }} />
          : <div className="bajo-pedido"><h3>{sel ? `${sel.nombre}: bajo pedido` : "Esta categoría se atiende bajo pedido"}</h3><p>{sel ? "Todavía no los tenemos publicados en la tienda, pero los conseguimos. Envíenos la referencia o las medidas." : t.ayuda} Le respondemos con marca, precio y plazo de entrega.</p><Flecha href="/contacto">Consultar disponibilidad</Flecha></div>}
      </div></section>
    </>
  );
}
