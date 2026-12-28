import { Avisos, Encabezado, Seccion } from "@/components/admin/Piezas";
import { Coleccion } from "@/components/admin/Coleccion";
import { requerirPersonal } from "@/lib/admin";
import { dinero } from "@/lib/formato";

export const metadata = { title: "Productos" };

export default async function Productos({ searchParams }: PageProps<"/admin/productos">) {
  const sp = await searchParams;
  const cat = typeof sp.cat === "string" ? sp.cat : "";
  const { sb } = await requerirPersonal("admin");
  const [{ data: cats }, { data: prods }] = await Promise.all([
    sb.from("categorias").select("*").order("orden"),
    (() => { let q = sb.from("productos").select("*").order("orden"); if (cat) q = q.eq("categoria_id", cat); return q; })(),
  ]);
  const opciones = { categoria_id: (cats ?? []).map((c) => ({ valor: c.id, texto: c.nombre })) };
  return (
    <>
      <Encabezado titulo="Productos" />
      <Avisos sp={sp} />
      <form className="adm-filtros" action="/admin/productos">
        <label className="adm-field"><span className="t-label">Categoría</span>
          <select name="cat" defaultValue={cat}><option value="">Todas</option>{(cats ?? []).map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select></label>
        <button className="cta cta--small t-button">Filtrar</button>
      </form>
      <Seccion titulo={`Catálogo (${prods?.length ?? 0})`} descripcion="Precio opcional: si marca «Mostrar el precio», aparece en la web y se copia a la cotización.">
        <Coleccion entidad="productos" filas={prods ?? []} opciones={opciones} volverA="/admin/productos" textoNuevo="Agregar producto" nuevo={{ activo: true, categoria_id: cat || undefined }}
          titulo={(p) => <span className="t-body">{String(p.nombre)} <span className="soft">{String(p.referencia ?? "")}{p.mostrar_precio && p.precio != null ? ` · ${dinero(Number(p.precio))}` : ""}{p.activo ? "" : " · oculto"}</span></span>} />
      </Seccion>
      <Seccion titulo="Categorías">
        <Coleccion entidad="categorias" filas={cats ?? []} volverA="/admin/productos" textoNuevo="Agregar categoría" nuevo={{ activa: true }}
          titulo={(c) => <span className="t-body">{String(c.nombre)}{c.activa ? "" : <span className="soft"> · oculta</span>}</span>} />
      </Seccion>
    </>
  );
}
