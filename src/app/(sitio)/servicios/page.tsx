import type { Metadata } from "next";
import { BotonAgregar } from "@/components/sitio/Interactivos";
import Link from "next/link";
import { Cobertura, CtaBand, Flecha, Foto, Hero, Intro, img } from "@/components/sitio/Piezas";
import { ICONO_SERVICIO, Icono } from "@/components/sitio/Iconos";
import { servicios, sitio } from "@/lib/datos";

export const metadata: Metadata = { title: "Servicios de mantenimiento predictivo", description: "Termografía, análisis de vibraciones, aislamiento eléctrico, ultrasonido, planes de mantenimiento, escaneo 3D y análisis de gases en calderas en Tungurahua, Cotopaxi, Chimborazo y Pastaza.", alternates: { canonical: "/servicios" } };

export default async function Servicios() {
  const [s, sv] = await Promise.all([sitio(), servicios()]);
  return (
    <>
      <Hero ruta={[["/", "Inicio"], ["/servicios", "Servicios"]]} titulo="Servicios de mantenimiento predictivo" foto={img("banner-equipo")} />
      <Intro lead="Siete servicios basados en normas internacionales, con procedimientos documentados, equipos calibrados e informes que priorizan lo que hay que hacer. Puede contratarlos por visita o en un contrato anual de monitoreo de condición." titulo="¿No sabe qué servicio necesita?">
        <p style={{ marginBottom: 18 }}>Cuéntenos qué equipo le preocupa y le recomendamos la técnica adecuada.</p>
        <Flecha href="/contacto">Solicite una asesoría</Flecha>
      </Intro>
      <section className="sv-portadas" aria-label="Servicios"><div className="wrap">
        {sv.map((x, i) => (
          <article key={x.id} className="sv-portada" style={{ zIndex: i + 1 }}>
            <Foto src={x.imagen_url} className="sv-portada__foto" sizes="(max-width: 1240px) 100vw, 1180px" prioridad={i === 0} />
            <div className="sv-portada__top">
              <span className="sv-portada__ico"><Icono n={ICONO_SERVICIO[x.id] ?? "wrench"} tam={26} /></span>
              <span className="sv-portada__num">{String(i + 1).padStart(2, "0")} / {String(sv.length).padStart(2, "0")}</span>
            </div>
            <div className="sv-portada__txt">
              <h2>{x.nombre}</h2>
              {x.corto && <p>{x.corto}</p>}
              <div className="sv-portada__acc">
                <Link href={`/servicios/${x.id}`} className="btn">Ver el servicio</Link>
                <BotonAgregar clase="btn ghost-w" item={{ clave: `s:${x.id}`, tipo: "servicio", ref: x.id, nombre: x.nombre, detalle: "Servicio", foto: x.imagen_url }} />
              </div>
            </div>
            <Link href={`/servicios/${x.id}`} className="sv-portada__link" aria-label={x.nombre} tabIndex={-1} />
          </article>
        ))}
      </div></section>
      <Cobertura sitio={s} />
      <CtaBand sitio={s} titulo="Contrato anual de monitoreo" texto="Rutas periódicas de termografía, vibraciones y ultrasonido con tendencias, para que sus paradas sean planificadas y no sorpresas." />
    </>
  );
}
