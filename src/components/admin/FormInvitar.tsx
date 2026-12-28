"use client";
import { useActionState } from "react";
import { invitarUsuario } from "@/app/admin/acciones";
import { Enviar } from "./Formulario";

export function FormInvitar() {
  const [estado, accion] = useActionState(invitarUsuario, null);
  return (
    <form action={accion} className="adm-form">
      <label className="adm-field"><span className="t-label">Nombre *</span><input name="nombre" required /></label>
      <label className="adm-field"><span className="t-label">Correo *</span><input name="email" type="email" required /></label>
      <label className="adm-field"><span className="t-label">Rol</span>
        <select name="rol" defaultValue="ventas"><option value="ventas">Ventas (cotizaciones y mensajes)</option><option value="admin">Administración (todo)</option></select></label>
      <div className="adm-form__acciones"><Enviar texto="Enviar invitación" />{estado && <p className={`t-body-s ${estado.ok ? "adm-ok" : "adm-error"}`} role="status">{estado.mensaje}</p>}</div>
    </form>
  );
}
