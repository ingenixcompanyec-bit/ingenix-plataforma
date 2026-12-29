import Link from "next/link";
import type { Aliado } from "@/lib/datos";

/** Logo de una marca: imagen si existe; si no, el nombre compuesto como logotipo. */
export function LogoMarca({ a, nombre }: { a?: Aliado | null; nombre?: string }) {
  const n = a?.nombre ?? nombre ?? "";
  // eslint-disable-next-line @next/next/no-img-element
  return a?.logo_url ? <img src={a.logo_url} alt={n} loading="lazy" decoding="async" /> : <span className="marca-txt">{n}</span>;
}

/**
 * Cabecera de marca en la ficha de producto. Con marca definida muestra su logo;
 * sin marca, indica "Multimarca" y los logos de las marcas que se ofrecen en esa categoría.
 */
export function MarcaFicha({ marca, propia, otras }: { marca: string | null; propia: Aliado | null; otras: Aliado[] }) {
  if (marca) {
    return (
      <div className="marca-ficha">
        <Link href="/marcas-y-clientes#marcas" className="marca-ficha__logo" aria-label={`Marca ${marca}`}><LogoMarca a={propia} nombre={marca} /></Link>
        <span><small>Marca</small><strong>{marca}</strong></span>
      </div>
    );
  }
  return (
    <div className="marca-ficha marca-ficha--multi">
      <span><small>Marca</small><strong>Multimarca</strong></span>
      {otras.length > 0 && (
        <ul aria-label="Marcas disponibles para esta referencia">
          {otras.slice(0, 6).map((a) => <li key={a.id} title={a.nombre}><LogoMarca a={a} /></li>)}
        </ul>
      )}
    </div>
  );
}
