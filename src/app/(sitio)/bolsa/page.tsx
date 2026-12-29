import type { Metadata } from "next";
import { Bolsa } from "@/components/sitio/Tienda";
import { envios, sitio } from "@/lib/datos";
import { payphoneConfigurado } from "@/lib/payphone";

export const metadata: Metadata = { title: "Carrito de compras", robots: { index: false }, alternates: { canonical: "/bolsa" } };

export default async function PaginaBolsa({ searchParams }: PageProps<"/bolsa">) {
  const [s, e, sp] = await Promise.all([sitio(), envios(), searchParams]);
  return (
    <section className="bolsa-wrap">
      <div className="wrap">
        <h1 className="bolsa-titulo">Bolsa</h1>
        <Bolsa
          tarifas={e.tarifas.map((t) => ({ id: t.id, provincia: t.provincia, ciudad: t.ciudad, kg2: t.kg2, kg5: t.kg5, kg10: t.kg10 }))}
          iva={Number(s.iva_porcentaje ?? 15)} gratisDesde={s.envio_gratis_desde == null ? null : Number(s.envio_gratis_desde)}
          retiro={s.retiro_en_local ?? null} payphone={payphoneConfigurado()} activa={s.tienda_activa !== false}
          cancelado={sp.cancelado === "1"}
        />
      </div>
    </section>
  );
}
