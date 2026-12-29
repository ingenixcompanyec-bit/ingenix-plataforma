import Link from "next/link";
import type { Aliado } from "@/lib/datos";

/** Logo de una marca: imagen si existe; si no, el nombre compuesto como logotipo. */
export function LogoMarca({ a, nombre }: { a?: Aliado | null; nombre?: string }) {
  const n = a?.nombre ?? nombre ?? "";
  // eslint-disable-next-line @next/next/no-img-element
  return a?.logo_url ? <img src={a.logo_url} alt={n} loading="lazy" decoding="async" /> : <span className="marca-txt">{n}</span>;
}

/** Cabecera de marca en la ficha de producto: una sola marca, con su logo. */
export function MarcaFicha({ marca, propia }: { marca: string | null; propia: Aliado | null; otras?: Aliado[] }) {
  if (!marca) return null;
  return (
    <div className="marca-ficha">
      <Link href="/marcas-y-clientes" className="marca-ficha__logo" aria-label={`Marca ${marca}`}><LogoMarca a={propia} nombre={marca} /></Link>
      <span><small>Marca</small><strong>{marca}</strong></span>
    </div>
  );
}
