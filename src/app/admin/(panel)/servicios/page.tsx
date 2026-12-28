import { Avisos, Encabezado } from "@/components/admin/Piezas";
import { Coleccion } from "@/components/admin/Coleccion";
import { requerirPersonal } from "@/lib/admin";

export const metadata = { title: "Servicios" };

export default async function Servicios({ searchParams }: PageProps<"/admin/servicios">) {
  const sp = await searchParams;
  const { sb } = await requerirPersonal("admin");
  const { data } = await sb.from("servicios").select("*").order("orden");
  return (
    <>
      <Encabezado titulo="Servicios" />
      <Avisos sp={sp} />
      <p className="t-body-s soft">Cada servicio tiene su propia página en la web (/servicios/identificador).</p>
      <Coleccion entidad="servicios" filas={data ?? []} volverA="/admin/servicios" textoNuevo="Agregar servicio" nuevo={{ activo: true, beneficios: [] }}
        titulo={(s) => <span className="t-body">{String(s.nombre)}{s.activo ? "" : <span className="soft"> · oculto</span>}</span>} />
    </>
  );
}
