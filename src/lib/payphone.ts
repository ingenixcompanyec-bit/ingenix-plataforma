import "server-only";

/** Botón de pago por redirección de Payphone (docs.payphone.app/boton-de-pago-por-redireccion). */
const BASE = "https://pay.payphonetodoesposible.com/api/button";
export const payphoneConfigurado = () => Boolean(process.env.PAYPHONE_TOKEN && process.env.PAYPHONE_STORE_ID);

const cabeceras = () => ({ Authorization: `Bearer ${process.env.PAYPHONE_TOKEN}`, "Content-Type": "application/json" });
const centavos = (n: number) => Math.round(n * 100);

export async function prepararPago(p: {
  codigo: string; subtotal: number; iva: number; envio: number; total: number;
  email: string; telefono: string; identificacion: string; respuesta: string; cancelacion: string;
}) {
  const cuerpo = {
    amount: centavos(p.total),
    amountWithTax: centavos(p.subtotal),
    tax: centavos(p.iva),
    amountWithoutTax: centavos(p.envio), // el envío se cobra tal como lo factura el courier
    currency: "USD",
    storeId: process.env.PAYPHONE_STORE_ID,
    clientTransactionId: p.codigo,
    reference: `Pedido ${p.codigo} INGENIX`,
    responseUrl: p.respuesta,
    cancellationUrl: p.cancelacion,
    lang: "es",
    timeZone: -5,
    email: p.email,
    documentId: p.identificacion,
  };
  // amount debe ser la suma exacta de sus partes; se corrige el redondeo en la parte sin impuestos.
  cuerpo.amountWithoutTax += cuerpo.amount - (cuerpo.amountWithTax + cuerpo.tax + cuerpo.amountWithoutTax);
  const r = await fetch(`${BASE}/Prepare`, { method: "POST", headers: cabeceras(), body: JSON.stringify(cuerpo), cache: "no-store" });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.payWithCard) throw new Error(`Payphone Prepare ${r.status}: ${d.message ?? "sin respuesta"}`);
  return { paymentId: String(d.paymentId), url: String(d.payWithCard) };
}

/** Debe llamarse dentro de los 5 minutos posteriores al pago o Payphone lo reversa. */
export async function confirmarPago(id: number, clientTxId: string) {
  const r = await fetch(`${BASE}/V2/Confirm`, { method: "POST", headers: cabeceras(), body: JSON.stringify({ id, clientTxId }), cache: "no-store" });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Payphone Confirm ${r.status}: ${d.message ?? "sin respuesta"}`);
  return d as { statusCode: number; transactionStatus: string; transactionId: number; authorizationCode?: string; amount: number; clientTransactionId: string; cardBrand?: string; lastDigits?: string; message?: string };
}
