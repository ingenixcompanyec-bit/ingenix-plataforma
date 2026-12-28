"use client";
import { useActionState } from "react";
import { Encabezado } from "@/components/admin/Piezas";
import { Enviar } from "@/components/admin/Formulario";
import { crearCotizacion } from "../../../acciones";

export default function NuevaCotizacion() {
  const [estado, accion] = useActionState(crearCotizacion, null);
  return (
    <>
      <Encabezado titulo="Registrar venta o cotización" volver={{ href: "/admin/cotizaciones", texto: "Cotizaciones" }} />
      <p className="t-body-s soft">Para pedidos que llegan por teléfono, WhatsApp o en persona. Después podrá agregar los ítems y precios.</p>
      <form action={accion} className="adm-form">
        <label className="adm-field"><span className="t-label">Nombre del cliente *</span><input name="nombre" required /></label>
        <label className="adm-field"><span className="t-label">Teléfono *</span><input name="telefono" required /></label>
        <label className="adm-field"><span className="t-label">Empresa</span><input name="empresa" /></label>
        <label className="adm-field"><span className="t-label">Ciudad</span><input name="ciudad" /></label>
        <label className="adm-field"><span className="t-label">Correo</span><input name="email" type="email" /></label>
        <label className="adm-field"><span className="t-label">Llegó por</span>
          <select name="origen" defaultValue="whatsapp"><option value="whatsapp">WhatsApp</option><option value="telefono">Teléfono</option><option value="panel">En persona / otro</option></select></label>
        <label className="adm-field adm-field--full"><span className="t-label">Qué necesita</span><textarea name="comentarios" rows={3} /></label>
        <div className="adm-form__acciones"><Enviar texto="Crear" />{estado && !estado.ok && <p className="t-body-s adm-error" role="alert">{estado.mensaje}</p>}</div>
      </form>
    </>
  );
}
