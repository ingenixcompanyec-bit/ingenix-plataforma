"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { leerCampos, mensajeBD, requerirPersonal } from "@/lib/admin";
import { supabaseServicio, supabaseServidor } from "@/lib/supabase/server";
import { env } from "@/lib/env";
import { ESTADOS_COT, ESTADOS_PED } from "@/lib/formato";
import { ENTIDADES, type NombreEntidad } from "./entidades";

export type Resultado = { ok: boolean; mensaje: string } | null;
const ok = (mensaje = "Cambios guardados.") => ({ ok: true, mensaje });
const fallo = (e: unknown) => ({ ok: false, mensaje: mensajeBD(e instanceof Error ? e.message : String(e)) });

/** Regenera el sitio público (ISR) y el panel. */
function regenerar() {
  revalidatePath("/", "layout");
}

/* ---------- CRUD genérico (cada tabla protegida además por RLS) ---------- */
export async function guardar(entidad: NombreEntidad, id: string | null, _prev: Resultado, fd: FormData): Promise<Resultado> {
  const def = ENTIDADES[entidad];
  if (!def) return { ok: false, mensaje: "Sección desconocida" };
  try {
    const { sb } = await requerirPersonal(def.rol);
    const datos = leerCampos(fd, def.campos);
    if ("id" in datos && typeof datos.id === "string" && entidad !== "zonas") {
      datos.id = datos.id.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    }
    const unico = "unico" in def && def.unico;
    const q = unico ? sb.from(def.tabla).update(datos).eq("id", 1)
      : id ? sb.from(def.tabla).update(datos).eq("id", id) : sb.from(def.tabla).insert(datos);
    const { error } = await q;
    if (error) throw new Error(error.message);
    regenerar();
    return ok(id || unico ? "Cambios guardados. Ya se ven en el sitio." : "Registro creado.");
  } catch (e) { return fallo(e); }
}

export async function eliminar(entidad: NombreEntidad, id: string, volverA: string) {
  const def = ENTIDADES[entidad];
  const { sb } = await requerirPersonal(def.rol);
  const { error } = await sb.from(def.tabla).delete().eq("id", id);
  if (error) redirect(`${volverA}?error=${encodeURIComponent(mensajeBD(error.message))}`);
  regenerar();
  redirect(`${volverA}?ok=${encodeURIComponent("Registro eliminado.")}`);
}

/* ---------- Ventas: cotizaciones ---------- */
export async function cambiarEstado(id: string, estado: string) {
  if (!ESTADOS_COT.some((e) => e.valor === estado)) return;
  const { sb } = await requerirPersonal();
  const { error } = await sb.from("cotizaciones").update({ estado }).eq("id", id);
  if (error) redirect(`/admin/cotizaciones/${id}?error=${encodeURIComponent(mensajeBD(error.message))}`);
  revalidatePath("/admin", "layout");
  redirect(`/admin/cotizaciones/${id}?ok=${encodeURIComponent("Estado actualizado.")}`);
}

const num = (v: FormDataEntryValue | null) => { const s = String(v ?? "").replace(",", ".").trim(); if (!s) return null; const n = Number(s); if (!Number.isFinite(n) || n < 0) throw new Error("Revise los valores numéricos."); return n; };

/** Guarda precios, cantidades, envío, descuento y notas de una cotización. */
export async function guardarCotizacion(id: string, _prev: Resultado, fd: FormData): Promise<Resultado> {
  try {
    const { sb } = await requerirPersonal();
    const ids = fd.getAll("item_id").map(String);
    for (const iid of ids) {
      const cantidad = Math.max(1, Math.round(num(fd.get(`cantidad_${iid}`)) ?? 1));
      const { error } = await sb.from("cotizacion_items").update({ cantidad, precio_unitario: num(fd.get(`precio_${iid}`)), descripcion: String(fd.get(`desc_${iid}`) ?? "").slice(0, 300) || "Ítem" }).eq("id", iid).eq("cotizacion_id", id);
      if (error) throw new Error(error.message);
    }
    const nuevo = String(fd.get("nuevo_desc") ?? "").trim();
    if (nuevo) {
      const { error } = await sb.from("cotizacion_items").insert({ cotizacion_id: id, tipo: "especial", descripcion: nuevo.slice(0, 300), cantidad: Math.max(1, Math.round(num(fd.get("nuevo_cantidad")) ?? 1)), precio_unitario: num(fd.get("nuevo_precio")), orden: 999 });
      if (error) throw new Error(error.message);
    }
    const { error } = await sb.from("cotizaciones").update({ envio: num(fd.get("envio")), descuento: num(fd.get("descuento")), notas_internas: String(fd.get("notas_internas") ?? "").slice(0, 4000) || null }).eq("id", id);
    if (error) throw new Error(error.message);
    revalidatePath(`/admin/cotizaciones/${id}`);
    return ok("Cotización guardada.");
  } catch (e) { return fallo(e); }
}

export async function quitarItem(cotizacion: string, item: string) {
  const { sb } = await requerirPersonal();
  await sb.from("cotizacion_items").delete().eq("id", item).eq("cotizacion_id", cotizacion);
  revalidatePath(`/admin/cotizaciones/${cotizacion}`);
}

