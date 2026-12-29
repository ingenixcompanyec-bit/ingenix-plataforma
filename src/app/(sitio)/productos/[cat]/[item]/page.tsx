import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ComprarProducto } from "@/components/sitio/Tienda";
import { EsquemaRodamiento } from "@/components/sitio/EsquemaRodamiento";
import { Flecha, Migas } from "@/components/sitio/Piezas";
import { categoria, marcasDeProducto, producto, productos, sitio, type Producto } from "@/lib/datos";
import { MarcaFicha } from "@/components/sitio/Marcas";
import { Icono } from "@/components/sitio/Iconos";
import { dinero, enlaceWhatsapp } from "@/lib/formato";
import { urlCategoria, urlProducto } from "@/lib/urls";

export const revalidate = 60;
export async function generateStaticParams() {
  return (await productos()).map((p) => ({ cat: p.categoria_id, item: p.slug ?? p.id }));
}

const valor = (p: Producto, sim: string) => {
  for (const s of p.especificaciones ?? []) for (const f of s.f) if (f[0] === sim) return Number(f[2].replace(/\./g, "").replace(",", "."));
  return NaN;
};

export async function generateMetadata({ params }: PageProps<"/productos/[cat]/[item]">): Promise<Metadata> {
  const { cat, item } = await params;
  const p = await producto(cat, item);
  if (!p) return {};
  const t = [p.nombre, p.referencia].filter(Boolean).join(" ");
  return { title: t, description: `${t}${p.especificacion ? `, ${p.especificacion}` : ""}. Especificaciones técnicas, equivalencias y compra en línea con envío a todo el Ecuador.`, alternates: { canonical: urlProducto(p) } };
}

export default async function FichaProducto({ params }: PageProps<"/productos/[cat]/[item]">) {
  const { cat: catId, item } = await params;
  const [p, cat] = await Promise.all([producto(catId, item), categoria(catId)]);
  if (!p) notFound();
  const [marcas, s] = await Promise.all([marcasDeProducto(p.marca, p.categoria_id), sitio()]);
  const foto = p.imagen_url || null; // foto del fabricante o referencial con fondo blanco
  const nombre = [p.nombre, p.referencia].filter(Boolean).join(" ");
  const esp = (p.especificaciones ?? []).filter((s) => s.s !== "Nota");
  const nota = (p.especificaciones ?? []).find((s) => s.s === "Nota")?.f[0]?.[2];
  const [d, D, B] = [valor(p, "d"), valor(p, "D"), valor(p, "B")];
  const conEsquema = Boolean(p.esquema_url) || (p.categoria_id === "rodamientos" && d > 0 && D > d && B > 0);
  const relacionados = (await productos()).filter((x) => x.categoria_id === p.categoria_id && x.id !== p.id).slice(0, 4);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: nombre, sku: p.referencia ?? undefined, brand: p.marca ? { "@type": "Brand", name: p.marca } : undefined,
    category: cat?.nombre, description: p.especificacion ?? undefined,
    offers: p.mostrar_precio && p.precio != null ? { "@type": "Offer", priceCurrency: "USD", price: p.precio, availability: "https://schema.org/InStock" } : undefined,
    additionalProperty: esp.flatMap((s) => s.f.filter((f) => f[2]).map((f) => ({ "@type": "PropertyValue", name: f[1], value: f[2], unitText: f[3] || undefined }))),
  };
  return (
    <>
      <div className="wrap ficha-top">
        <Migas ruta={[["/", "Inicio"], ["/productos", "Productos"], [urlCategoria(p.categoria_id), cat?.nombre ?? "Catálogo"], [urlProducto(p), p.referencia ?? p.nombre]]} />
      </div>
      <section className="ficha"><div className={`wrap ficha-grid${foto ? "" : " sin-foto"}`}>
        {foto && <div className="ficha-foto"><Image src={foto} alt={nombre} fill sizes="(max-width: 900px) 100vw, 560px" style={{ objectFit: "contain", padding: "8%" }} priority /></div>}
        <div className="ficha-info">
          <MarcaFicha marca={p.marca} {...marcas} />
          <h1>{p.referencia ?? p.nombre}</h1>
          {p.referencia && <p className="ficha-sub">{p.nombre}</p>}
          {p.especificacion && <p className="ficha-dim">{p.especificacion}</p>}
          {p.mostrar_precio && p.precio != null
            ? <p className="ficha-precio">{dinero(p.precio)} <small>+ IVA</small></p>
            : <p className="ficha-precio ficha-precio--pend">Precio por confirmar</p>}
          {p.mostrar_precio && p.precio != null ? (
            <>
              <ComprarProducto item={{ clave: p.id, ref: p.referencia ?? p.nombre, nombre: p.nombre, foto, url: urlProducto(p), precio: Number(p.precio), peso: Number(p.peso_kg ?? 0) }} />
            </>
          ) : (
            <div className="ficha-acts">
              <a className="btn" href={enlaceWhatsapp(s.whatsapp_numero, `Hola INGENIX, quisiera el precio y disponibilidad de ${nombre}${p.marca ? ` (${p.marca})` : ""}.`)} target="_blank" rel="noopener">Consultar precio por WhatsApp</a>
              <p className="ficha-nota">En cuanto tenga precio publicado podrá comprarlo aquí y agregarlo a su carrito.</p>
            </div>
          )}
          <ul className="ficha-pros ficha-pros--ico">
            <li><Icono n="shield-check" tam={20} />Originales o de calidad equivalente certificada</li>
            <li><Icono n="truck" tam={20} />Envío a todo el Ecuador desde Ambato · devolución en 15 días</li>
            <li><Icono n="headset" tam={20} />Asesoría de un ingeniero para elegir la referencia correcta</li>
          </ul>
          {p.ficha_url && <Flecha href={p.ficha_url}>Ficha del fabricante (PDF)</Flecha>}
        </div>
      </div></section>

      {(esp.length > 0 || conEsquema) && (
        <section className="panel-band" id="especificaciones"><div className="wrap">
          <h2>Especificaciones técnicas</h2>
          <div className={`spec-layout ${conEsquema ? "con-esquema" : ""}`}>
            {conEsquema && (
              <figure className="spec-esquema">
                {p.esquema_url
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={p.esquema_url} alt={`Esquema de dimensiones de ${nombre}`} />
                  : <EsquemaRodamiento d={d} D={D} B={B} />}
                <figcaption>Esquema de dimensiones</figcaption>
              </figure>
            )}
            <div className="spec-grid">
              {esp.map((s) => (
                <div className="spec" key={s.s}>
                  <h3>{s.s}</h3>
                  <table>
                    <tbody>
                      {s.f.map(([sim, prop, val, uni], i) => (
                        <tr key={i}>
                          <th scope="row">{prop}</th>
                          <td className="spec-simcol">{sim}</td>
                          <td>{val}{uni && <span className="spec-uni"> {uni}</span>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          </div>
          {nota && <p className="spec-nota">{nota}</p>}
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
            {relacionados.map((r) => <li key={r.id}><Link href={urlProducto(r)}><strong>{r.referencia ?? r.nombre}</strong><span>{r.nombre}{r.especificacion ? ` · ${r.especificacion}` : ""}</span></Link></li>)}
          </ul>
        </div></section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
