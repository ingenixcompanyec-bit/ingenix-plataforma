import { Avisos, Encabezado, Seccion } from "@/components/admin/Piezas";
import { Coleccion } from "@/components/admin/Coleccion";
import { requerirPersonal } from "@/lib/admin";

export const metadata = { title: "Marcas y clientes" };
const TIPOS = [{ valor: "marca", texto: "Marcas que representamos" }, { valor: "cliente", texto: "Empresas que confían en nosotros" }];

export default async function Marcas({ searchParams }: PageProps<"/admin/marcas">) {
  const sp = await searchParams;
  const { sb } = await requerirPersonal("admin");
  const { data } = await sb.from("aliados").select("*").order("orden");
  const filas = data ?? [];
  const titulo = (a: Record<string, unknown>) => (
    <span className="t-body adm-aliado">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {a.logo_url ? <img src={String(a.logo_url)} alt="" /> : <span className="adm-aliado__vacio">Sin logo</span>}
      {String(a.nombre)} <span className="soft">· {a.activo ? "Visible" : "Oculto"}</span>
    </span>
  );
  return (
    <>
      <Encabezado titulo="Marcas y clientes" />
      <Avisos sp={sp} />
      <Seccion titulo="Marcas que representamos" descripcion="Suba el logo, marque «Visible en el sitio» y aparecerá en la página Marcas y clientes. Use solo marcas que realmente distribuye o representa.">
        <Coleccion entidad="aliados" filas={filas.filter((a) => a.tipo === "marca")} volverA="/admin/marcas" textoNuevo="Agregar marca" opciones={{ tipo: TIPOS }} titulo={titulo} />
      </Seccion>
      <Seccion titulo="Empresas que confían en nosotros" descripcion="Clientes e instituciones con las que trabaja. Antes de publicar un logo, confirme que la empresa está de acuerdo.">
        <Coleccion entidad="aliados" filas={filas.filter((a) => a.tipo === "cliente")} volverA="/admin/marcas" textoNuevo="Agregar empresa" opciones={{ tipo: TIPOS }} titulo={titulo} />
      </Seccion>
    </>
  );
}
