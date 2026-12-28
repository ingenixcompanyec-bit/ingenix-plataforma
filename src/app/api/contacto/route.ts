import type { NextRequest } from "next/server";
import { esquemaContacto } from "@/lib/validacion";
import { supabaseServicio } from "@/lib/supabase/server";
import { dentroDelLimite, json, origenValido, registrarError } from "@/lib/servidor";

export async function POST(req: NextRequest) {
  if (!origenValido(req)) return json({ error: "Origen no permitido" }, 403);
  if (!(await dentroDelLimite(req, "contacto", 4, 600))) return json({ error: "Demasiados mensajes. Intente más tarde." }, 429);
  const p = esquemaContacto.safeParse(await req.json().catch(() => null));
  if (!p.success) return json({ error: "Revise los datos del formulario.", campos: p.error.flatten().fieldErrors }, 422);
  if (p.data.sitio_web) return json({ error: "Solicitud no válida" }, 400);
  const { sitio_web: _t, ...d } = p.data;
  void _t;
  try {
    const { error } = await supabaseServicio().from("mensajes_contacto").insert({ ...d, empresa: d.empresa || null, telefono: d.telefono || null, email: d.email || null, interes: d.interes || null });
    if (error) throw new Error(error.message);
    return json({ ok: true }, 201);
  } catch (e) {
    await registrarError("api-contacto", (e as Error).message);
    return json({ error: "No pudimos enviar su mensaje." }, 500);
  }
}
