import type { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { esquemaPedido } from "@/lib/validacion";
import { supabaseServicio } from "@/lib/supabase/server";
import { dentroDelLimite, json, origenValido, registrarError } from "@/lib/servidor";
import { calcular, MAX_PAYPHONE, MIN_PAYPHONE, type TarifaEnvio } from "@/lib/tienda";
import { payphoneConfigurado, prepararPago } from "@/lib/payphone";
import { env } from "@/lib/env";

/** Crea un pedido: recalcula precios, IVA y envío con los datos de la base (nunca confía en el navegador). */
export async function POST(req: NextRequest) {
  if (!origenValido(req)) return json({ error: "Origen no permitido" }, 403);
  if (!(await dentroDelLimite(req, "pedido", 8, 600))) return json({ error: "Demasiados intentos. Espere unos minutos o escríbanos por WhatsApp." }, 429);
  const p = esquemaPedido.safeParse(await req.json().catch(() => null));
  if (!p.success) return json({ error: "Revise los datos del formulario.", campos: p.error.flatten().fieldErrors }, 422);
  if (p.data.sitio_web) return json({ error: "Solicitud no válida" }, 400);
  const d = p.data;

  let pedidoId: string | null = null;
  try {
    const sb = supabaseServicio();
    const ids = [...new Set(d.items.map((i) => i.id))];
    const [{ data: prods, error: e1 }, { data: cfg }, tarifa] = await Promise.all([
      sb.from("productos").select("id, nombre, referencia, precio, peso_kg").in("id", ids).eq("activo", true).eq("mostrar_precio", true).not("precio", "is", null),
      sb.from("configuracion_sitio").select("tienda_activa, iva_porcentaje, envio_gratis_desde").eq("id", 1).maybeSingle(),
      d.entrega === "envio" ? sb.from("tarifas_envio").select("id, provincia, ciudad, kg2, kg5, kg10").eq("id", d.tarifa_id).maybeSingle().then((r) => r.data as TarifaEnvio | null) : Promise.resolve(null),
    ]);
    if (e1) throw new Error(e1.message);
    if (cfg && cfg.tienda_activa === false) return json({ error: "La tienda en línea está en pausa. Pida su cotización por WhatsApp." }, 409);
    const mapa = new Map((prods ?? []).map((x) => [x.id, x]));
    const faltan = d.items.filter((i) => !mapa.has(i.id));
    if (faltan.length) return json({ error: "Algunos productos ya no están disponibles para compra en línea. Actualice su carrito.", faltan: faltan.map((f) => f.id) }, 409);
    if (d.entrega === "envio" && !tarifa) return json({ error: "Elija una ciudad de destino válida." }, 422);

    const lineas = d.items.map((i) => { const x = mapa.get(i.id)!; return { x, cantidad: i.cantidad, precio: Number(x.precio), peso: Number(x.peso_kg ?? 0) }; });
    const reglas = { iva: Number(cfg?.iva_porcentaje ?? 15), gratisDesde: cfg?.envio_gratis_desde == null ? null : Number(cfg.envio_gratis_desde) };
    const c = calcular(lineas, reglas, { tipo: d.entrega, tarifa });
    if (d.metodo_pago === "payphone") {
      if (!payphoneConfigurado()) return json({ error: "El pago con tarjeta aún no está activo. Elija transferencia bancaria." }, 409);
      if (c.total > MAX_PAYPHONE || c.total < MIN_PAYPHONE) return json({ error: `Con tarjeta se aceptan pagos de $${MIN_PAYPHONE} a $${MAX_PAYPHONE}. Elija transferencia bancaria.` }, 422);
    }

    const { data: ped, error: e2 } = await sb.from("pedidos").insert({
      metodo_pago: d.metodo_pago, nombre: d.nombre, identificacion: d.identificacion, email: d.email, telefono: d.telefono,
      empresa: d.empresa || null, entrega: d.entrega, provincia: tarifa?.provincia ?? null, ciudad: tarifa?.ciudad ?? null,
      direccion: d.entrega === "envio" ? d.direccion : null, notas: d.notas || null, peso_kg: c.peso,
      subtotal: c.subtotal, iva_porcentaje: reglas.iva, iva: c.iva, envio: c.envio ?? 0, total: c.total,
    }).select("id, codigo").single();
    if (e2) throw new Error(e2.message);
    pedidoId = ped.id;
    const { error: e3 } = await sb.from("pedido_items").insert(lineas.map((l, n) => ({
      pedido_id: ped.id, producto_id: l.x.id, referencia: l.x.referencia, descripcion: [l.x.referencia, l.x.nombre].filter(Boolean).join(" · ").slice(0, 300),
      cantidad: l.cantidad, precio_unitario: l.precio, orden: n,
    })));
    if (e3) throw new Error(e3.message);

    revalidatePath("/admin", "layout");
    if (d.metodo_pago === "transferencia") return json({ ok: true, codigo: ped.codigo, total: c.total, siguiente: `/pago/listo?pedido=${ped.codigo}` }, 201);

    const pago = await prepararPago({
      codigo: ped.codigo, subtotal: c.subtotal, iva: c.iva, envio: c.envio ?? 0, total: c.total,
      email: d.email, telefono: d.telefono, identificacion: d.identificacion,
      respuesta: `${env.sitioUrl}/pago/respuesta`, cancelacion: `${env.sitioUrl}/bolsa?cancelado=1`,
    });
    await sb.from("pedidos").update({ pago_referencia: pago.paymentId }).eq("id", ped.id);
    return json({ ok: true, codigo: ped.codigo, siguiente: pago.url }, 201);
  } catch (e) {
    await registrarError("api-pedidos", (e as Error).message);
    if (pedidoId) { try { await supabaseServicio().from("pedidos").update({ estado: "cancelado", notas_internas: "Error al crear el pago" }).eq("id", pedidoId); } catch { /* ya registrado */ } }
    return json({ error: "No pudimos procesar su pedido. Intente de nuevo o escríbanos por WhatsApp." }, 500);
  }
}
