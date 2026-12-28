import type { MetadataRoute } from "next";
import { servicios } from "@/lib/datos";
import { env } from "@/lib/env";

export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fijas = ["", "/servicios", "/productos", "/envios", "/nosotros", "/marcas-y-clientes", "/contacto"];
  const sv = await servicios();
  return [...fijas.map((p) => ({ url: `${env.sitioUrl}${p}`, changeFrequency: "weekly" as const, priority: p ? 0.8 : 1 })),
    ...sv.map((s) => ({ url: `${env.sitioUrl}/servicios/${s.id}`, changeFrequency: "monthly" as const, priority: 0.7 }))];
}
