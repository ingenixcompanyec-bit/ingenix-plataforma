import type { Metadata } from "next";
import { Cotizacion } from "@/components/sitio/Formularios";
import { Hero, img } from "@/components/sitio/Piezas";
import { sitio } from "@/lib/datos";

export const metadata: Metadata = { title: "Cotización", robots: { index: false }, alternates: { canonical: "/cotizacion" } };

export default async function PaginaCotizacion() {
  const s = await sitio();
  return (
    <>
      <Hero ruta={[["/", "Inicio"], ["/cotizacion", "Cotización"]]} titulo="Su cotización" foto={img("banner-repuestos")} />
      <section style={{ paddingTop: "clamp(28px,4vw,48px)" }}>
        <Cotizacion provincias={s.cobertura.map((c) => c.n)} contacto={{ telefono: s.telefono, email: s.email, whatsapp_numero: s.whatsapp_numero }} />
      </section>
    </>
  );
}
