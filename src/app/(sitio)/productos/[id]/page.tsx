import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { AgregarProducto } from "@/components/sitio/AgregarProducto";
import { Flecha, Migas } from "@/components/sitio/Piezas";
import { categorias, producto, productos } from "@/lib/datos";
import { dinero } from "@/lib/formato";

export const revalidate = 60;
export async function generateStaticParams() {
  return (await productos()).map((p) => ({ id: p.id }));
}
export async function generateMetadata({ params }: PageProps<"/productos/[id]">): Promise<Metadata> {
  const p = await producto((await params).id);
  if (!p) return {};
  const t = [p.nombre, p.referencia].filter(Boolean).join(" ");
  return { title: t, description: `${t}${p.especificacion ? `, ${p.especificacion}` : ""}. Especificaciones técnicas, equivalencias y cotización en línea con envío a todo el Ecuador.`, alternates: { canonical: `/productos/${p.id}` } };
}

export default async function FichaProducto({ params }: PageProps<"/productos/[id]">) {
  const p = await producto((await params).id);
  if (!p) notFound();
  const cats = await categorias();
  const cat = cats.find((c) => c.id === p.categoria_id);
  const foto = p.imagen_url || cat?.imagen_url || null;
  const nombre = [p.nombre, p.referencia].filter(Boolean).join(" ");
  const esp = p.especificaciones ?? [];
  const relacionados = (await productos()).filter((x) => x.categoria_id === p.categoria_id && x.id !== p.id).slice(0, 4);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: nombre, sku: p.referencia ?? undefined, brand: p.marca ? { "@type": "Brand", name: p.marca } : undefined,
    category: cat?.nombre, description: p.especificacion ?? undefined,
    additionalProperty: esp.flatMap((s) => s.f.filter((f) => f[2]).map((f) => ({ "@type": "PropertyValue", name: f[1], value: f[2], unitText: f[3] || undefined }))),
  };
  return (
    <>
      <div className="wrap ficha-top">
        <Migas ruta={[["/", "Inicio"], ["/productos", "Productos"], [`/productos?cat=${p.categoria_id}#catalogo`, cat?.nombre ?? "Catálogo"], [`/productos/${p.id}`, p.referencia ?? p.nombre]]} />
      </div>
      <section className="ficha"><div className="wrap ficha-grid">
        <div className="ficha-foto">{foto && <Image src={foto} alt={nombre} fill sizes="(max-width: 900px) 100vw, 520px" style={{ objectFit: "cover" }} priority />}</div>
        <div className="ficha-info">
          {p.marca && <small className="kicker">{p.marca}</small>}
          <h1>{p.referencia ?? p.nombre}</h1>
          {p.referencia && <p className="ficha-sub">{p.nombre}</p>}
          {p.especificacion && <p className="ficha-dim">{p.especificacion}</p>}
          {p.mostrar_precio && p.precio != null ? <p className="ficha-precio">{dinero(p.precio)} <small>+ IVA</small></p> : <p className="ficha-nota">Precio, marca y plazo de entrega a confirmar en su cotización.</p>}
          <AgregarProducto id={p.id} nombre={nombre} detalle={`${cat?.nombre ?? ""}${p.especificacion ? " · " + p.especificacion : ""}`} foto={foto} />
          <ul className="ficha-pros">
            <li>Originales o de calidad equivalente certificada</li>
            <li>Envío a todo el Ecuador desde Ambato</li>
            <li>Asesoría de un ingeniero para elegir la referencia correcta</li>
          </ul>
          {p.ficha_url && <Flecha href={p.ficha_url}>Descargar ficha del fabricante</Flecha>}
        </div>
      </div></section>

      {esp.length > 0 && (
        <section className="panel-band" id="especificaciones"><div className="wrap">
          <h2>Especificaciones técnicas</h2>
          <div className="spec-grid">
            {esp.map((s) => (
              <div className="spec" key={s.s}>
                <h3>{s.s}</h3>
                <table>
                  <tbody>
                    {s.f.map(([sim, prop, val, uni], i) => (
                      <tr key={i}>
                        <th scope="row">{prop}{sim && <span className="spec-sim"> {sim}</span>}</th>
                        <td>{val}{uni && <span className="spec-uni"> {uni}</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </div></section>
      )}

      {((p.equivalencias?.length ?? 0) > 0 || (p.aplicaciones?.length ?? 0) > 0) && (
        <section><div className="wrap spec-grid">
          {(p.equivalencias?.length ?? 0) > 0 && <div className="spec"><h3>Equivalencias</h3><p className="spec-help">Referencias de otras marcas con las mismas medidas y prestaciones.</p><ul className="chips">{p.equivalencias!.map((e) => <li key={e}>{e}</li>)}</ul></div>}
          {(p.aplicaciones?.length ?? 0) > 0 && <div className="spec"><h3>Aplicaciones</h3><ul className="spec-list">{p.aplicaciones!.map((a) => <li key={a}>{a}</li>)}</ul></div>}
        </div></section>
      )}

      {relacionados.length > 0 && (
        <section><div className="wrap">
          <h2>También le puede interesar</h2>
          <ul className="rel">
            {relacionados.map((r) => <li key={r.id}><a href={`/productos/${r.id}`}><strong>{r.referencia ?? r.nombre}</strong><span>{r.nombre}{r.especificacion ? ` · ${r.especificacion}` : ""}</span></a></li>)}
          </ul>
        </div></section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
