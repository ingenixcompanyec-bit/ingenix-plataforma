"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { enlaceWhatsapp } from "@/lib/formato";
import { avisar, carrito, useCarrito } from "./carrito";
import { Cantidad } from "./Interactivos";

type Contacto = { telefono: string | null; email: string | null; whatsapp_numero: string | null };
const CAMPOS = ["nombre", "empresa", "provincia", "ciudad", "telefono", "email", "comentarios"] as const;
type Datos = Record<(typeof CAMPOS)[number], string>;
const VACIO: Datos = { nombre: "", empresa: "", provincia: "", ciudad: "", telefono: "", email: "", comentarios: "" };

/** Cotización: lista editable + datos del cliente. Se guarda en el panel y luego se ofrece WhatsApp. */
export function Cotizacion({ provincias, contacto }: { provincias: string[]; contacto: Contacto }) {
  const items = useCarrito();
  const [d, setD] = useState<Datos>(VACIO);
  const [especial, setEspecial] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [listo, setListo] = useState<{ codigo: string | null; texto: string } | null>(null);
  useEffect(() => { try { setD({ ...VACIO, provincia: provincias[0] ?? "", ...JSON.parse(localStorage.getItem("ingenix-form") ?? "{}") }); } catch { /* */ } }, [provincias]);
  const cambiar = (k: keyof Datos, v: string) => { const n = { ...d, [k]: v }; setD(n); try { localStorage.setItem("ingenix-form", JSON.stringify(n)); } catch { /* */ } };

  const texto = (codigo: string | null) => [
    `Hola INGENIX, solicito una cotización${codigo ? ` (${codigo})` : ""}:`, ...items.map((i) => `• ${i.cantidad} × ${i.nombre}`), "",
    `Nombre: ${d.nombre}`, d.empresa && `Empresa: ${d.empresa}`, `Ubicación: ${[d.ciudad, d.provincia].filter(Boolean).join(", ")}`,
    `Teléfono: ${d.telefono}`, d.email && `Correo: ${d.email}`, d.comentarios && `Comentarios: ${d.comentarios}`,
  ].filter((x): x is string => typeof x === "string" && x !== "").join("\n");

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (enviando) return;
    if (!items.length) { avisar("Agregue al menos un producto o servicio", "", ""); return; }
    if (!d.nombre.trim() || !d.telefono.trim()) { setError("Complete su nombre y teléfono."); return; }
    setEnviando(true); setError("");
    try {
      const r = await fetch("/api/cotizaciones", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...d, sitio_web: (document.getElementById("sitio_web") as HTMLInputElement)?.value ?? "", items: items.map((i) => ({ tipo: i.tipo, referencia_id: i.ref, descripcion: i.nombre, cantidad: i.cantidad })) }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setError(j.error ?? "No pudimos registrar su solicitud. Envíela por WhatsApp."); setListo({ codigo: null, texto: texto(null) }); return; }
      setListo({ codigo: j.codigo, texto: texto(j.codigo) });
      carrito.vaciar();
    } catch { setError("Sin conexión. Envíe su solicitud por WhatsApp."); setListo({ codigo: null, texto: texto(null) }); }
    finally { setEnviando(false); }
  }

  if (listo?.codigo) return (
    <div className="wrap" style={{ maxWidth: 720 }}>
      <div className="ok-box">
        <h2 className="h3" style={{ fontSize: 28 }}>Recibimos su solicitud {listo.codigo}</h2>
        <p>Un ingeniero de INGENIX le responderá con precio, marca y plazo de entrega. Si quiere agilizarlo, envíenos también el detalle por WhatsApp.</p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 8 }}>
          <a className="btn" href={enlaceWhatsapp(contacto.whatsapp_numero, listo.texto)} target="_blank" rel="noopener">Enviar también por WhatsApp</a>
          <Link className="btn ghost" href="/productos">Seguir viendo productos</Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="wrap quote">
      <div>
        <div className="qlist">
          {items.length ? items.map((i) => (
            <div className="qitem" key={i.clave}>
              <div className="art">{i.foto && <Image src={i.foto} alt="" fill sizes="72px" style={{ objectFit: "cover" }} />}</div>
              <div><b>{i.nombre}</b><small>{i.detalle}</small></div>
              <Cantidad valor={i.cantidad} cambiar={(n) => carrito.cantidad(i.clave, n)} etiqueta={`Cantidad de ${i.nombre}`} />
              <button className="rm" aria-label={`Quitar ${i.nombre}`} onClick={() => carrito.quitar(i.clave)}>
                <svg viewBox="0 0 24 24" width="18" height="18" style={{ margin: "auto" }} aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              </button>
            </div>
          )) : (
            <div className="empty">
              <p style={{ marginBottom: 16 }}>Su cotización está vacía. Agregue productos o servicios, o escriba abajo el repuesto que busca.</p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}><Link className="btn" href="/productos">Ver catálogo</Link><Link className="btn ghost" href="/servicios">Ver servicios</Link></div>
            </div>
          )}
        </div>
        <form className="panel-band" style={{ padding: 22, marginTop: 24, display: "grid", gap: 12 }} onSubmit={(e) => { e.preventDefault(); const v = especial.trim(); if (!v) return; carrito.agregar({ clave: `x:${Date.now()}`, tipo: "especial", ref: "", nombre: v.slice(0, 300), detalle: "Repuesto especial", foto: "/img/repuestos.webp" }); setEspecial(""); }}>
          <h2 className="h3" style={{ fontSize: 20 }}>Agregar un repuesto que no está en el catálogo</h2>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <div className="field" style={{ flex: "1 1 240px" }}><label htmlFor="custom">Referencia o descripción</label><input id="custom" value={especial} onChange={(e) => setEspecial(e.target.value)} placeholder="Ej.: retenedor 45×62×8, banda A-42" /></div>
            <button className="btn" style={{ alignSelf: "end" }}>Agregar</button>
          </div>
        </form>
      </div>
      <form className="form" onSubmit={enviar} noValidate>
        <h2 className="h3">Sus datos</h2>
        <div className="field"><label htmlFor="f-nombre">Nombre y apellido *</label><input id="f-nombre" required autoComplete="name" value={d.nombre} onChange={(e) => cambiar("nombre", e.target.value)} /></div>
        <div className="field"><label htmlFor="f-empresa">Empresa o institución</label><input id="f-empresa" autoComplete="organization" value={d.empresa} onChange={(e) => cambiar("empresa", e.target.value)} /></div>
        <div className="two">
          <div className="field"><label htmlFor="f-prov">Provincia</label><select id="f-prov" value={d.provincia} onChange={(e) => cambiar("provincia", e.target.value)}>{[...provincias, "Otra"].map((p) => <option key={p}>{p}</option>)}</select></div>
          <div className="field"><label htmlFor="f-ciudad">Ciudad</label><input id="f-ciudad" autoComplete="address-level2" value={d.ciudad} onChange={(e) => cambiar("ciudad", e.target.value)} /></div>
        </div>
        <div className="two">
          <div className="field"><label htmlFor="f-tel">Teléfono *</label><input id="f-tel" type="tel" required autoComplete="tel" value={d.telefono} onChange={(e) => cambiar("telefono", e.target.value)} /></div>
          <div className="field"><label htmlFor="f-mail">Correo</label><input id="f-mail" type="email" autoComplete="email" value={d.email} onChange={(e) => cambiar("email", e.target.value)} /></div>
        </div>
        <div className="field"><label htmlFor="f-msg">Comentarios</label><textarea id="f-msg" rows={3} placeholder="Plazo, lugar de entrega, marca preferida…" value={d.comentarios} onChange={(e) => cambiar("comentarios", e.target.value)} /></div>
        <input id="sitio_web" name="sitio_web" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -9999 }} />
        {error && <p className="err" role="alert">{error}</p>}
        <div className="acts">
          <button className="btn" type="submit" disabled={enviando}>{enviando ? "Enviando…" : "Enviar solicitud"}</button>
          {listo && !listo.codigo && <a className="btn ghost" href={enlaceWhatsapp(contacto.whatsapp_numero, listo.texto)} target="_blank" rel="noopener">Enviar por WhatsApp</a>}
        </div>
        <p className="note">Le respondemos en horario laboral. También puede llamarnos al {contacto.telefono}.</p>
      </form>
    </div>
  );
}

