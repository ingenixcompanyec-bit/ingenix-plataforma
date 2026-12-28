import type { Metadata } from "next";
import Link from "next/link";
import { VaciarBolsa } from "@/components/sitio/Tienda";
import { confirmarPago, payphoneConfigurado } from "@/lib/payphone";
import { supabaseServicio } from "@/lib/supabase/server";
import { registrarError } from "@/lib/servidor";
import { dinero } from "@/lib/formato";

export const metadata: Metadata = { title: "Resultado del pago", robots: { index: false } };

/** Payphone redirige aquí con ?id=…&clientTransactionId=…; se confirma el pago en el servidor. */
export default async function RespuestaPago({ searchParams }: PageProps<"/pago/respuesta">) {
  const sp = await searchParams;
  const id = Number(sp.id), codigo = typeof sp.clientTransactionId === "string" ? sp.clientTransactionId : "";
  let estado: "aprobado" | "rechazado" | "error" = "error", total: number | null = null, detalle = "";
  if (Number.isInteger(id) && id > 0 && /^PED-\d{4}-\d{4,}$/.test(codigo) && payphoneConfigurado()) {
    try {
      const sb = supabaseServicio();
      const { data: ped } = await sb.from("pedidos").select("id, total, estado").eq("codigo", codigo).maybeSingle();
      if (!ped) throw new Error(`Pedido ${codigo} no existe`);
      total = Number(ped.total);
      if (ped.estado !== "pendiente_pago" && ped.estado !== "cancelado") estado = "aprobado"; // ya confirmado (recarga de la página)
      else {
        const r = await confirmarPago(id, codigo);
        const montoOk = Math.round(total * 100) === Number(r.amount);
        if (r.statusCode === 3 && montoOk) {
          estado = "aprobado";
          await sb.from("pedidos").update({ estado: "pagado", pagado_en: new Date().toISOString(), pago_referencia: String(r.transactionId), pago_autorizacion: r.authorizationCode ?? null, pago_detalle: r }).eq("id", ped.id);
        } else {
          estado = "rechazado"; detalle = r.message ?? "";
          if (r.statusCode === 3 && !montoOk) await registrarError("pago-respuesta", `Monto distinto en ${codigo}: ${r.amount} vs ${total}`);
          await sb.from("pedidos").update({ estado: "cancelado", pago_detalle: r }).eq("id", ped.id);
        }
      }
    } catch (e) { await registrarError("pago-respuesta", (e as Error).message); }
  }
  return (
    <section className="pago-res">
      <div className="wrap narrow">
        {estado === "aprobado" ? (
          <>
            <VaciarBolsa />
            <div className="pago-icono ok" aria-hidden="true">✓</div>
            <h1>Gracias, su pago fue aprobado</h1>
            <p>Pedido <strong>{codigo}</strong>{total != null && <> por {dinero(total)}</>}. Le enviaremos la factura electrónica y el número de guía a su correo.</p>
            <div className="row"><Link className="btn" href="/productos">Seguir comprando</Link></div>
          </>
        ) : estado === "rechazado" ? (
          <>
            <div className="pago-icono no" aria-hidden="true">!</div>
            <h1>El pago no se completó</h1>
            <p>{detalle || "La transacción fue cancelada o rechazada por el banco."} No se realizó ningún cobro. Su bolsa sigue guardada.</p>
            <div className="row"><Link className="btn" href="/bolsa">Volver a la bolsa</Link></div>
          </>
        ) : (
          <>
            <div className="pago-icono no" aria-hidden="true">?</div>
            <h1>No pudimos confirmar el pago</h1>
            <p>Si se le debitó el valor, escríbanos con el número de pedido {codigo && <strong>{codigo}</strong>} y lo revisamos de inmediato.</p>
            <div className="row"><Link className="btn" href="/contacto">Contactar a INGENIX</Link></div>
          </>
        )}
      </div>
    </section>
  );
}
