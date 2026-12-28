"use client";
import { useState } from "react";

type Fila = [string, string, string, string];
type Seccion = { s: string; f: Fila[] };

/** Plantillas de ficha técnica por tipo de producto (se pueden editar libremente). */
const PLANTILLAS: Record<string, Seccion[]> = {
  "Rodamiento": [
    { s: "Dimensiones", f: [["d", "Diámetro interior", "", "mm"], ["D", "Diámetro exterior", "", "mm"], ["B", "Ancho", "", "mm"]] },
    { s: "Datos de cálculo", f: [["C", "Capacidad de carga dinámica básica", "", "kN"], ["C₀", "Capacidad de carga estática básica", "", "kN"], ["n", "Velocidad límite (lubricación con grasa)", "", "r/min"]] },
    { s: "Variantes disponibles", f: [["", "Abierto", "Sin protección", ""], ["ZZ / 2Z", "Blindado", "Tapas metálicas a ambos lados", ""], ["2RS / 2RSH", "Sellado", "Sellos de caucho a ambos lados", ""]] },
  ],
  "Filtro": [
    { s: "Dimensiones", f: [["", "Diámetro exterior", "", "mm"], ["", "Rosca", "", ""], ["", "Largo", "", "mm"], ["", "Diámetro exterior del empaque", "", "mm"], ["", "Diámetro interior del empaque", "", "mm"]] },
    { s: "Desempeño", f: [["", "Eficiencia", "", ""], ["", "Norma de ensayo", "", ""], ["", "Válvula antidrenaje", "", ""], ["", "Válvula de alivio (bypass)", "", "bar"], ["", "Medio filtrante", "", ""]] },
    { s: "Tipo", f: [["", "Tipo", "", ""], ["", "Estilo", "", ""]] },
  ],
  "Banda": [
    { s: "Dimensiones", f: [["", "Sección", "", ""], ["", "Longitud exterior", "", "mm"], ["", "Ancho superior", "", "mm"], ["", "Altura", "", "mm"]] },
    { s: "Material", f: [["", "Construcción", "", ""], ["", "Temperatura de trabajo", "", "°C"]] },
  ],
};

/**
 * Editor visual de la ficha técnica: secciones con filas (símbolo, propiedad, valor, unidad).
 * Guarda el resultado como JSON en un campo oculto, así el formulario del panel no cambia.
 */
export function EditorFicha({ nombre, inicial, etiqueta, ayuda }: { nombre: string; inicial: unknown; etiqueta: string; ayuda?: string }) {
  const [secs, setSecs] = useState<Seccion[]>(Array.isArray(inicial) ? (inicial as Seccion[]) : []);
  const cambiar = (fn: (s: Seccion[]) => void) => setSecs((prev) => { const c: Seccion[] = structuredClone(prev); fn(c); return c; });
  return (
    <div className="adm-field adm-field--full adm-ficha">
      <span className="t-label">{etiqueta}</span>
      {ayuda && <span className="t-caption soft">{ayuda}</span>}
      <input type="hidden" name={nombre} value={JSON.stringify(secs.filter((s) => s.s.trim() || s.f.length))} />
      {secs.length === 0 && (
        <div className="adm-ficha__vacia">
          <p className="t-body-s soft">Esta ficha está vacía. Empiece con una plantilla o agregue una sección.</p>
          <div className="adm-ficha__plantillas">
            {Object.keys(PLANTILLAS).map((k) => <button type="button" key={k} className="cta cta--small cta--ghost t-button" onClick={() => setSecs(structuredClone(PLANTILLAS[k]))}>Plantilla: {k}</button>)}
          </div>
        </div>
      )}
      {secs.map((sec, i) => (
        <fieldset key={i} className="adm-ficha__sec">
          <div className="adm-ficha__cab">
            <input aria-label="Nombre de la sección" className="adm-ficha__titulo" value={sec.s} placeholder="Nombre de la sección (Ej.: Dimensiones)" onChange={(e) => cambiar((c) => { c[i].s = e.target.value; })} />
            <button type="button" className="adm-ficha__mini" disabled={i === 0} onClick={() => cambiar((c) => { [c[i - 1], c[i]] = [c[i], c[i - 1]]; })} aria-label="Subir sección">↑</button>
            <button type="button" className="adm-ficha__mini" disabled={i === secs.length - 1} onClick={() => cambiar((c) => { [c[i + 1], c[i]] = [c[i], c[i + 1]]; })} aria-label="Bajar sección">↓</button>
            <button type="button" className="adm-ficha__mini adm-ficha__quitar" onClick={() => { if (confirm(`¿Quitar la sección «${sec.s || "sin nombre"}»?`)) cambiar((c) => { c.splice(i, 1); }); }} aria-label="Quitar sección">Quitar</button>
          </div>
          <div className="adm-ficha__tabla" role="table" aria-label={sec.s}>
            <div className="adm-ficha__fila adm-ficha__fila--cab" role="row"><span role="columnheader">Símbolo</span><span role="columnheader">Propiedad</span><span role="columnheader">Valor</span><span role="columnheader">Unidad</span><span /></div>
            {sec.f.map((f, j) => (
              <div className="adm-ficha__fila" role="row" key={j}>
                {(["Símbolo", "Propiedad", "Valor", "Unidad"] as const).map((lbl, k) => (
                  <input key={k} aria-label={lbl} value={f[k]} placeholder={["d", "Diámetro interior", "25", "mm"][k]} onChange={(e) => cambiar((c) => { c[i].f[j][k] = e.target.value; })} />
                ))}
                <button type="button" className="adm-ficha__mini" onClick={() => cambiar((c) => { c[i].f.splice(j, 1); })} aria-label="Quitar fila">✕</button>
              </div>
            ))}
          </div>
          <button type="button" className="adm-ficha__agregar" onClick={() => cambiar((c) => { c[i].f.push(["", "", "", ""]); })}>+ Agregar fila</button>
        </fieldset>
      ))}
      {secs.length > 0 && <button type="button" className="cta cta--small cta--ghost t-button" style={{ justifySelf: "start" }} onClick={() => cambiar((c) => { c.push({ s: "", f: [["", "", "", ""]] }); })}>+ Agregar sección</button>}
    </div>
  );
}
