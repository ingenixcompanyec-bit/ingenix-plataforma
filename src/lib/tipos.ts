/** Subclasificación por tipo dentro de una categoría (columna productos.tipo). */
export type Tipo = { id: string; nombre: string; ayuda: string };

export const TIPOS: Record<string, Tipo[]> = {
  rodamientos: [
    { id: "rigidos-bolas", nombre: "Rígidos de bolas", ayuda: "Una hilera, series 60, 62 y 63. Los más usados en motores, bombas y ventiladores." },
    { id: "bolas-rotula", nombre: "De bolas a rótula", ayuda: "Dos hileras de bolas que admiten desalineación del eje." },
    { id: "contacto-angular", nombre: "De contacto angular", ayuda: "Cargas combinadas radiales y axiales, como en bombas y husillos." },
    { id: "rodillos-cilindricos", nombre: "De rodillos cilíndricos", ayuda: "Altas cargas radiales: reductores, motores grandes y laminadoras." },
    { id: "rodillos-conicos", nombre: "De rodillos cónicos", ayuda: "Cargas radiales y axiales altas: ruedas, diferenciales y cajas reductoras." },
    { id: "rodillos-rotula", nombre: "De rodillos a rótula", ayuda: "Cargas muy altas con desalineación: transportadores, cribas y trituradoras." },
    { id: "agujas", nombre: "De agujas", ayuda: "Poco espacio radial: transmisiones, crucetas y bombas." },
    { id: "axiales", nombre: "Axiales (de empuje)", ayuda: "Solo carga axial: mesas giratorias, gatos y husillos verticales." },
    { id: "chumaceras", nombre: "Chumaceras y unidades", ayuda: "Rodamiento con soporte de piso, brida o tensor (UCP, UCF, UCT)." },
  ],
  bandas: [
    { id: "v-clasica", nombre: "En V clásicas", ayuda: "Secciones A, B, C y D para motores, compresores y bombas." },
    { id: "v-estrecha", nombre: "En V de perfil estrecho", ayuda: "SPZ, SPA, SPB, 3V y 5V: más potencia en menos espacio." },
    { id: "sincronicas", nombre: "Dentadas o sincrónicas", ayuda: "HTD, GT, T y XL: transmisión sin deslizamiento." },
    { id: "poly-v", nombre: "Poly-V o acanaladas", ayuda: "Perfiles PJ, PK y PL para alta velocidad y poleas pequeñas." },
    { id: "variadoras", nombre: "Variadoras", ayuda: "Para variadores de velocidad mecánicos." },
    { id: "planas", nombre: "Planas", ayuda: "Transmisión y transporte con bandas planas." },
    { id: "poleas", nombre: "Poleas y bujes", ayuda: "Poleas en V, sincrónicas y bujes cónicos." },
  ],
  filtros: [
    { id: "aire", nombre: "De aire", ayuda: "Para motores diésel, compresores y generadores." },
    { id: "aceite", nombre: "De aceite", ayuda: "Lubricante de motores diésel y equipos, enroscables o de cartucho." },
    { id: "combustible", nombre: "De combustible", ayuda: "Primarios, secundarios y separadores de agua para diésel." },
    { id: "hidraulicos", nombre: "Hidráulicos", ayuda: "Para aceite de sistemas hidráulicos, de succión, presión o retorno." },
    { id: "separadores", nombre: "Separadores aire-aceite", ayuda: "Para compresores de tornillo." },
  ],
  "filtros-automotrices": [
    { id: "aire", nombre: "De aire", ayuda: "De motor y de cabina (aire acondicionado)." },
    { id: "aceite", nombre: "De aceite", ayuda: "Enroscables y de cartucho para gasolina y diésel." },
    { id: "combustible", nombre: "De combustible", ayuda: "Para gasolina y diésel, en línea o en el tanque." },
  ],
};

export const tiposDe = (categoriaId: string) => TIPOS[categoriaId] ?? [];
export const nombreTipo = (categoriaId: string, id: string | null | undefined) => tiposDe(categoriaId).find((t) => t.id === id)?.nombre ?? null;
