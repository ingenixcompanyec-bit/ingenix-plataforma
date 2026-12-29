import type { Metadata } from "next";
import { Flecha, Hero } from "@/components/sitio/Piezas";
import { aliados, type Aliado } from "@/lib/datos";
import { MuroMarcas } from "@/components/sitio/MuroMarcas";

export const metadata: Metadata = {
  title: "Marcas que comercializamos",
  description: "Marcas de rodamientos, filtros, lubricantes, bandas, retenedores, frenos, bombas, material eléctrico y herramientas que INGENIX comercializa, y empresas del Ecuador que confían en nuestro mantenimiento predictivo.",
  alternates: { canonical: "/marcas-y-clientes" },
};

/** Muro de logos. Mientras no haya logos cargados, muestra espacios reservados. */
function Muro({ items, vacios, etiqueta }: { items: Aliado[]; vacios: number; etiqueta: string }) {
  if (!items.length) {
    return (
      <ul className="logos" aria-label={etiqueta}>
        {Array.from({ length: vacios }, (_, i) => <li key={i} className="logo logo--vacio" aria-hidden="true"><span>Espacio para logo</span></li>)}
      </ul>
    );
  }
  return (
    <ul className="logos" aria-label={etiqueta}>
      {items.map((a) => {
        const interior = (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {a.logo_url ? <img src={a.logo_url} alt={a.nombre} loading="lazy" decoding="async" /> : <strong className="logo__nombre">{a.nombre}</strong>}
            {a.descripcion ? <small>{a.descripcion}</small> : null}
          </>
        );
        return (
          <li key={a.id} className="logo">
            {a.enlace ? <a href={a.enlace} target="_blank" rel="noopener noreferrer" aria-label={`${a.nombre} (abre en otra pestaña)`}>{interior}</a> : <div>{interior}</div>}
          </li>
        );
      })}
    </ul>
  );
}

export default async function MarcasYClientes() {
  const { marcas, clientes } = await aliados();
  return (
    <>
      <Hero ruta={[["/", "Inicio"], ["/marcas-y-clientes", "Marcas"]]} titulo="Marcas que comercializamos" />
      <section id="marcas" style={{ paddingTop: 0 }}><div className="wrap">
        {marcas.length ? <MuroMarcas marcas={marcas} /> : <Muro items={marcas} vacios={12} etiqueta="Marcas que comercializamos" />}
        <p className="mm-legal">¿No ve su marca? <Flecha href="/contacto">La conseguimos bajo pedido</Flecha></p>
        <p className="mm-legal">Las marcas y logotipos pertenecen a sus dueños y se muestran solo para identificar los productos que comercializamos.</p>
      </div></section>
      {clientes.length > 0 && (
        <section id="clientes"><div className="wrap">
          <h2>Empresas que confían en nosotros</h2>
          <Muro items={clientes} vacios={0} etiqueta="Empresas que confían en nosotros" />
        </div></section>
      )}
    </>
  );
}
