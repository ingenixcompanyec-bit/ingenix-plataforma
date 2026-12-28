/** Fechas en la hora de Ecuador continental (UTC-5). */
export const ZONA = "America/Guayaquil";
export const fechaCorta = (iso: string | Date) =>
  new Intl.DateTimeFormat("es-EC", { timeZone: ZONA, day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(iso));
export const hora = (iso: string | Date) =>
  new Intl.DateTimeFormat("es-EC", { timeZone: ZONA, hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(iso));
export const fechaHora = (iso: string | Date) => `${fechaCorta(iso)} · ${hora(iso)}`;
/** $1.234,50 */
export const dinero = (n: number | null | undefined) =>
  n == null ? "—" : "$" + Number(n).toLocaleString("es-EC", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const enlaceWhatsapp = (numero: string | null | undefined, texto: string) =>
  `https://wa.me/${String(numero ?? "").replace(/\D/g, "")}?text=${encodeURIComponent(texto)}`;

export const ESTADOS_COT = [
  { valor: "nueva", texto: "Nueva" },
  { valor: "en_proceso", texto: "En proceso" },
  { valor: "cotizada", texto: "Cotizada" },
  { valor: "vendida", texto: "Vendida" },
  { valor: "perdida", texto: "Perdida" },
] as const;
export const ESTADOS_PED = [
  { valor: "pendiente_pago", texto: "Pendiente de pago" },
  { valor: "pagado", texto: "Pagado" },
  { valor: "preparando", texto: "Preparando" },
  { valor: "enviado", texto: "Enviado" },
  { valor: "entregado", texto: "Entregado" },
  { valor: "cancelado", texto: "Cancelado" },
] as const;
export const etiquetaEstado = (e: string) =>
  ESTADOS_COT.find((x) => x.valor === e)?.texto ?? ESTADOS_PED.find((x) => x.valor === e)?.texto ?? ({ pendiente: "Pendiente", atendido: "Atendido" } as Record<string, string>)[e] ?? e;
