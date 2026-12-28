import { Avisos, Encabezado, Seccion } from "@/components/admin/Piezas";
import { Coleccion } from "@/components/admin/Coleccion";
import { requerirPersonal } from "@/lib/admin";
import { dinero } from "@/lib/formato";

export const metadata = { title: "Envíos" };

export default async function Envios({ searchParams }: PageProps<"/admin/envios">) {
  const sp = await searchParams;
  const { sb } = await requerirPersonal("admin");
  const [{ data: zonas }, { data: tarifas }] = await Promise.all([sb.from("zonas_envio").select("*").order("orden"), sb.from("tarifas_envio").select("*").order("orden")]);
  return (
    <>
      <Encabezado titulo="Envíos" />
      <Avisos sp={sp} />
      <Seccion titulo="Zonas y tiempos de entrega">
        <Coleccion entidad="zonas" filas={zonas ?? []} volverA="/admin/envios" textoNuevo="Agregar zona"
          titulo={(z) => <span className="t-body">{String(z.id)} <span className="soft">· {String(z.tiempo)}</span></span>} />
      </Seccion>
      <Seccion titulo="Tarifas por provincia" descripcion="Valores con IVA desde Ambato. Actualícelos cuando Servientrega cambie sus precios.">
        <Coleccion entidad="tarifas" filas={tarifas ?? []} volverA="/admin/envios" textoNuevo="Agregar provincia" opciones={{ zona_id: (zonas ?? []).map((z) => ({ valor: z.id, texto: z.id })) }}
          titulo={(t) => <span className="t-body">{String(t.provincia)} <span className="soft">· {String(t.ciudad)} · {dinero(Number(t.kg2))} / {dinero(Number(t.kg5))} / {dinero(Number(t.kg10))}</span></span>} />
      </Seccion>
    </>
  );
}
