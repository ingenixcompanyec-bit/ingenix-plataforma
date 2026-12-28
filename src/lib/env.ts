/** Configuración centralizada. Las variables sin NEXT_PUBLIC_ solo existen en el servidor. */
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "";
export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "",
  supabaseSecret: process.env.SUPABASE_SECRET_KEY ?? "",
  sitioUrl: (process.env.NEXT_PUBLIC_SITIO_URL || vercel || "http://localhost:3000").replace(/\/$/, ""),
  zonaHoraria: "America/Guayaquil",
};
export const conBaseDeDatos = () => Boolean(env.supabaseUrl && env.supabaseKey);
