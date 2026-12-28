import type { Metadata } from "next";
import { FormContacto } from "@/components/sitio/Formularios";
import { Cobertura, Hero, img } from "@/components/sitio/Piezas";
import { categorias, servicios, sitio } from "@/lib/datos";

export const metadata: Metadata = { title: "Contacto", description: "Hable con un ingeniero de INGENIX en Ambato: mantenimiento predictivo y repuestos industriales.", alternates: { canonical: "/contacto" } };

export default async function Contacto() {
  const [s, sv, cs] = await Promise.all([sitio(), servicios(), categorias()]);
  const filas: [string, string | null][] = [["Teléfono y WhatsApp", s.telefono], ["Correo", s.email], ["Dirección", s.direccion], ["Horario", s.horario]];
  return (
    <>
      <Hero ruta={[["/", "Inicio"], ["/contacto", "Contacto"]]} titulo="Hablemos de sus equipos" foto={img("control")} />
      <section style={{ paddingTop: "clamp(28px,4vw,48px)" }}><div className="wrap contact">
        <div className="cinfo">
          {filas.filter(([, v]) => v).map(([k, v]) => <div key={k}><small>{k}</small><b>{v}</b></div>)}
          {s.datos_de_ejemplo && <p className="note">Datos de contacto de ejemplo.</p>}
        </div>
        <FormContacto intereses={[...sv.map((x) => x.nombre), ...cs.map((c) => c.nombre)]} contacto={{ telefono: s.telefono, email: s.email, whatsapp_numero: s.whatsapp_numero }} />
      </div></section>
      <Cobertura sitio={s} />
    </>
  );
}
