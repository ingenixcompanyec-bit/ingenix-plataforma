import "server-only";
import { cache } from "react";
import { conBaseDeDatos } from "@/lib/env";
import { supabasePublico } from "@/lib/supabase/server";
import semilla from "./semilla.json";

/* Tipos del contenido público */
export type Item = { t: string; d: string; img?: string };
export type Sitio = {
  nombre_comercial: string; telefono: string | null; whatsapp_numero: string | null; email: string | null;
  direccion: string | null; horario: string | null; redes: Record<string, string>; datos_de_ejemplo: boolean;
  hero_titulo: string | null; hero_texto: string | null; hero_imagen_url: string | null;
  mision: string | null; vision: string | null; cobertura: { n: string; d: string }[];
  ventajas: Item[]; valores: Item[]; envios_fuente: string | null;
};
export type Servicio = {
  id: string; nombre: string; corto: string | null; titulo: string | null; intro: string | null; imagen_url: string | null;
  aplica: string[]; entrega: string[]; normas: string[]; beneficios: Item[]; orden: number;
};
export type Categoria = { id: string; nombre: string; imagen_url: string | null; orden: number };
export type Producto = {
  id: string; categoria_id: string; nombre: string; referencia: string | null; aplicacion: string | null;
  especificacion: string | null; marca: string | null; imagen_url: string | null; precio: number | null; mostrar_precio: boolean; destacado: boolean;
  /** Ficha técnica: [{ s: sección, f: [[símbolo, propiedad, valor, unidad]] }] */
  especificaciones?: { s: string; f: [string, string, string, string][] }[]; equivalencias?: string[]; aplicaciones?: string[]; ficha_url?: string | null;
};
export type Zona = { id: string; tiempo: string; descripcion: string | null; orden: number };
export type Aliado = { id: string; tipo: "marca" | "cliente"; nombre: string; logo_url: string | null; enlace: string | null; descripcion: string | null; orden: number };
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
export const productos = cache(async () => {
  const d = await leer<Producto>("productos", "orden", "activo");
  return d.length ? d : (semilla.productos as Producto[]);
});
export const envios = cache(async () => {
  const [z, t] = await Promise.all([leer<Zona>("zonas_envio", "orden"), leer<Tarifa>("tarifas_envio", "orden")]);
  return { zonas: z.length ? z : (semilla.zonas as Zona[]), tarifas: t.length ? t : (semilla.tarifas as Tarifa[]) };
});
export const producto = async (id: string) => (await productos()).find((p) => p.id === id) ?? null;
export const servicio = async (id: string) => (await servicios()).find((s) => s.id === id) ?? null;
/** Marcas y clientes visibles. Sin base de datos, la página muestra los espacios vacíos. */
export const aliados = cache(async () => {
  const d = await leer<Aliado>("aliados", "orden", "activo");
  return { marcas: d.filter((a) => a.tipo === "marca"), clientes: d.filter((a) => a.tipo === "cliente") };
});
