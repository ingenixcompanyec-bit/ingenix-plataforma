import type { Metadata } from "next";
import { BotonAgregar } from "@/components/sitio/Interactivos";
import { Cobertura, CtaBand, Flecha, Hero, Intro, Tarjeta, img } from "@/components/sitio/Piezas";
import { servicios, sitio } from "@/lib/datos";

export const metadata: Metadata = { title: "Servicios de mantenimiento predictivo", description: "Termografía, análisis de vibraciones, aislamiento eléctrico, ultrasonido, planes de mantenimiento, escaneo 3D y análisis de gases en calderas en Tungurahua, Cotopaxi, Chimborazo y Pastaza.", alternates: { canonical: "/servicios" } };

export default async function Servicios() {
  const [s, sv] = await Promise.all([sitio(), servicios()]);
  return (
    <>
      <Hero ruta={[["/", "Inicio"], ["/servicios", "Servicios"]]} titulo="Servicios de mantenimiento predictivo" foto={img("banner-equipo")} />
      <Intro lead="Seis servicios basados en normas internacionales, con procedimientos documentados, equipos calibrados e informes que priorizan lo que hay que hacer. Puede contratarlos por visita o en un contrato anual de monitoreo de condición." titulo="¿No sabe qué servicio necesita?">
        <p style={{ marginBottom: 18 }}>Cuéntenos qué equipo le preocupa y le recomendamos la técnica adecuada.</p>
        <Flecha href="/contacto">Solicite una asesoría</Flecha>
      </Intro>
      <section style={{ paddingTop: "clamp(24px,4vw,48px)" }}><div className="wrap cards3">
        {sv.map((x) => (
          <Tarjeta key={x.id} foto={x.imagen_url} kicker="Servicio" titulo={x.nombre} texto={x.corto} href={`/servicios/${x.id}`} enlace="Ver el servicio"
            extra={<BotonAgregar estilo={{ marginTop: 16, display: "flex" }} item={{ clave: `s:${x.id}`, tipo: "servicio", ref: x.id, nombre: x.nombre, detalle: "Servicio", foto: x.imagen_url }} />} />
        ))}
      </div></section>
      <Cobertura sitio={s} />
      <CtaBand sitio={s} titulo="Contrato anual de monitoreo" texto="Rutas periódicas de termografía, vibraciones y ultrasonido con tendencias, para que sus paradas sean planificadas y no sorpresas." />
    </>
  );
}
