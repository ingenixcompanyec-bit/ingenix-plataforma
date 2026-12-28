import type { Metadata } from "next";
import { CtaBand, Flecha, Hero, Intro, img } from "@/components/sitio/Piezas";
import { envios, sitio } from "@/lib/datos";
import { dinero } from "@/lib/formato";

export const metadata: Metadata = { title: "Envíos desde Ambato a todo el Ecuador", description: "Tiempos y costos de envío con Servientrega desde Ambato a las 24 provincias del Ecuador para paquetes de 2, 5 y 10 kg.", alternates: { canonical: "/envios" } };

export default async function Envios() {
  const [s, { zonas, tarifas }] = await Promise.all([sitio(), envios()]);
  const z5 = zonas.map((z) => ({ z, v: Number(tarifas.find((t) => t.zona_id === z.id)?.kg5 ?? 0) }));
  const max = Math.max(1, ...z5.map((x) => x.v));
  const tiempo = Object.fromEntries(zonas.map((z) => [z.id, z.tiempo]));
  const C = ["Provincia", "Ciudad de destino", "2 kg", "5 kg", "10 kg", "Tiempo estimado"];
  return (
    <>
      <Hero ruta={[["/", "Inicio"], ["/envios", "Envíos"]]} titulo="Envíos desde Ambato a todo el Ecuador" foto={img("almacen")} />
      <Intro lead="Despachamos repuestos y equipos con Servientrega desde nuestra base en Ambato hacia las 24 provincias. El costo del envío se suma a su cotización según el peso y el destino; le confirmamos el valor exacto antes de despachar." titulo="¿Su pedido es grande o pesado?">
        <p style={{ marginBottom: 18 }}>Para motores, bombas o pedidos de más de 10 kg cotizamos transporte de carga.</p>
        <Flecha href="/cotizacion">Incluya el envío en su cotización</Flecha>
      </Intro>
      <section style={{ paddingTop: "clamp(24px,4vw,48px)" }}><div className="wrap">
        <h2 style={{ marginBottom: 12 }}>Tiempos de entrega por zona</h2>
        <p className="lead" style={{ marginBottom: 36 }}>Costo de un paquete de 5 kg desde Ambato, IVA incluido.</p>
        <div className="zones">{z5.map(({ z, v }) => (
          <div className="zone" key={z.id}>
            <div className="zone-top"><b>{z.id}</b><span>{z.tiempo}</span></div>
            <div className="bar"><i style={{ width: `${((v / max) * 100).toFixed(1)}%` }} /></div>
            <div className="zone-bot"><small>{z.descripcion}</small><em>{dinero(v)}</em></div>
          </div>
        ))}</div>
      </div></section>
      <section className="panel-band"><div className="wrap">
        <h2 style={{ marginBottom: 28 }}>Costos por provincia</h2>
        <div className="scroll"><table className="ship stack">
          <thead><tr>{C.map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>{tarifas.map((t) => (
            <tr key={t.id}><td data-l={C[0]}><b>{t.provincia}</b></td><td data-l={C[1]}>{t.ciudad}</td><td className="n" data-l={C[2]}>{dinero(t.kg2)}</td><td className="n" data-l={C[3]}>{dinero(t.kg5)}</td><td className="n" data-l={C[4]}>{dinero(t.kg10)}</td><td data-l={C[5]}>{tiempo[t.zona_id]}</td></tr>
          ))}</tbody>
        </table></div>
        <p className="note" style={{ marginTop: 18 }}>{s.envios_fuente} Los tiempos son estimados a partir del rango de 24 a 72 horas laborables que indica Servientrega según el trayecto. Valores referenciales sujetos a cambios de la transportadora.</p>
      </div></section>
      <CtaBand sitio={s} titulo="¿Listo para pedir?" texto="Arme su cotización con los repuestos que necesita y le respondemos con el precio del producto y del envío a su ciudad." />
    </>
  );
}
