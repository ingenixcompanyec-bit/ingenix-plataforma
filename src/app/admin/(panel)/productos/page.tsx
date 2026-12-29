import { Avisos, Encabezado, Seccion } from "@/components/admin/Piezas";
import { Coleccion } from "@/components/admin/Coleccion";
import { requerirPersonal } from "@/lib/admin";
import { dinero } from "@/lib/formato";
import { TIPOS } from "@/lib/tipos";

export const metadata = { title: "Productos" };

export default async function Productos({ searchParams }: PageProps<"/admin/productos">) {
  const sp = await searchParams;
  const cat = typeof sp.cat === "string" ? sp.cat : "";
  const { sb } = await requerirPersonal("admin");
  const [{ data: cats }, { data: prods }, { data: lins }, { data: alis }] = await Promise.all([
    sb.from("categorias").select("*").order("orden"),
    (() => { let q = sb.from("productos").select("*").order("orden"); if (cat) q = q.eq("categoria_id", cat); return q; })(),
    sb.from("lineas").select("*").order("orden"),
    sb.from("aliados").select("nombre").eq("tipo", "marca").order("nombre"),
  ]);
  const nomLinea = (id: unknown) => (lins ?? []).find((l) => l.id === id)?.nombre ?? "sin línea";
  // Marca: una sola por producto. Lista = marcas del muro + las que ya usa algún producto.
  const marcas = Array.from(new Set([...(alis ?? []).map((a) => String(a.nombre)), ...(prods ?? []).map((p) => p.marca).filter(Boolean).map(String)])).sort((a, b) => a.localeCompare(b, "es"));
  const opciones = { categoria_id: (cats ?? []).map((c) => ({ valor: c.id, texto: c.nombre })), marca: marcas.map((m) => ({ valor: m, texto: m })),
    tipo: Object.entries(TIPOS).flatMap(([c, ts]) => ts.map((t) => ({ valor: t.id, texto: `${({ bandas: "Banda", rodamientos: "Rodamiento", filtros: "Filtro industrial", "filtros-automotrices": "Filtro automotriz" } as Record<string, string>)[c] ?? c}: ${t.nombre}` }))) };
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
      <Seccion titulo="Categorías" descripcion="Cada categoría pertenece a una línea (Industrial, Automotriz, Eléctrica, Filtración o Lubricación).">
        <Coleccion entidad="categorias" filas={cats ?? []} opciones={{ linea_id: (lins ?? []).map((l) => ({ valor: l.id, texto: l.nombre })) }} volverA="/admin/productos" textoNuevo="Agregar categoría" nuevo={{ activa: true }}
          titulo={(c) => <span className="t-body">{String(c.nombre)} <span className="soft">· {nomLinea(c.linea_id)}{c.activa ? "" : " · oculta"}</span></span>} />
      </Seccion>
      <Seccion titulo="Líneas de producto" descripcion="Las grandes divisiones del catálogo. Cada una tiene su propia página.">
        <Coleccion entidad="lineas" filas={lins ?? []} volverA="/admin/productos" textoNuevo="Agregar línea" nuevo={{ activa: true }}
          titulo={(l) => <span className="t-body">{String(l.nombre)}{l.activa ? "" : <span className="soft"> · oculta</span>}</span>} />
      </Seccion>
    </>
  );
}
