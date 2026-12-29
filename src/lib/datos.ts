import "server-only";
import { cache } from "react";
import { conBaseDeDatos } from "@/lib/env";
import { supabasePublico } from "@/lib/supabase/server";
export { urlProducto, urlLinea } from "./urls";
import semilla from "./semilla.json";

/* Tipos del contenido público */
export type Item = { t: string; d: string; img?: string };
export type Sitio = {
  nombre_comercial: string; telefono: string | null; whatsapp_numero: string | null; email: string | null;
  direccion: string | null; horario: string | null; redes: Record<string, string>; datos_de_ejemplo: boolean;
  hero_titulo: string | null; hero_texto: string | null; hero_imagen_url: string | null;
  mision: string | null; vision: string | null; cobertura: { n: string; d: string }[];
  ventajas: Item[]; valores: Item[]; envios_fuente: string | null;
  tienda_activa?: boolean; iva_porcentaje?: number; envio_gratis_desde?: number | null; retiro_en_local?: string | null; datos_transferencia?: string | null;
};
export type Servicio = {
  id: string; nombre: string; corto: string | null; titulo: string | null; intro: string | null; imagen_url: string | null;
  aplica: string[]; entrega: string[]; normas: string[]; beneficios: Item[]; orden: number;
};
export type Categoria = { id: string; nombre: string; imagen_url: string | null; orden: number; linea_id?: string | null; descripcion?: string | null };
export type Linea = { id: string; nombre: string; descripcion: string | null; imagen_url: string | null; orden: number };
export type Producto = {
  id: string; categoria_id: string; nombre: string; referencia: string | null; aplicacion: string | null;
  especificacion: string | null; marca: string | null; imagen_url: string | null; precio: number | null; mostrar_precio: boolean; destacado: boolean;
  peso_kg?: number | null; tipo?: string | null;
  /** Ficha técnica: [{ s: sección, f: [[símbolo, propiedad, valor, unidad]] }] */
  especificaciones?: { s: string; f: [string, string, string, string][] }[]; equivalencias?: string[]; aplicaciones?: string[]; ficha_url?: string | null; esquema_url?: string | null; slug?: string;
};
export type Zona = { id: string; tiempo: string; descripcion: string | null; orden: number };
export type Aliado = { id: string; tipo: "marca" | "cliente"; nombre: string; logo_url: string | null; enlace: string | null; descripcion: string | null; orden: number; grupo?: string | null; categorias?: string[] | null };
export type Tarifa = { id: string; provincia: string; ciudad: string; kg2: number; kg5: number; kg10: number; zona_id: string };

/**
 * Lee de Supabase; si la base aún no está configurada (o falla), usa el contenido inicial
 * empaquetado para que el sitio nunca quede en blanco.
 */
async function leer<T>(tabla: string, orden: string, filtro?: string): Promise<T[]> {
  if (!conBaseDeDatos()) return [];
  let q = supabasePublico().from(tabla).select("*").order(orden);
  if (filtro) q = q.eq(filtro, true);
  const { data, error } = await q;
  if (error) { console.error(`[datos] ${tabla}: ${error.message}`); return []; }
  return (data ?? []) as T[];
}

export const sitio = cache(async (): Promise<Sitio> => {
  if (conBaseDeDatos()) {
    const { data } = await supabasePublico().from("configuracion_sitio").select("*").eq("id", 1).maybeSingle();
    if (data) return data as Sitio;
  }
  return semilla.sitio as Sitio;
});
export const servicios = cache(async () => {
  const d = await leer<Servicio>("servicios", "orden", "activo");
  return d.length ? d : (semilla.servicios as Servicio[]);
});
export const categorias = cache(async () => {
  const d = await leer<Categoria>("categorias", "orden", "activa");
  return d.length ? d : (semilla.categorias as Categoria[]);
});
const aSlug = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** Agrega a cada producto su dirección amigable: /productos/rodamientos/6205-2rs (o el id si la referencia se repite). */
function conUrl(lista: Producto[]): Producto[] {
  const cuenta = new Map<string, number>();
  for (const p of lista) { const k = `${p.categoria_id}/${aSlug(p.referencia || p.nombre)}`; cuenta.set(k, (cuenta.get(k) ?? 0) + 1); }
  return lista.map((p) => {
    const s = aSlug(p.referencia || p.nombre);
    return { ...p, slug: s && cuenta.get(`${p.categoria_id}/${s}`) === 1 ? s : p.id };
  });
}
export const productos = cache(async () => {
  const d = await leer<Producto>("productos", "orden", "activo");
  return conUrl(d.length ? d : (semilla.productos as unknown as Producto[]));
});
export const envios = cache(async () => {
  const [z, t] = await Promise.all([leer<Zona>("zonas_envio", "orden"), leer<Tarifa>("tarifas_envio", "orden")]);
  return { zonas: z.length ? z : (semilla.zonas as Zona[]), tarifas: t.length ? t : (semilla.tarifas as Tarifa[]) };
});
export const producto = async (cat: string, item: string) => (await productos()).find((p) => p.categoria_id === cat && (p.slug === item || p.id === item)) ?? null;
export const lineas = cache(async () => {
  const d = await leer<Linea>("lineas", "orden", "activa");
  return d.length ? d : ((semilla as unknown as { lineas: Linea[] }).lineas ?? []);
});
export const linea = async (id: string) => (await lineas()).find((l) => l.id === id) ?? null;
export const categoria = async (id: string) => (await categorias()).find((c) => c.id === id) ?? null;
export const servicio = async (id: string) => (await servicios()).find((s) => s.id === id) ?? null;
/** Marcas y clientes visibles. Sin base de datos, la página muestra los espacios vacíos. */
export const aliados = cache(async () => {
  const d = conBaseDeDatos() ? await leer<Aliado>("aliados", "orden", "activo")
    : ((semilla as { aliados?: (Aliado & { activo?: boolean })[] }).aliados ?? []).filter((a) => a.activo !== false).sort((x, y) => x.orden - y.orden);
  return { marcas: d.filter((a) => a.tipo === "marca"), clientes: d.filter((a) => a.tipo === "cliente") };
});
const norm = (t: string) => t.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
/** Marca de un producto (por nombre, sin importar mayúsculas ni signos) y marcas que se ofrecen en su categoría. */
export const marcasDeProducto = async (marca: string | null, categoriaId: string) => {
  const { marcas } = await aliados();
  const propia = marca ? marcas.find((a) => norm(a.nombre) === norm(marca) || norm(a.nombre).startsWith(norm(marca))) ?? null : null;
  const otras = marcas.filter((a) => (a.categorias ?? []).includes(categoriaId) && a.id !== propia?.id);
  return { propia, otras };
};
