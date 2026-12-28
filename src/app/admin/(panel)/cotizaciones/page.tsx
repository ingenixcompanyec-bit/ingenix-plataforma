import Link from "next/link";
import { Avisos, Encabezado, Estado } from "@/components/admin/Piezas";
import { requerirPersonal } from "@/lib/admin";
import { ESTADOS_COT, dinero, fechaHora } from "@/lib/formato";

export const metadata = { title: "Cotizaciones y ventas" };

export default async function Cotizaciones({ searchParams }: PageProps<"/admin/cotizaciones">) {
  const sp = await searchParams;
  const estado = typeof sp.estado === "string" && ESTADOS_COT.some((e) => e.valor === sp.estado) ? sp.estado : "todas";
  const texto = typeof sp.q === "string" ? sp.q.replace(/[%,()]/g, " ").trim() : "";
  const { sb } = await requerirPersonal();
  let q = sb.from("cotizaciones").select("id, codigo, nombre, empresa, ciudad, telefono, estado, origen, envio, descuento, recibido_en, cotizacion_items(cantidad, precio_unitario)").order("recibido_en", { ascending: false }).limit(300);
  if (estado !== "todas") q = q.eq("estado", estado);
  if (texto) q = q.or(`nombre.ilike.%${texto}%,empresa.ilike.%${texto}%,telefono.ilike.%${texto}%,codigo.ilike.%${texto}%`);
  const { data } = await q;
  const total = (c: NonNullable<typeof data>[number]) => {
    const it = c.cotizacion_items as { cantidad: number; precio_unitario: number | null }[];
    if (!it.some((x) => x.precio_unitario != null)) return null;
    return it.reduce((a, x) => a + x.cantidad * Number(x.precio_unitario ?? 0), 0) + Number(c.envio ?? 0) - Number(c.descuento ?? 0);
  };
  return (
    <>
      <Encabezado titulo="Cotizaciones y ventas"><Link className="cta cta--small t-button" href="/admin/cotizaciones/nueva">+ Registrar venta</Link></Encabezado>
      <Avisos sp={sp} />
      <form className="adm-filtros" action="/admin/cotizaciones">
        <label className="adm-field"><span className="t-label">Estado</span>
          <select name="estado" defaultValue={estado}><option value="todas">Todas</option>{ESTADOS_COT.map((e) => <option key={e.valor} value={e.valor}>{e.texto}</option>)}</select></label>
        <label className="adm-field adm-field--grow"><span className="t-label">Cliente, empresa, teléfono o código</span><input name="q" defaultValue={texto} /></label>
        <button className="cta cta--small t-button">Filtrar</button>
      </form>
      <div className="adm-tabla-wrap"><table className="adm-tabla">
        <thead><tr><th>Código</th><th>Recibida</th><th>Cliente</th><th>Ítems</th><th>Total</th><th>Estado</th></tr></thead>
        <tbody>{(data ?? []).map((c) => (
          <tr key={c.id}>
            <td><Link className="link" href={`/admin/cotizaciones/${c.id}`}><strong>{c.codigo}</strong></Link></td>
            <td className="t-body-s">{fechaHora(c.recibido_en)}</td>
            <td>{c.nombre}{c.empresa && <span className="soft"> · {c.empresa}</span>}<br /><span className="t-caption soft">{[c.ciudad, c.telefono].filter(Boolean).join(" · ")}{c.origen !== "web" ? ` · ${c.origen}` : ""}</span></td>
            <td>{(c.cotizacion_items as unknown[]).length}</td>
            <td>{dinero(total(c))}</td>
            <td><Estado e={c.estado} /></td>
          </tr>
        ))}</tbody>
      </table></div>
      {!data?.length && <p className="t-body soft">No hay cotizaciones con esos filtros.</p>}
    </>
  );
}
