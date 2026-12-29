import type { Metadata } from "next";
import { Flecha, Hero, Lead } from "@/components/sitio/Piezas";
import { Politica } from "@/components/sitio/Politica";
import { envios } from "@/lib/datos";
import { dinero } from "@/lib/formato";

export const metadata: Metadata = { title: "Envíos y devoluciones", description: "Política de envíos y devoluciones de INGENIX. Tiempos y costos de envío con Servientrega desde Ambato a las 24 provincias del Ecuador para paquetes de 2, 5 y 10 kg.", alternates: { canonical: "/envios" } };

export default async function Envios() {
  const { zonas, tarifas } = await envios();
  const z5 = zonas.map((z) => ({ z, v: Number(tarifas.find((t) => t.zona_id === z.id)?.kg5 ?? 0) }));
  const max = Math.max(1, ...z5.map((x) => x.v));
  return (
    <>
      <Hero ruta={[["/", "Inicio"], ["/envios", "Envíos"]]} titulo="Envíos a todo el Ecuador" />
      <Lead texto="Despachamos desde Ambato con Servientrega a las 24 provincias. Devoluciones en 15 días.">
        <Flecha href="#politica">Leer la política de envíos y devoluciones</Flecha>
      </Lead>
      <section id="zonas" style={{ paddingTop: "clamp(24px,4vw,48px)" }}><div className="wrap">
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
      <Politica />
    </>
  );
}
