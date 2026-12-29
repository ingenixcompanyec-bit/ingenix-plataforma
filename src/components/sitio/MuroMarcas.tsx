"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Aliado } from "@/lib/datos";

const ORDEN_GRUPOS = ["Rodamientos", "Retenedores y sellos", "Bandas y transmisión", "Filtros", "Lubricantes y químicos", "Frenos y autopartes", "Bombas", "Material eléctrico", "Herramientas e instrumentos"];
const CORTO: Record<string, string> = { "Retenedores y sellos": "Retenedores", "Bandas y transmisión": "Bandas", "Lubricantes y químicos": "Lubricantes", "Frenos y autopartes": "Frenos", "Material eléctrico": "Eléctrico", "Herramientas e instrumentos": "Herramientas" };

/** Muro de logos, minimalista: solo logos sobre blanco, filtrables por tipo de producto. */
export function MuroMarcas({ marcas }: { marcas: Aliado[] }) {
  const grupos = useMemo(() => Array.from(new Set(marcas.map((m) => m.grupo || "Otras")))
    .sort((a, b) => (ORDEN_GRUPOS.indexOf(a) + 1 || 99) - (ORDEN_GRUPOS.indexOf(b) + 1 || 99)), [marcas]);
  const [g, setG] = useState("Todas");
  const visibles = marcas.filter((m) => g === "Todas" || (m.grupo || "Otras") === g);
  return (
    <div className="mm">
      <div className="mm-pills" role="group" aria-label="Filtrar por tipo de producto">
        {["Todas", ...grupos].map((n) => (
          <button key={n} type="button" aria-pressed={g === n} className={g === n ? "on" : ""} onClick={() => setG(n)}>{CORTO[n] ?? n}</button>
        ))}
      </div>
      <ul className="mm-grid" key={g}>
        {visibles.map((m, i) => {
          const cat = m.categorias?.[0];
          const logo = m.logo_url
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={m.logo_url} alt={m.nombre} loading="lazy" decoding="async" />
            : <span className="marca-txt">{m.nombre}</span>;
          return (
            <li key={m.id} style={{ "--i": i } as React.CSSProperties} title={m.nombre}>
              {cat ? <Link href={`/productos/${cat}`} aria-label={`${m.nombre}: ver productos`}>{logo}</Link> : <span>{logo}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
