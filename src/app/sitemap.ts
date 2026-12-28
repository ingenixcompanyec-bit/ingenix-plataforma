import type { MetadataRoute } from "next";
import { categorias, productos, servicios } from "@/lib/datos";
import { urlCategoria, urlProducto } from "@/lib/urls";
import { env } from "@/lib/env";

export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fijas = ["", "/servicios", "/productos", "/envios", "/nosotros", "/marcas-y-clientes", "/contacto"];
  const [sv, cs, ps] = await Promise.all([servicios(), categorias(), productos()]);
  return [...fijas.map((p) => ({ url: `${env.sitioUrl}${p}`, changeFrequency: "weekly" as const, priority: p ? 0.8 : 1 })),
    ...sv.map((s) => ({ url: `${env.sitioUrl}/servicios/${s.id}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...cs.map((c) => ({ url: `${env.sitioUrl}${urlCategoria(c.id)}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...ps.map((p) => ({ url: `${env.sitioUrl}${urlProducto(p)}`, changeFrequency: "monthly" as const, priority: 0.6 }))];
}
