import { Avisos, Encabezado, Seccion } from "@/components/admin/Piezas";
import { requerirPersonal } from "@/lib/admin";
import { guardarPrecios } from "../../acciones";

export const metadata = { title: "Precios y pesos" };

export default async function Precios({ searchParams }: PageProps<"/admin/precios">) {
  const sp = await searchParams;
  const cat = typeof sp.cat === "string" ? sp.cat : "";
  const { sb } = await requerirPersonal("admin");
  const [{ data: cats }, { data: prods }] = await Promise.all([
    sb.from("categorias").select("id, nombre").order("orden"),
    (() => { let q = sb.from("productos").select("id, nombre, referencia, marca, precio, mostrar_precio, peso_kg, categoria_id").order("orden"); if (cat) q = q.eq("categoria_id", cat); return q; })(),
  ]);
  const volver = `/admin/precios${cat ? `?cat=${cat}` : ""}`;
  return (
    <>
      <Encabezado titulo="Precios y pesos" />
      <Avisos sp={sp} />
      <form className="adm-filtros" action="/admin/precios">
        <label className="adm-field"><span className="t-label">Categoría</span>
          <select name="cat" defaultValue={cat}><option value="">Todas</option>{(cats ?? []).map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select></label>
        <button className="cta cta--small t-button">Filtrar</button>
      </form>
      <Seccion titulo={`Edición rápida (${prods?.length ?? 0})`} descripcion="Precio sin IVA en USD. «En venta» publica el precio y permite comprarlo en línea; sin precio, el producto queda solo para cotizar.">
        <form action={guardarPrecios}>
          <input type="hidden" name="volver" value={volver} />
          <div className="adm-tabla-wrap"><table className="adm-tabla adm-precios">
            <thead><tr><th>Producto</th><th>Precio sin IVA</th><th>Peso (kg)</th><th>En venta</th></tr></thead>
            <tbody>{(prods ?? []).map((p) => (
              <tr key={p.id}>
                <td><input type="hidden" name="id" value={p.id} /><strong>{p.referencia ?? p.nombre}</strong><br /><span className="t-caption soft">{[p.nombre, p.marca].filter(Boolean).join(" · ")}</span></td>
                <td><input name={`precio_${p.id}`} inputMode="decimal" defaultValue={p.precio ?? ""} placeholder="—" aria-label={`Precio de ${p.referencia ?? p.nombre}`} /></td>
                <td><input name={`peso_${p.id}`} inputMode="decimal" defaultValue={p.peso_kg ?? ""} placeholder="0,5" aria-label={`Peso de ${p.referencia ?? p.nombre}`} /></td>
                <td><input type="checkbox" name={`mostrar_${p.id}`} defaultChecked={p.mostrar_precio} aria-label={`Vender ${p.referencia ?? p.nombre} en línea`} /></td>
              </tr>
            ))}</tbody>
          </table></div>
          <p><button className="cta t-button">Guardar todos los cambios</button></p>
        </form>
      </Seccion>
    </>
  );
}
