import Link from "next/link";
import { Avisos, Encabezado, Estado, Seccion } from "@/components/admin/Piezas";
import { requerirPersonal } from "@/lib/admin";
import { ESTADOS_COT, dinero, fechaHora } from "@/lib/formato";

export const metadata = { title: "Resumen" };
type Ind = { nuevas: number; en_proceso: number; vendidas_mes: number; monto_mes: number; recibidas_mes: number; mensajes_pendientes: number; productos: number };

export default async function Resumen({ searchParams }: PageProps<"/admin">) {
  const sp = await searchParams;
  const { sb, yo } = await requerirPersonal();
  const [{ data: ind }, { data: ultimas }, { data: estados }] = await Promise.all([
    sb.rpc("admin_indicadores"),
    sb.from("cotizaciones").select("id, codigo, nombre, empresa, estado, recibido_en, cotizacion_items(count)").order("recibido_en", { ascending: false }).limit(6),
    sb.from("cotizaciones").select("estado").gte("recibido_en", new Date(Date.now() - 90 * 864e5).toISOString()),
  ]);
  const i = (ind ?? {}) as Ind;
  const conteo = Object.fromEntries(ESTADOS_COT.map((e) => [e.valor, (estados ?? []).filter((x) => x.estado === e.valor).length]));
  const max = Math.max(1, ...Object.values(conteo));
  const tarjetas = [
    { t: "Cotizaciones nuevas", n: i.nuevas ?? 0, href: "/admin/cotizaciones?estado=nueva" },
    { t: "En proceso o cotizadas", n: i.en_proceso ?? 0, href: "/admin/cotizaciones?estado=en_proceso" },
    { t: "Ventas del mes", n: dinero(i.monto_mes ?? 0), sub: `${i.vendidas_mes ?? 0} vendidas`, href: "/admin/cotizaciones?estado=vendida" },
    { t: "Mensajes pendientes", n: i.mensajes_pendientes ?? 0, href: "/admin/mensajes" },
  ];
  return (
    <>
      <Encabezado titulo={`Hola, ${yo.nombre.split(" ")[0]}`}><Link className="cta cta--small t-button" href="/admin/cotizaciones/nueva">+ Registrar venta</Link></Encabezado>
      <Avisos sp={sp} />
      <div className="adm-stats">
        {tarjetas.map((t) => (
          <Link key={t.t} href={t.href} className="adm-stat"><span className="t-label soft">{t.t}</span><span className="adm-stat__n">{t.n}</span>{t.sub && <span className="t-caption soft">{t.sub}</span>}</Link>
        ))}
      </div>
      <div className="adm-dos">
        <Seccion titulo="Últimas cotizaciones">
          {ultimas?.length ? <ul className="adm-lista">{ultimas.map((c) => (
            <li key={c.id} className="adm-lista__fila">
              <span className="t-caption soft">{fechaHora(c.recibido_en)}</span>
              <Link className="t-body-s link" href={`/admin/cotizaciones/${c.id}`}><strong>{c.codigo}</strong> · {c.nombre}{c.empresa ? ` (${c.empresa})` : ""}</Link>
              <Estado e={c.estado} />
            </li>
          ))}</ul> : <p className="t-body-s soft">Todavía no llegan cotizaciones. Cuando un cliente envíe una desde la web, aparecerá aquí.</p>}
        </Seccion>
        <Seccion titulo="Embudo de ventas" descripcion="Cotizaciones recibidas en los últimos 90 días, por estado.">
          <div className="adm-embudo">{ESTADOS_COT.map((e) => (
            <div className="adm-embudo__fila" key={e.valor}>
              <span className="t-body-s">{e.texto}</span>
              <div className="adm-embudo__barra"><i style={{ width: `${(conteo[e.valor] / max) * 100}%`, opacity: e.valor === "perdida" ? 0.35 : 1 }} /></div>
              <strong className="t-body-s" style={{ textAlign: "right" }}>{conteo[e.valor]}</strong>
            </div>
          ))}</div>
        </Seccion>
      </div>
    </>
  );
}
