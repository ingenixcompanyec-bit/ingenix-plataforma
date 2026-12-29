import Image from "next/image";
import Link from "next/link";
import type { Categoria, Producto } from "@/lib/datos";
import { urlCategoria } from "@/lib/urls";

const Flechita = () => <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;

/** Mosaico de categorías con su número de productos (o «Bajo pedido» si aún no hay). */
export function TilesCategorias({ cats, ps }: { cats: Categoria[]; ps: Producto[] }) {
  return (
    <ul className="cat-tiles">
      {cats.map((c) => {
        const n = ps.filter((p) => p.categoria_id === c.id).length;
        return (
          <li key={c.id}><Link href={urlCategoria(c.id)}>
            <span className="cat-tiles__foto">{c.imagen_url && <Image src={c.imagen_url} alt="" fill sizes="(max-width: 700px) 100vw, 380px" style={{ objectFit: "cover" }} />}</span>
            <span className="cat-tiles__txt"><strong>{c.nombre}</strong><span>{n ? `${n} ${n === 1 ? "producto" : "productos"}` : "Bajo pedido"} <Flechita /></span></span>
          </Link></li>
        );
      })}
    </ul>
  );
}