/** Formulario de contacto: se guarda en la bandeja de mensajes del panel. */
export function FormContacto({ intereses, contacto }: { intereses: string[]; contacto: Contacto }) {
  const [enviando, setEnviando] = useState(false), [error, setError] = useState(""), [ok, setOk] = useState(false);
  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (enviando) return;
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (!f.nombre?.trim() || !f.mensaje?.trim()) { setError("Escriba su nombre y su mensaje."); return; }
    if (!f.telefono?.trim() && !f.email?.trim()) { setError("Déjenos un teléfono o un correo para responderle."); return; }
    setEnviando(true); setError("");
    try {
      const r = await fetch("/api/contacto", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error ?? "No pudimos enviar su mensaje.");
      setOk(true);
    } catch (err) { setError(`${(err as Error).message} Escríbanos por WhatsApp.`); }
    finally { setEnviando(false); }
  }
  if (ok) return <div className="ok-box"><h2 className="h3" style={{ fontSize: 26 }}>Mensaje recibido</h2><p>Gracias. Le responderemos lo antes posible.</p></div>;
  return (
    <form className="form" onSubmit={enviar} noValidate style={{ position: "static" }}>
      <h2 className="h3">Escríbanos</h2>
      <div className="two"><div className="field"><label htmlFor="c-nombre">Nombre *</label><input id="c-nombre" name="nombre" required autoComplete="name" /></div>
        <div className="field"><label htmlFor="c-empresa">Empresa</label><input id="c-empresa" name="empresa" autoComplete="organization" /></div></div>
      <div className="two"><div className="field"><label htmlFor="c-tel">Teléfono</label><input id="c-tel" name="telefono" type="tel" autoComplete="tel" /></div>
        <div className="field"><label htmlFor="c-mail">Correo</label><input id="c-mail" name="email" type="email" autoComplete="email" /></div></div>
      <div className="field"><label htmlFor="c-int">Me interesa</label><select id="c-int" name="interes">{[...intereses, "Otro"].map((i) => <option key={i}>{i}</option>)}</select></div>
      <div className="field"><label htmlFor="c-msg">Mensaje *</label><textarea id="c-msg" name="mensaje" rows={4} required /></div>
      <input name="sitio_web" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -9999 }} />
      {error && <p className="err" role="alert">{error} {error.includes("WhatsApp") && <a href={enlaceWhatsapp(contacto.whatsapp_numero, "Hola INGENIX")} target="_blank" rel="noopener" style={{ color: "var(--link)" }}>Abrir WhatsApp</a>}</p>}
      <div className="acts"><button className="btn" type="submit" disabled={enviando}>{enviando ? "Enviando…" : "Enviar mensaje"}</button></div>
    </form>
  );
}
