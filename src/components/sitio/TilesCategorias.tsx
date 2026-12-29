import Link from "next/link";
import type { Categoria, Producto } from "@/lib/datos";
import { urlCategoria } from "@/lib/urls";
import { ICONO_CATEGORIA, Icono } from "./Iconos";

const Flechita = () => <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;

/** Mosaico de categorías con su número de productos (o «Bajo pedido» si aún no hay). */
export function TilesCategorias({ cats, ps }: { cats: Categoria[]; ps: Producto[] }) {
  return (
    <ul className="cat-tiles">
      {cats.map((c) => {
        const n = ps.filter((p) => p.categoria_id === c.id).length;
        return (
          <li key={c.id}><Link href={urlCategoria(c.id)} className="spot">
            <span className="cat-tiles__txt"><span className="ico-b sm"><Icono n={ICONO_CATEGORIA[c.id] ?? "package"} tam={20} /></span><strong>{c.nombre}</strong><span>{n ? `${n} ${n === 1 ? "producto" : "productos"}` : "Bajo pedido"} <Flechita /></span></span>
          </Link></li>
        );
      })}
    </ul>
  );
}
