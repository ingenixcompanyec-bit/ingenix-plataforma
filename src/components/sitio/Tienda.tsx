"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { bolsa, useBolsa, type ItemBolsa } from "./carrito";
import { Cantidad } from "./Interactivos";
import { calcular, MAX_PAYPHONE, MIN_PAYPHONE, type TarifaEnvio } from "@/lib/tienda";

const dinero = (n: number) => "$" + n.toLocaleString("es-EC", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const Check = () => <svg className="chk" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>;

/** Botón «Agregar a la bolsa» (solo para productos con precio publicado). */
export function BotonComprar({ item, cantidad = 1, clase = "btn", texto = "Agregar a la bolsa" }: { item: Omit<ItemBolsa, "cantidad">; cantidad?: number; clase?: string; texto?: string }) {
  const [ok, setOk] = useState(false);
  useEffect(() => { if (!ok) return; const t = setTimeout(() => setOk(false), 1800); return () => clearTimeout(t); }, [ok]);
  return (
    <button type="button" className={`${clase} ${ok ? "added" : ""}`} onClick={() => { bolsa.agregar(item, cantidad); setOk(true); }}>
      {ok ? <><Check />Agregado</> : texto}
    </button>
  );
}

/** Cantidad + botón de compra para la ficha de producto. */
export function ComprarProducto({ item }: { item: Omit<ItemBolsa, "cantidad"> }) {
  const [n, setN] = useState(1);
  return (
    <div className="ficha-act">
      <Cantidad valor={n} cambiar={setN} etiqueta={`Cantidad de ${item.nombre}`} />
      <BotonComprar item={item} cantidad={n} />
    </div>
  );
}

/** Vacía la bolsa al llegar a la página de pedido confirmado. */
export function VaciarBolsa() {
  useEffect(() => { bolsa.vaciar(); }, []);
  return null;
}

type Props = {
  tarifas: TarifaEnvio[]; iva: number; gratisDesde: number | null; retiro: string | null;
  payphone: boolean; activa: boolean; cancelado: boolean;
};
type Campos = { nombre: string; identificacion: string; email: string; telefono: string; empresa: string; direccion: string; notas: string; sitio_web: string };
const VACIO: Campos = { nombre: "", identificacion: "", email: "", telefono: "", empresa: "", direccion: "", notas: "", sitio_web: "" };

/** Bolsa de compra con resumen (subtotal, IVA, envío) y pago. */
export function Bolsa({ tarifas, iva, gratisDesde, retiro, payphone, activa, cancelado }: Props) {
  const items = useBolsa();
  const router = useRouter();
  const [paso, setPaso] = useState<"bolsa" | "pago">("bolsa");
  const [entrega, setEntrega] = useState<"envio" | "retiro">("envio");
  const [provincia, setProvincia] = useState("");
  const [tarifaId, setTarifaId] = useState("");
  const [metodo, setMetodo] = useState<"payphone" | "transferencia">(payphone ? "payphone" : "transferencia");
  const [d, setD] = useState<Campos>(VACIO);
  const [errores, setErrores] = useState<Record<string, string[]>>({});
  const [error, setError] = useState(cancelado ? "El pago se canceló. Su bolsa sigue guardada: puede intentarlo de nuevo." : "");
  const [enviando, setEnviando] = useState(false);

  const provincias = useMemo(() => [...new Set(tarifas.map((t) => t.provincia))], [tarifas]);
  const ciudades = tarifas.filter((t) => t.provincia === provincia);
  const tarifa = tarifas.find((t) => t.id === tarifaId) ?? null;
  const c = calcular(items.map((i) => ({ precio: i.precio, cantidad: i.cantidad, peso: i.peso })), { iva, gratisDesde }, { tipo: entrega, tarifa });
  const tarjetaPosible = payphone && c.total >= MIN_PAYPHONE && c.total <= MAX_PAYPHONE;
  const metodoFinal = metodo === "payphone" && !tarjetaPosible ? "transferencia" : metodo;
  const n = items.reduce((a, i) => a + i.cantidad, 0);

  const campo = (k: keyof Campos, etiqueta: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="field">
      <span>{etiqueta}</span>
      <input value={d[k]} onChange={(e) => setD({ ...d, [k]: e.target.value })} aria-invalid={!!errores[k]} {...extra} />
      {errores[k] && <small className="err">{errores[k][0]}</small>}
    </label>
  );

  async function pagar(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setErrores({}); setEnviando(true);
    try {
      const r = await fetch("/api/pedidos", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...d, entrega, tarifa_id: tarifaId, metodo_pago: metodoFinal, items: items.map((i) => ({ id: i.clave, cantidad: i.cantidad })) }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setError(j.error ?? "No pudimos procesar su pedido."); setErrores(j.campos ?? {}); return; }
      if (/^https?:\/\//.test(j.siguiente)) window.location.assign(j.siguiente); else router.push(j.siguiente);
    } catch { setError("Sin conexión. Revise su internet e intente de nuevo."); }
    finally { setEnviando(false); }
  }

  if (!items.length) return (
    <div className="bolsa-vacia">
      <h2>Su bolsa está vacía</h2>
      <p>Los productos con precio publicado se pueden comprar en línea. Para el resto, pida una cotización.</p>
      <div className="row"><Link className="btn" href="/productos">Ver productos</Link><Link className="btn ghost" href="/cotizacion">Ir a mi cotización</Link></div>
    </div>
  );

  return (
    <div className="bolsa">
      <div className="bolsa-main">
        {paso === "bolsa" ? (
          <>
            <h2 className="bolsa-h">Revise su bolsa <span>{n} {n === 1 ? "artículo" : "artículos"}</span></h2>
            <ul className="bolsa-lista">
              {items.map((i) => (
                <li key={i.clave}>
                  <Link href={i.url} className="art">{i.foto && <Image src={i.foto} alt="" fill sizes="96px" style={{ objectFit: "cover" }} />}</Link>
                  <div className="bl-info">
                    <Link href={i.url} className="bl-ref">{i.ref}</Link>
                    <span className="bl-nom">{i.nombre}</span>
                    <span className="bl-uni">{dinero(i.precio)} c/u + IVA</span>
                  </div>
                  <Cantidad valor={i.cantidad} cambiar={(v) => bolsa.cantidad(i.clave, v)} etiqueta={`Cantidad de ${i.ref}`} />
                  <div className="bl-tot">{dinero(i.precio * i.cantidad)}</div>
                  <button type="button" className="bl-quitar" onClick={() => bolsa.quitar(i.clave)}>Quitar</button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <form className="pago-form" onSubmit={pagar} noValidate>
            <button type="button" className="volver" onClick={() => setPaso("bolsa")}>‹ Volver a la bolsa</button>
            <h2 className="bolsa-h">Datos de facturación</h2>
            <div className="two">{campo("nombre", "Nombre o razón social", { autoComplete: "name", required: true })}{campo("identificacion", "Cédula o RUC", { inputMode: "numeric", maxLength: 13, required: true })}</div>
            <div className="two">{campo("email", "Correo electrónico", { type: "email", autoComplete: "email", required: true })}{campo("telefono", "Teléfono celular", { type: "tel", autoComplete: "tel", required: true })}</div>
            {campo("empresa", "Empresa (opcional)", { autoComplete: "organization" })}
            <input className="trampa" tabIndex={-1} autoComplete="off" aria-hidden="true" value={d.sitio_web} onChange={(e) => setD({ ...d, sitio_web: e.target.value })} />

            <h2 className="bolsa-h">Entrega</h2>
            <div className="opciones" role="radiogroup" aria-label="Entrega">
              <label className={`opcion ${entrega === "envio" ? "on" : ""}`}><input type="radio" name="entrega" checked={entrega === "envio"} onChange={() => setEntrega("envio")} /><b>Envío a domicilio</b><small>Servientrega a todo el Ecuador, 24 a 72 horas</small></label>
              <label className={`opcion ${entrega === "retiro" ? "on" : ""}`}><input type="radio" name="entrega" checked={entrega === "retiro"} onChange={() => setEntrega("retiro")} /><b>Retiro en bodega</b><small>{retiro ?? "Sin costo, en Ambato"}</small></label>
            </div>
            {entrega === "envio" && (
              <>
                <div className="two">
                  <label className="field"><span>Provincia</span>
                    <select value={provincia} onChange={(e) => { setProvincia(e.target.value); const cs = tarifas.filter((t) => t.provincia === e.target.value); setTarifaId(cs.length === 1 ? cs[0].id : ""); }}>
                      <option value="">Elija…</option>{provincias.map((p) => <option key={p}>{p}</option>)}
                    </select></label>
                  <label className="field"><span>Ciudad de destino</span>
                    <select value={tarifaId} onChange={(e) => setTarifaId(e.target.value)} disabled={!provincia}>
                      <option value="">Elija…</option>{ciudades.map((t) => <option key={t.id} value={t.id}>{t.ciudad}</option>)}
                    </select></label>
                </div>
                {campo("direccion", "Dirección de entrega", { autoComplete: "street-address", required: true })}
              </>
            )}
            <label className="field"><span>Notas para el pedido (opcional)</span><textarea rows={2} value={d.notas} onChange={(e) => setD({ ...d, notas: e.target.value })} /></label>

            <h2 className="bolsa-h">Forma de pago</h2>
            <div className="opciones" role="radiogroup" aria-label="Forma de pago">
              <label className={`opcion ${metodoFinal === "payphone" ? "on" : ""} ${!tarjetaPosible ? "off" : ""}`}>
                <input type="radio" name="metodo" disabled={!tarjetaPosible} checked={metodoFinal === "payphone"} onChange={() => setMetodo("payphone")} />
                <b>Tarjeta de crédito o débito</b>
                <small>{!payphone ? "Disponible próximamente" : c.total > MAX_PAYPHONE ? `Hasta ${dinero(MAX_PAYPHONE)} por pago con tarjeta` : "Pago seguro con Payphone · Visa, Mastercard, Diners"}</small>
              </label>
              <label className={`opcion ${metodoFinal === "transferencia" ? "on" : ""}`}>
                <input type="radio" name="metodo" checked={metodoFinal === "transferencia"} onChange={() => setMetodo("transferencia")} />
                <b>Transferencia o depósito</b><small>Le mostramos los datos bancarios al confirmar</small>
              </label>
            </div>
            {error && <p className="err-box" role="alert">{error}</p>}
            <button className="btn btn-full" disabled={enviando || (entrega === "envio" && !tarifa)}>
              {enviando ? "Procesando…" : metodoFinal === "payphone" ? `Pagar ${dinero(c.total)}` : `Confirmar pedido por ${dinero(c.total)}`}
            </button>
            <p className="note">Al confirmar acepta que INGENIX emita la factura electrónica con estos datos.</p>
          </form>
        )}
      </div>

      <aside className="resumen" aria-label="Resumen del pedido">
        <h2>Resumen</h2>
        <dl>
          <div><dt>Subtotal</dt><dd>{dinero(c.subtotal)}</dd></div>
          <div><dt>IVA {iva} %</dt><dd>{dinero(c.iva)}</dd></div>
          <div><dt>Envío{entrega === "envio" && tarifa ? ` a ${tarifa.ciudad}` : ""}<small>{c.peso.toLocaleString("es-EC")} kg aprox.</small></dt>
            <dd>{entrega === "retiro" ? "Sin costo" : c.gratis ? "Gratis" : c.envio == null ? <span className="soft">Elija destino</span> : dinero(c.envio)}</dd></div>
          <div className="tot"><dt>Total</dt><dd>{dinero(c.total)}</dd></div>
        </dl>
        {gratisDesde != null && !c.gratis && entrega === "envio" && <p className="note">Envío gratis en compras desde {dinero(gratisDesde)} (sin IVA).</p>}
        {paso === "bolsa" && (activa
          ? <button type="button" className="btn btn-full" onClick={() => { setPaso("pago"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Continuar con la compra</button>
          : <p className="err-box">La compra en línea está en pausa. Pida su cotización por WhatsApp.</p>)}
        {error && paso === "bolsa" && <p className="err-box" role="alert">{error}</p>}
        <ul className="garantias">
          <li>Factura electrónica autorizada por el SRI</li>
          <li>Pago con tarjeta procesado por Payphone: INGENIX no ve ni guarda los datos de su tarjeta</li>
          <li>¿Compra para su empresa con crédito? <Link href="/cotizacion">Pida una cotización</Link></li>
        </ul>
      </aside>
    </div>
  );
}
