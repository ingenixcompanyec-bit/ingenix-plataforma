/** Cálculo de la compra: compartido por el navegador (vista previa) y el servidor (monto definitivo). */
export type TarifaEnvio = { id: string; provincia: string; ciudad: string; kg2: number; kg5: number; kg10: number };
export type ReglasTienda = { iva: number; gratisDesde: number | null };
export type Linea = { precio: number; cantidad: number; peso: number };

/** Peso por defecto cuando el producto aún no tiene peso cargado. */
export const PESO_DEFECTO = 0.5;
/** Límite por pago con tarjeta en Payphone (USD). */
export const MAX_PAYPHONE = 1000;
export const MIN_PAYPHONE = 1;

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/** Tarifa por peso: tramos de 2, 5 y 10 kg; sobre 10 kg se extiende el último tramo por kilo. */
export function costoEnvio(t: TarifaEnvio, kg: number) {
  if (kg <= 2) return Number(t.kg2);
  if (kg <= 5) return Number(t.kg5);
  if (kg <= 10) return Number(t.kg10);
  const porKg = Math.max(0, (Number(t.kg10) - Number(t.kg5)) / 5);
  return r2(Number(t.kg10) + Math.ceil(kg - 10) * porKg);
}

export function calcular(lineas: Linea[], reglas: ReglasTienda, entrega: { tipo: "envio" | "retiro"; tarifa?: TarifaEnvio | null }) {
  const subtotal = r2(lineas.reduce((a, l) => a + l.precio * l.cantidad, 0));
  const peso = Math.round(lineas.reduce((a, l) => a + (l.peso || PESO_DEFECTO) * l.cantidad, 0) * 1000) / 1000;
  const iva = Math.round(r2(subtotal * reglas.iva)) / 100;
  const gratis = reglas.gratisDesde != null && subtotal >= reglas.gratisDesde;
  const envio = entrega.tipo === "retiro" || gratis ? 0 : entrega.tarifa ? costoEnvio(entrega.tarifa, peso) : null;
  const total = r2(subtotal + iva + (envio ?? 0));
  return { subtotal, iva, envio, peso, total, gratis };
}
