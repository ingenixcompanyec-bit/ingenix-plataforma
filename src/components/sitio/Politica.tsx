/**
 * Política de envíos y devoluciones. Redacción propia, alineada con la Ley Orgánica de Defensa
 * del Consumidor (art. 45, derecho de devolución) y la Ley de Comercio Electrónico del Ecuador.
 * Ofrecemos 15 días: cubre el plazo legal y da margen al cliente industrial.
 */
import { Icono } from "./Iconos";

const ICONOS = ["truck", "package", "box", "undo-2", "credit-card", "shield-check", "headset"];
const SECCIONES: { t: string; items: string[] }[] = [
  { t: "Despacho", items: [
    "Pedidos pagados o confirmados de lunes a viernes antes de las 12:00 salen el mismo día. Los demás, el siguiente día hábil.",
    "Si un producto no está en stock, le avisamos el plazo antes de cobrar. Usted decide si espera, cambia de referencia o cancela sin costo.",
    "Le enviamos la guía de Servientrega para que siga su paquete.",
  ] },
  { t: "Costo y tiempo de entrega", items: [
    "El envío se calcula por peso y ciudad con la tarifa vigente de Servientrega y se muestra antes de pagar. Retiro en nuestra bodega de Ambato: gratis.",
    "Entrega estimada de 24 a 72 horas laborables según el destino. Galápagos y zonas rurales pueden tardar más.",
    "Motores, bombas y pedidos de más de 30 kg viajan por transporte de carga; cotizamos ese flete aparte.",
  ] },
  { t: "Al recibir su pedido", items: [
    "Revise el paquete frente al transportista. Si llega golpeado, abierto o mojado, anótelo en la guía y tome fotos.",
    "Repórtenos cualquier daño, faltante o referencia equivocada dentro de 48 horas. Lo reponemos sin costo para usted.",
  ] },
  { t: "Devoluciones", items: [
    "Tiene 15 días desde que recibe el producto para devolverlo, sin dar explicaciones (art. 45 de la Ley Orgánica de Defensa del Consumidor).",
    "El producto debe estar en el mismo estado en que lo recibió: sin instalar ni usar, con su empaque, etiquetas y accesorios.",
    "Un rodamiento montado, un filtro instalado, un retenedor colocado o un lubricante abierto ya no está en el mismo estado y no puede devolverse por desistimiento; sí aplica la garantía si tiene un defecto.",
    "Si la devolución es por un error nuestro o un defecto, nosotros pagamos el envío. Si es por desistimiento, el envío de regreso corre por su cuenta.",
    "Los productos importados o fabricados a su medida se lo indicamos por escrito antes de confirmar el pedido.",
  ] },
  { t: "Reembolsos", items: [
    "Devolvemos el dinero por el mismo medio de pago en máximo 10 días hábiles desde que recibimos el producto. Una nota de crédito solo si usted la prefiere.",
    "En pagos con tarjeta, el banco puede tardar unos días más en reflejar el reverso.",
  ] },
  { t: "Garantía", items: [
    "Todos los productos tienen la garantía de su fabricante contra defectos de fabricación. Nosotros gestionamos el reclamo por usted.",
    "La garantía no cubre desgaste normal, montaje incorrecto, falta de lubricación, sobrecarga ni uso fuera de las especificaciones. Si lo necesita, revisamos la falla con nuestras técnicas de diagnóstico y le entregamos un informe.",
  ] },
  { t: "Cómo solicitarlo", items: [
    "Escríbanos por WhatsApp o correo con su número de pedido, fotos y el motivo. Le respondemos en un día hábil con los pasos y la dirección de envío.",
    "Si no queda conforme, puede acudir a la Defensoría del Pueblo, la autoridad de protección al consumidor en el Ecuador.",
  ] },
];

export function Politica() {
  return (
    <section id="politica"><div className="wrap pol">
      <h2>Política de envíos y devoluciones</h2>
      <div className="pol-list">
        {SECCIONES.map((s, i) => (
          <details key={s.t} id={`pol-${i + 1}`} open={i < 1}>
            <summary><span className="ico-b sm"><Icono n={ICONOS[i]} tam={20} /></span>{s.t}</summary>
            <ul>{s.items.map((x) => <li key={x}>{x}</li>)}</ul>
          </details>
        ))}
      </div>
      <p className="note">Vigente desde el 29 de diciembre de 2026. Estas condiciones complementan, y nunca reducen, sus derechos según la Ley Orgánica de Defensa del Consumidor.</p>
    </div></section>
  );
}
