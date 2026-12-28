import { notFound } from "next/navigation";
import { Avisos, Encabezado, Estado, Seccion } from "@/components/admin/Piezas";
import { requerirPersonal } from "@/lib/admin";
import { ESTADOS_PED, dinero, enlaceWhatsapp, fechaHora } from "@/lib/formato";
import { cambiarEstadoPedido } from "../../../acciones";

export const metadata = { title: "Pedido" };

export default async function DetallePedido({ params, searchParams }: PageProps<"/admin/pedidos/[id]">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const { sb } = await requerirPersonal();
  const { data: p } = await sb.from("pedidos").select("*, pedido_items(*)").eq("id", id).maybeSingle();
  if (!p) notFound();
  const items = [...(p.pedido_items as { id: string; referencia: string | null; descripcion: string; cantidad: number; precio_unitario: number; orden: number }[])].sort((a, b) => a.orden - b.orden);
  const det = (p.pago_detalle ?? {}) as { cardBrand?: string; lastDigits?: string };
  const msg = `Hola ${String(p.nombre).split(" ")[0]}, le saluda INGENIX sobre su pedido ${p.codigo}.`;
  return (
    <>
      <Encabezado titulo={p.codigo} volver={{ href: "/admin/pedidos", texto: "Pedidos" }}>
        <Estado e={p.estado} />
        <a className="cta cta--small t-button" href={enlaceWhatsapp(String(p.telefono).replace(/^0/, "593"), msg)} target="_blank" rel="noopener">WhatsApp</a>
      </Encabezado>
      <Avisos sp={sp} />
      <Seccion titulo="Productos">
        <div className="adm-tabla-wrap"><table className="adm-tabla">
          <thead><tr><th>Descripción</th><th>Cant.</th><th>P. unitario</th><th>Total</th></tr></thead>
          <tbody>{items.map((i) => <tr key={i.id}><td>{i.descripcion}</td><td>{i.cantidad}</td><td>{dinero(Number(i.precio_unitario))}</td><td>{dinero(i.cantidad * Number(i.precio_unitario))}</td></tr>)}</tbody>
        </table></div>
        <div className="adm-sumas t-body">
          <div><span>Subtotal</span><span>{dinero(Number(p.subtotal))}</span></div>
          <div><span>IVA {Number(p.iva_porcentaje)} %</span><span>{dinero(Number(p.iva))}</span></div>
          <div><span>Envío ({Number(p.peso_kg)} kg)</span><span>{dinero(Number(p.envio))}</span></div>
          <div className="tot"><span>Total</span><span>{dinero(Number(p.total))}</span></div>
        </div>
      </Seccion>
      <Seccion titulo="Cliente y entrega">
        <dl className="adm-dl t-body">
          <dt>Nombre</dt><dd>{p.nombre}{p.empresa ? ` · ${p.empresa}` : ""}</dd>
          <dt>Cédula / RUC</dt><dd>{p.identificacion}</dd>
          <dt>Correo</dt><dd><a className="link" href={`mailto:${p.email}`}>{p.email}</a></dd>
          <dt>Teléfono</dt><dd>{p.telefono}</dd>
          <dt>Entrega</dt><dd>{p.entrega === "retiro" ? "Retiro en bodega" : `${p.ciudad}, ${p.provincia} · ${p.direccion ?? ""}`}</dd>
          {p.notas && <><dt>Notas del cliente</dt><dd>{p.notas}</dd></>}
          <dt>Pago</dt><dd>{p.metodo_pago === "payphone" ? `Tarjeta (Payphone)${det.cardBrand ? ` · ${det.cardBrand} ••${det.lastDigits ?? ""}` : ""}${p.pago_autorizacion ? ` · Aut. ${p.pago_autorizacion}` : ""}` : "Transferencia bancaria"}{p.pagado_en ? ` · pagado ${fechaHora(p.pagado_en)}` : ""}</dd>
          <dt>Recibido</dt><dd>{fechaHora(p.creado_en)}</dd>
        </dl>
      </Seccion>
      <Seccion titulo="Estado del pedido" descripcion="Marque «Pagado» al recibir una transferencia; los pagos con tarjeta se marcan solos.">
        <form action={cambiarEstadoPedido.bind(null, p.id)} className="adm-form">
          <label className="adm-field"><span className="t-label">Estado</span>
            <select name="estado" defaultValue={p.estado}>{ESTADOS_PED.map((e) => <option key={e.valor} value={e.valor}>{e.texto}</option>)}</select></label>
          <label className="adm-field adm-field--grow"><span className="t-label">Notas internas (guía, factura, etc.)</span><textarea name="notas_internas" rows={3} defaultValue={p.notas_internas ?? ""} /></label>
          <button className="cta cta--small t-button">Guardar</button>
        </form>
      </Seccion>
    </>
  );
}
