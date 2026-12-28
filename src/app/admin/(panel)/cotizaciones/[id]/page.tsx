import { notFound } from "next/navigation";
import { Avisos, Encabezado, Estado, Seccion } from "@/components/admin/Piezas";
import { FormCotizacion } from "@/components/admin/FormCotizacion";
import { requerirPersonal } from "@/lib/admin";
import { ESTADOS_COT, dinero, enlaceWhatsapp, fechaHora } from "@/lib/formato";
import { cambiarEstado, eliminarCotizacion, guardarCotizacion, quitarItem } from "../../../acciones";

export const metadata = { title: "Cotización" };

export default async function DetalleCotizacion({ params, searchParams }: PageProps<"/admin/cotizaciones/[id]">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const { sb, yo } = await requerirPersonal();
  const { data: c } = await sb.from("cotizaciones").select("*, cotizacion_items(*)").eq("id", id).maybeSingle();
  if (!c) notFound();
  const items = [...(c.cotizacion_items as { id: string; tipo: string; descripcion: string; cantidad: number; precio_unitario: number | null; orden: number }[])].sort((a, b) => a.orden - b.orden);
  const sub = items.reduce((a, i) => a + i.cantidad * Number(i.precio_unitario ?? 0), 0);
  const total = sub * 1.15 + Number(c.envio ?? 0) - Number(c.descuento ?? 0);
  const conPrecios = items.length && items.every((i) => i.precio_unitario != null);
  const mensaje = [
    `Hola ${c.nombre.split(" ")[0]}, le saluda INGENIX. Esta es su cotización ${c.codigo}:`, "",
    ...items.map((i) => `• ${i.cantidad} × ${i.descripcion}${i.precio_unitario != null ? ` — ${dinero(i.cantidad * Number(i.precio_unitario))}` : ""}`), "",
    conPrecios ? `Subtotal: ${dinero(sub)}\nIVA 15 %: ${dinero(sub * 0.15)}${c.envio ? `\nEnvío: ${dinero(c.envio)}` : ""}${c.descuento ? `\nDescuento: −${dinero(c.descuento)}` : ""}\nTotal: ${dinero(total)}` : "Le confirmamos precios y plazos en breve.",
    "", "Quedamos atentos.",
  ].join("\n");
  return (
    <>
      <Encabezado titulo={c.codigo} volver={{ href: "/admin/cotizaciones", texto: "Cotizaciones" }}>
        <Estado e={c.estado} />
        <a className="cta cta--small t-button" href={enlaceWhatsapp(c.telefono.replace(/^0/, "593"), mensaje)} target="_blank" rel="noopener">Enviar por WhatsApp</a>
      </Encabezado>
      <Avisos sp={sp} />
      <div className="adm-dos">
        <div className="adm-tarjeta">
          <p className="t-title">{c.nombre}</p>
          {c.empresa && <p className="t-body">{c.empresa}</p>}
          <p className="t-body-s"><a className="link" href={`tel:${c.telefono}`}>{c.telefono}</a>{c.email && <> · <a className="link" href={`mailto:${c.email}`}>{c.email}</a></>}</p>
          <p className="t-body-s soft">{[c.ciudad, c.provincia].filter(Boolean).join(", ")} · Recibida {fechaHora(c.recibido_en)} · Origen: {c.origen}</p>
          {c.comentarios && <p className="t-body" style={{ whiteSpace: "pre-wrap" }}>“{c.comentarios}”</p>}
        </div>
        <div className="adm-sec">
          <p className="t-label">Cambiar estado</p>
          <div className="adm-botones">{ESTADOS_COT.map((e) => (
            <form key={e.valor} action={cambiarEstado.bind(null, c.id, e.valor)}>
              <button className={`cta cta--small t-button ${c.estado === e.valor ? "" : "cta--ghost"}`} aria-pressed={c.estado === e.valor} disabled={c.estado === e.valor}>{e.texto}</button>
            </form>
          ))}</div>
          <p className="t-caption soft">Marque «Vendida» cuando el cliente confirme: el valor entra en las ventas del mes.</p>
        </div>
      </div>
      <Seccion titulo="Ítems y precios" descripcion="Ponga el precio unitario sin IVA. Al guardar, puede enviar el resumen al cliente por WhatsApp.">
        <FormCotizacion accion={guardarCotizacion.bind(null, c.id)} quitar={quitarItem.bind(null, c.id)} items={items} envio={c.envio} descuento={c.descuento} notas={c.notas_internas} />
      </Seccion>
      {yo.rol === "admin" && (
        <form action={eliminarCotizacion.bind(null, c.id)}><button className="t-label link adm-error">Eliminar esta cotización</button></form>
      )}
    </>
  );
}
