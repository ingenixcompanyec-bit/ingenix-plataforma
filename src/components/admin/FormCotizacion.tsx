"use client";
import { useActionState, useState } from "react";
import { dinero } from "@/lib/formato";
import { Enviar } from "./Formulario";

type Item = { id: string; tipo: string; descripcion: string; cantidad: number; precio_unitario: number | null };
type Resultado = { ok: boolean; mensaje: string } | null;
const n = (s: string) => { const v = Number(String(s).replace(",", ".")); return Number.isFinite(v) ? v : 0; };

/** Edición de precios de una cotización con totales en vivo. */
export function FormCotizacion({ accion, items, envio, descuento, notas, quitar }:
  { accion: (p: Resultado, fd: FormData) => Promise<Resultado>; items: Item[]; envio: number | null; descuento: number | null; notas: string | null; quitar: (id: string) => Promise<void> }) {
  const [estado, enviar] = useActionState(accion, null);
  const [v, setV] = useState(() => Object.fromEntries(items.flatMap((i) => [[`c${i.id}`, String(i.cantidad)], [`p${i.id}`, i.precio_unitario == null ? "" : String(i.precio_unitario)]])) as Record<string, string>);
  const [env, setEnv] = useState(envio == null ? "" : String(envio)), [desc, setDesc] = useState(descuento == null ? "" : String(descuento));
  const [nuevo, setNuevo] = useState({ d: "", c: "1", p: "" });
  const subtotal = items.reduce((a, i) => a + n(v[`c${i.id}`]) * n(v[`p${i.id}`]), 0) + (nuevo.d ? n(nuevo.c) * n(nuevo.p) : 0);
  const iva = subtotal * 0.15, total = subtotal + iva + n(env) - n(desc);
  return (
    <form action={enviar} className="adm-sec">
      <div className="adm-tabla-wrap"><table className="adm-tabla adm-items">
        <thead><tr><th>Descripción</th><th className="n" style={{ width: 90 }}>Cant.</th><th className="n" style={{ width: 130 }}>P. unitario</th><th className="n" style={{ width: 120 }}>Subtotal</th><th /></tr></thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.id}>
              <td><input type="hidden" name="item_id" value={i.id} /><input name={`desc_${i.id}`} defaultValue={i.descripcion} aria-label="Descripción" /><span className="t-caption soft">{i.tipo}</span></td>
              <td className="n"><input name={`cantidad_${i.id}`} inputMode="numeric" value={v[`c${i.id}`]} onChange={(e) => setV({ ...v, [`c${i.id}`]: e.target.value })} aria-label="Cantidad" /></td>
              <td className="n"><input name={`precio_${i.id}`} inputMode="decimal" placeholder="0,00" value={v[`p${i.id}`]} onChange={(e) => setV({ ...v, [`p${i.id}`]: e.target.value })} aria-label="Precio unitario" /></td>
              <td className="n">{dinero(n(v[`c${i.id}`]) * n(v[`p${i.id}`]))}</td>
              <td><button type="button" className="t-label link adm-error" onClick={() => { if (confirm("¿Quitar este ítem?")) quitar(i.id); }}>Quitar</button></td>
            </tr>
          ))}
          <tr>
            <td><input name="nuevo_desc" placeholder="+ Agregar ítem (repuesto, servicio, transporte…)" value={nuevo.d} onChange={(e) => setNuevo({ ...nuevo, d: e.target.value })} aria-label="Nuevo ítem" /></td>
            <td className="n"><input name="nuevo_cantidad" inputMode="numeric" value={nuevo.c} onChange={(e) => setNuevo({ ...nuevo, c: e.target.value })} aria-label="Cantidad del nuevo ítem" /></td>
            <td className="n"><input name="nuevo_precio" inputMode="decimal" placeholder="0,00" value={nuevo.p} onChange={(e) => setNuevo({ ...nuevo, p: e.target.value })} aria-label="Precio del nuevo ítem" /></td>
            <td /><td />
          </tr>
        </tbody>
      </table></div>
      <div className="adm-totales t-body">
        <span>Subtotal</span><strong>{dinero(subtotal)}</strong>
        <span>IVA 15 %</span><strong>{dinero(iva)}</strong>
        <label htmlFor="envio">Envío</label><input id="envio" name="envio" inputMode="decimal" value={env} onChange={(e) => setEnv(e.target.value)} style={{ textAlign: "right" }} />
        <label htmlFor="descuento">Descuento</label><input id="descuento" name="descuento" inputMode="decimal" value={desc} onChange={(e) => setDesc(e.target.value)} style={{ textAlign: "right" }} />
        <span className="t-title">Total</span><strong className="t-title">{dinero(total)}</strong>
      </div>
      <label className="adm-field adm-field--full"><span className="t-label">Notas internas (no las ve el cliente)</span><textarea name="notas_internas" rows={3} defaultValue={notas ?? ""} /></label>
      <div className="adm-form__acciones"><Enviar texto="Guardar cotización" />{estado && <p className={`t-body-s ${estado.ok ? "adm-ok" : "adm-error"}`} role="status">{estado.mensaje}</p>}</div>
    </form>
  );
}
