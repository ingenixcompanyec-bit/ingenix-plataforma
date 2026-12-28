import { Encabezado, Seccion } from "@/components/admin/Piezas";
import { requerirPersonal } from "@/lib/admin";
import { fechaHora } from "@/lib/formato";

export const metadata = { title: "Actividad" };
const SECCION: Record<string, string> = { cotizaciones: "Cotizaciones", mensajes_contacto: "Mensajes", productos: "Productos", categorias: "Categorías", servicios: "Servicios", zonas_envio: "Zonas de envío", tarifas_envio: "Tarifas de envío", configuracion_sitio: "Contenido", administradores: "Usuarios" };

export default async function Actividad() {
  const { sb } = await requerirPersonal("admin");
  const [{ data: registro }, { data: errores }] = await Promise.all([
    sb.from("registro_actividad").select("fecha, usuario_email, tabla, accion").order("fecha", { ascending: false }).limit(150),
    sb.from("registro_errores").select("*").order("fecha", { ascending: false }).limit(30),
  ]);
  return (
    <>
      <Encabezado titulo="Actividad" />
      <Seccion titulo="Quién cambió qué y cuándo" descripcion="Últimos 150 cambios. «Sitio web» son solicitudes enviadas por clientes.">
        <div className="adm-tabla-wrap"><table className="adm-tabla">
          <thead><tr><th>Fecha</th><th>Usuario</th><th>Sección</th><th>Acción</th></tr></thead>
          <tbody>{(registro ?? []).map((r, i) => (
            <tr key={i}><td>{fechaHora(r.fecha)}</td><td>{r.usuario_email ?? <span className="soft">Sitio web</span>}</td><td>{SECCION[r.tabla] ?? r.tabla}</td>
              <td>{({ insert: "creó", update: "modificó", delete: "eliminó" } as Record<string, string>)[r.accion] ?? r.accion}</td></tr>
          ))}</tbody>
        </table></div>
      </Seccion>
      <Seccion titulo="Errores recientes">
        {errores?.length ? <ul className="adm-lista">{errores.map((e) => (
          <li key={e.id} className="adm-lista__fila"><span className="t-label">{fechaHora(e.fecha)}</span><span className="t-body-s">{e.origen}: {e.mensaje}</span></li>
        ))}</ul> : <p className="t-body-s soft">Sin errores.</p>}
      </Seccion>
    </>
  );
}
