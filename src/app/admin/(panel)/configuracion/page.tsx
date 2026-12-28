import { Avisos, Encabezado, Seccion } from "@/components/admin/Piezas";
import { Formulario } from "@/components/admin/Formulario";
import { requerirPersonal } from "@/lib/admin";
import { ENTIDADES } from "../../entidades";
import { guardar } from "../../acciones";

export const metadata = { title: "Contenido y contacto" };

export default async function Configuracion({ searchParams }: PageProps<"/admin/configuracion">) {
  const sp = await searchParams;
  const { sb } = await requerirPersonal("admin");
  const { data: sitio } = await sb.from("configuracion_sitio").select("*").eq("id", 1).single();
  return (
    <>
      <Encabezado titulo="Contenido y contacto" />
      <Avisos sp={sp} />
      <p className="t-body-s soft">Los cambios se publican en el sitio en segundos. No publique información que no pueda verificar (certificaciones, clientes, testimonios).</p>
      <Seccion titulo="Datos de contacto, portada y textos de la empresa">
        <Formulario accion={guardar.bind(null, "sitio", null)} campos={ENTIDADES.sitio.campos} valores={sitio ?? {}} />
      </Seccion>
      <Seccion titulo="Tienda y pagos" descripcion="El pago con tarjeta usa Payphone: se activa cuando las variables PAYPHONE_TOKEN y PAYPHONE_STORE_ID están configuradas en Vercel.">
        <Formulario accion={guardar.bind(null, "tienda", null)} campos={ENTIDADES.tienda.campos} valores={sitio ?? {}} />
      </Seccion>
    </>
  );
}
