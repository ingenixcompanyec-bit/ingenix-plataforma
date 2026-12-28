import { z } from "zod";

const texto = (max: number) => z.string().trim().min(1, "Obligatorio").max(max, `Máximo ${max} caracteres`);
const opcional = (max: number) => z.string().trim().max(max).optional().default("");
export const telefono = z.string().trim().regex(/^\+?[0-9 ()-]{7,20}$/, "Teléfono no válido (7 a 20 dígitos)");
export const correo = z.string().trim().toLowerCase().email("Correo no válido").max(160);
const trampa = z.string().max(0).optional().default(""); // campo anti-bots: debe llegar vacío

export const esquemaCotizacion = z.object({
  nombre: texto(120),
  empresa: opcional(160),
  provincia: opcional(60),
  ciudad: opcional(80),
  telefono,
  email: z.union([correo, z.literal("")]).optional().default(""),
  comentarios: opcional(2000),
  items: z.array(z.object({
    tipo: z.enum(["servicio", "producto", "especial"]),
    referencia_id: z.string().trim().max(80).optional().default(""),
    descripcion: texto(300),
    cantidad: z.number().int().min(1).max(100000),
  })).min(1, "Agregue al menos un ítem").max(100),
  sitio_web: trampa,
});

export const esquemaContacto = z.object({
  nombre: texto(120),
  empresa: opcional(160),
  telefono: z.union([telefono, z.literal("")]).optional().default(""),
  email: z.union([correo, z.literal("")]).optional().default(""),
  interes: opcional(120),
  mensaje: texto(2000),
  sitio_web: trampa,
}).refine((d) => d.telefono || d.email, { message: "Deje un teléfono o un correo", path: ["telefono"] });

export const esquemaPedido = z.object({
  nombre: texto(120),
  identificacion: z.string().trim().regex(/^\d{10}(\d{3})?$/, "Cédula (10 dígitos) o RUC (13 dígitos)"),
  email: correo,
  telefono,
  empresa: opcional(160),
  entrega: z.enum(["envio", "retiro"]),
  tarifa_id: z.string().trim().max(60).optional().default(""),
  direccion: opcional(300),
  notas: opcional(1000),
  metodo_pago: z.enum(["payphone", "transferencia"]),
  items: z.array(z.object({ id: z.string().uuid(), cantidad: z.number().int().min(1).max(10000) })).min(1, "Su bolsa está vacía").max(60),
  sitio_web: trampa,
}).refine((d) => d.entrega === "retiro" || (d.tarifa_id && d.direccion.length >= 5), { message: "Elija la ciudad de destino y escriba la dirección", path: ["direccion"] });
