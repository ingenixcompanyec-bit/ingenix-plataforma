import type { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { esquemaCotizacion } from "@/lib/validacion";
import { supabaseServicio } from "@/lib/supabase/server";
import { dentroDelLimite, json, origenValido, registrarError } from "@/lib/servidor";

/** Recibe una cotización del sitio y la guarda (con sus ítems) para el panel de ventas. */
export async function POST(req: NextRequest) {
  if (!origenValido(req)) return json({ error: "Origen no permitido" }, 403);
  if (!(await dentroDelLimite(req, "cotizacion", 5, 600))) return json({ error: "Demasiadas solicitudes. Intente más tarde o escríbanos por WhatsApp." }, 429);
  const p = esquemaCotizacion.safeParse(await req.json().catch(() => null));
  if (!p.success) return json({ error: "Revise los datos del formulario.", campos: p.error.flatten().fieldErrors }, 422);
  if (p.data.sitio_web) return json({ error: "Solicitud no válida" }, 400);
  const { items, sitio_web: _t, ...datos } = p.data;
  void _t;
  try {
    const { data, error } = await supabaseServicio().rpc("crear_cotizacion", { p_datos: datos, p_items: items });
    if (error) throw new Error(error.message);
    revalidatePath("/admin", "layout");
    return json({ ok: true, codigo: data }, 201);
  } catch (e) {
    await registrarError("api-cotizaciones", (e as Error).message);
    return json({ error: "No pudimos registrar su solicitud. Envíela por WhatsApp." }, 500);
  }
}