/** Registra una venta que llegó por teléfono o WhatsApp. */
export async function crearCotizacion(_prev: Resultado, fd: FormData): Promise<Resultado> {
  let nuevo: string | null = null;
  try {
    const { sb } = await requerirPersonal();
    const nombre = String(fd.get("nombre") ?? "").trim(), telefono = String(fd.get("telefono") ?? "").trim();
    if (!nombre || !telefono) throw new Error("Escriba el nombre y el teléfono del cliente.");
    const origen = ["panel", "whatsapp", "telefono"].includes(String(fd.get("origen"))) ? String(fd.get("origen")) : "panel";
    const { data, error } = await sb.from("cotizaciones").insert({
      nombre, telefono, empresa: String(fd.get("empresa") ?? "") || null, ciudad: String(fd.get("ciudad") ?? "") || null,
      email: String(fd.get("email") ?? "") || null, comentarios: String(fd.get("comentarios") ?? "") || null, origen, estado: "en_proceso",
    }).select("id").single();
    if (error) throw new Error(error.message);
    nuevo = data.id;
  } catch (e) { return fallo(e); }
  redirect(`/admin/cotizaciones/${nuevo}?ok=${encodeURIComponent("Cotización creada. Agregue los ítems.")}`);
}

export async function eliminarCotizacion(id: string) {
  const { sb } = await requerirPersonal("admin");
  const { error } = await sb.from("cotizaciones").delete().eq("id", id);
  if (error) redirect(`/admin/cotizaciones/${id}?error=${encodeURIComponent(mensajeBD(error.message))}`);
  revalidatePath("/admin", "layout");
  redirect(`/admin/cotizaciones?ok=${encodeURIComponent("Cotización eliminada.")}`);
}

/* ---------- Mensajes ---------- */
export async function marcarMensaje(id: string, estado: "pendiente" | "atendido") {
  const { sb } = await requerirPersonal();
  await sb.from("mensajes_contacto").update({ estado }).eq("id", id);
  revalidatePath("/admin", "layout");
}

/* ---------- Usuarios del panel ---------- */
export async function invitarUsuario(_prev: Resultado, fd: FormData): Promise<Resultado> {
  try {
    await requerirPersonal("admin");
    const email = String(fd.get("email") ?? "").trim().toLowerCase();
    const nombre = String(fd.get("nombre") ?? "").trim();
    const rol = fd.get("rol") === "admin" ? "admin" : "ventas";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !nombre) throw new Error("Escriba nombre y correo válidos.");
    const srv = supabaseServicio();
    const { data, error } = await srv.auth.admin.inviteUserByEmail(email, { redirectTo: `${env.sitioUrl}/auth/confirmar?siguiente=/admin/actualizar-clave` });
    let uid = data?.user?.id;
    if (error) {
      const lista = await srv.auth.admin.listUsers({ perPage: 1000 });
      uid = lista.data.users.find((u) => u.email?.toLowerCase() === email)?.id;
      if (!uid) throw new Error(error.message);
    }
    const { sb } = await requerirPersonal("admin");
    const { error: e2 } = await sb.from("administradores").upsert({ id: uid, email, nombre, rol, activo: true });
    if (e2) throw new Error(e2.message);
    revalidatePath("/admin/usuarios");
    return ok(`Invitación enviada a ${email}.`);
  } catch (e) { return fallo(e); }
}

export async function cambiarUsuario(id: string, cambios: { rol?: "admin" | "ventas"; activo?: boolean }) {
  const { sb, yo } = await requerirPersonal("admin");
  if (id === yo.id) redirect(`/admin/usuarios?error=${encodeURIComponent("No puede cambiar su propio rol o acceso.")}`);
  await sb.from("administradores").update(cambios).eq("id", id);
  revalidatePath("/admin/usuarios");
}

export async function cerrarSesion() {
  const sb = await supabaseServidor();
  await sb.auth.signOut();
  redirect("/admin/login");
}

/* ---------- Tienda: pedidos y precios ---------- */
export async function cambiarEstadoPedido(id: string, fd: FormData) {
  const estado = String(fd.get("estado") ?? "");
  const notas = String(fd.get("notas_internas") ?? "").slice(0, 2000);
  if (!ESTADOS_PED.some((e) => e.valor === estado)) return;
  const { sb } = await requerirPersonal();
  const cambios: Record<string, unknown> = { estado, notas_internas: notas || null };
  if (estado === "pagado") cambios.pagado_en = new Date().toISOString();
  const { error } = await sb.from("pedidos").update(cambios).eq("id", id);
  if (error) redirect(`/admin/pedidos/${id}?error=${encodeURIComponent(mensajeBD(error.message))}`);
  revalidatePath("/admin", "layout");
  redirect(`/admin/pedidos/${id}?ok=${encodeURIComponent("Pedido actualizado.")}`);
}

/** Guarda en bloque precio, peso y «mostrar precio» desde la tabla de precios. */
export async function guardarPrecios(fd: FormData) {
  const volver = String(fd.get("volver") ?? "/admin/precios");
  const { sb } = await requerirPersonal("admin");
  const ids = fd.getAll("id").map(String);
  try {
    for (const id of ids) {
      const precio = num(fd.get(`precio_${id}`)), peso = num(fd.get(`peso_${id}`));
      const mostrar = fd.get(`mostrar_${id}`) === "on" && precio != null;
      const { error } = await sb.from("productos").update({ precio, peso_kg: peso, mostrar_precio: mostrar }).eq("id", id);
      if (error) throw new Error(error.message);
    }
  } catch (e) {
    redirect(`${volver}${volver.includes("?") ? "&" : "?"}error=${encodeURIComponent(mensajeBD((e as Error).message))}`);
  }
  regenerar();
  redirect(`${volver}${volver.includes("?") ? "&" : "?"}ok=${encodeURIComponent(`${ids.length} productos actualizados.`)}`);
}
