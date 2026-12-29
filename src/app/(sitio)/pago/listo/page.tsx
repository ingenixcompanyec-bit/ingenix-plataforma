import type { Metadata } from "next";
import Link from "next/link";
import { VaciarBolsa } from "@/components/sitio/Tienda";
import { sitio } from "@/lib/datos";
import { enlaceWhatsapp } from "@/lib/formato";

export const metadata: Metadata = { title: "Pedido recibido", robots: { index: false } };

/** Pedido por transferencia: muestra los datos bancarios configurados en el panel. */
export default async function PedidoListo({ searchParams }: PageProps<"/pago/listo">) {
  const [sp, s] = await Promise.all([searchParams, sitio()]);
  const codigo = typeof sp.pedido === "string" && /^PED-\d{4}-\d{4,}$/.test(sp.pedido) ? sp.pedido : null;
  return (
    <section className="pago-res">
      <VaciarBolsa />
      <div className="wrap narrow">
        <div className="pago-icono ok" aria-hidden="true">✓</div>
        <h1>Recibimos su pedido</h1>
        <p>{codigo ? <>Su número de pedido es <strong>{codigo}</strong>. </> : null}Para despacharlo, transfiera el total a esta cuenta y envíenos el comprobante:</p>
        <div className="banco">{(!s.datos_de_ejemplo && s.datos_transferencia) || "Los datos bancarios se los enviamos por correo."}</div>
        <div className="row">
          {s.whatsapp_numero && <a className="btn" href={enlaceWhatsapp(s.whatsapp_numero, `Hola INGENIX, adjunto el comprobante del pedido ${codigo ?? ""}`)} target="_blank" rel="noopener">Enviar comprobante por WhatsApp</a>}
          <Link className="btn ghost" href="/productos">Seguir comprando</Link>
        </div>
        <p className="note">Reservamos su pedido por 48 horas. El precio y el envío ya incluyen el IVA calculado en su compra.</p>
      </div>
    </section>
  );
}
