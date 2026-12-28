import Link from "next/link";
import { Avisos, Encabezado, Estado } from "@/components/admin/Piezas";
import { requerirPersonal } from "@/lib/admin";
import { ESTADOS_PED, dinero, fechaHora } from "@/lib/formato";

export const metadata = { title: "Pedidos de la tienda" };

export default async function Pedidos({ searchParams }: PageProps<"/admin/pedidos">) {
  const sp = await searchParams;
  const estado = typeof sp.estado === "string" && ESTADOS_PED.some((e) => e.valor === sp.estado) ? sp.estado : "todos";
  const texto = typeof sp.q === "string" ? sp.q.replace(/[%,()]/g, " ").trim() : "";
  const { sb } = await requerirPersonal();
  let q = sb.from("pedidos").select("id, codigo, nombre, empresa, ciudad, entrega, telefono, estado, metodo_pago, total, creado_en").order("creado_en", { ascending: false }).limit(300);
  if (estado !== "todos") q = q.eq("estado", estado);
  if (texto) q = q.or(`nombre.ilike.%${texto}%,empresa.ilike.%${texto}%,identificacion.ilike.%${texto}%,codigo.ilike.%${texto}%`);
  const { data } = await q;
  const cobrado = (data ?? []).filter((p) => ["pagado", "preparando", "enviado", "entregado"].includes(p.estado)).reduce((a, p) => a + Number(p.total), 0);
  return (
    <>
      <Encabezado titulo="Pedidos de la tienda"><Link className="cta cta--small t-button" href="/admin/precios">Editar precios</Link></Encabezado>
      <Avisos sp={sp} />
      <form className="adm-filtros" action="/admin/pedidos">
        <label className="adm-field"><span className="t-label">Estado</span>
          <select name="estado" defaultValue={estado}><option value="todos">Todos</option>{ESTADOS_PED.map((e) => <option key={e.valor} value={e.valor}>{e.texto}</option>)}</select></label>
        <label className="adm-field adm-field--grow"><span className="t-label">Cliente, cédula/RUC o código</span><input name="q" defaultValue={texto} /></label>
        <button className="cta cta--small t-button">Filtrar</button>
      </form>
      <p className="t-body-s soft">Cobrado en esta vista: <strong>{dinero(cobrado)}</strong></p>
      <div className="adm-tabla-wrap"><table className="adm-tabla">
        <thead><tr><th>Pedido</th><th>Fecha</th><th>Cliente</th><th>Entrega</th><th>Pago</th><th>Total</th><th>Estado</th></tr></thead>
        <tbody>{(data ?? []).map((p) => (
          <tr key={p.id}>
            <td><Link className="link" href={`/admin/pedidos/${p.id}`}><strong>{p.codigo}</strong></Link></td>
            <td className="t-body-s">{fechaHora(p.creado_en)}</td>
            <td>{p.nombre}{p.empresa && <span className="soft"> · {p.empresa}</span>}<br /><span className="t-caption soft">{p.telefono}</span></td>
            <td>{p.entrega === "retiro" ? "Retiro" : p.ciudad}</td>
            <td>{p.metodo_pago === "payphone" ? "Tarjeta" : "Transferencia"}</td>
            <td>{dinero(Number(p.total))}</td>
            <td><Estado e={p.estado} /></td>
          </tr>
        ))}</tbody>
      </table></div>
      {!data?.length && <p className="t-body soft">Aún no hay pedidos con esos filtros.</p>}
    </>
  );
}
