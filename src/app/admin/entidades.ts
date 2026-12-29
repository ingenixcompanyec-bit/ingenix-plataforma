import type { DefCampo, Rol } from "@/lib/admin";

/**
 * Registro central de lo que el panel puede editar. Cada entidad define su tabla, el rol mínimo,
 * los campos del formulario y las rutas públicas que se regeneran al guardar.
 * Agregar un campo editable = agregarlo aquí (y a la tabla en Supabase).
 */
export type Entidad = { tabla: string; rol: Rol; campos: DefCampo[]; revalidar: string[]; unico?: boolean; orden?: string };
const SI_NO = (n: string, e: string): DefCampo => ({ nombre: n, etiqueta: e, tipo: "booleano" });
const ID = (ej: string): DefCampo => ({ nombre: "id", etiqueta: "Identificador web (minúsculas y guiones)", tipo: "texto", requerido: true, ayuda: `Ej.: ${ej}. Cambiarlo cambia la dirección de la página.` });

export const ENTIDADES = {
  servicios: {
    tabla: "servicios", rol: "admin", revalidar: ["/", "/servicios", "/servicios/[id]"], orden: "orden",
    campos: [
      { nombre: "nombre", etiqueta: "Nombre", tipo: "texto", requerido: true },
      ID("termografia → /servicios/termografia"),
      { nombre: "imagen_url", etiqueta: "Fotografía", tipo: "imagen", ancho: "completo" },
      { nombre: "corto", etiqueta: "Resumen (tarjetas)", tipo: "texto", ancho: "completo" },
      { nombre: "titulo", etiqueta: "Título de la portada", tipo: "texto", ancho: "completo" },
      { nombre: "intro", etiqueta: "Introducción", tipo: "area" },
      { nombre: "aplica", etiqueta: "Dónde aplica (uno por línea)", tipo: "lista" },
      { nombre: "entrega", etiqueta: "Qué recibe el cliente (uno por línea)", tipo: "lista" },
      { nombre: "normas", etiqueta: "Normas (una por línea)", tipo: "lista" },
      { nombre: "beneficios", etiqueta: "Beneficios (JSON)", tipo: "json", ayuda: '[{"t":"Título","d":"Descripción"}]' },
      { nombre: "orden", etiqueta: "Orden", tipo: "numero" },
      SI_NO("activo", "Visible en el sitio"),
    ],
  },
  lineas: {
    tabla: "lineas", rol: "admin", revalidar: ["/", "/productos"], orden: "orden",
    campos: [
      { nombre: "nombre", etiqueta: "Nombre", tipo: "texto", requerido: true },
      ID("industrial"),
      { nombre: "descripcion", etiqueta: "Descripción corta", tipo: "area", ancho: "completo" },
      { nombre: "imagen_url", etiqueta: "Fotografía", tipo: "imagen", ancho: "completo" },
      { nombre: "orden", etiqueta: "Orden", tipo: "numero" },
      SI_NO("activa", "Visible en el sitio"),
    ],
  },
  categorias: {
    tabla: "categorias", rol: "admin", revalidar: ["/", "/productos"], orden: "orden",
    campos: [
      { nombre: "nombre", etiqueta: "Nombre", tipo: "texto", requerido: true },
      ID("rodamientos"),
      { nombre: "linea_id", etiqueta: "Línea", tipo: "seleccion", requerido: true },
      { nombre: "imagen_url", etiqueta: "Fotografía", tipo: "imagen", ancho: "completo" },
      { nombre: "orden", etiqueta: "Orden", tipo: "numero" },
      SI_NO("activa", "Visible en el sitio"),
    ],
  },
  productos: {
    tabla: "productos", rol: "admin", revalidar: ["/productos", "/productos/[cat]", "/productos/[cat]/[item]"], orden: "orden",
    campos: [
      { nombre: "nombre", etiqueta: "Nombre", tipo: "texto", requerido: true },
      { nombre: "categoria_id", etiqueta: "Categoría", tipo: "seleccion", requerido: true },
      { nombre: "tipo", etiqueta: "Tipo (subclasificación)", tipo: "seleccion", ayuda: "Para rodamientos, bandas y filtros: elija el tipo para que aparezca en su filtro. En otras categorías déjelo vacío." },
      { nombre: "referencia", etiqueta: "Referencia", tipo: "texto", ayuda: "Ej.: 6205-2RS" },
      { nombre: "marca", etiqueta: "Marca", tipo: "seleccion", requerido: true, ayuda: "Una sola marca por producto. Para una marca nueva, créela primero en Marcas." },
      { nombre: "especificacion", etiqueta: "Especificación", tipo: "texto", ancho: "completo" },
      { nombre: "aplicacion", etiqueta: "Aplicación (filtro del catálogo)", tipo: "texto" },
      { nombre: "imagen_url", etiqueta: "Fotografía real del producto (si se deja vacía, la ficha va sin foto)", tipo: "imagen", ancho: "completo" },
      { nombre: "especificaciones", etiqueta: "Ficha técnica", tipo: "ficha", ayuda: "Secciones como en el catálogo del fabricante. En rodamientos, los símbolos d, D y B dibujan el esquema de dimensiones automáticamente." },
      { nombre: "equivalencias", etiqueta: "Equivalencias / referencias cruzadas (una por línea)", tipo: "lista", ayuda: "Ej.: SKF 6205-2RSH · NSK 6205DDU · Fram PH3614" },
      { nombre: "aplicaciones", etiqueta: "Vehículos o equipos donde se usa (uno por línea)", tipo: "lista", ayuda: "Ej.: Kia Soluto 1.4 (2019 en adelante)" },
      { nombre: "esquema_url", etiqueta: "Esquema de dimensiones (opcional: reemplaza al dibujo automático)", tipo: "imagen", ancho: "completo" },
      { nombre: "ficha_url", etiqueta: "Ficha técnica del fabricante (enlace PDF, opcional)", tipo: "texto", ancho: "completo" },
      { nombre: "precio", etiqueta: "Precio sin IVA (USD)", tipo: "numero" },
      SI_NO("mostrar_precio", "Mostrar el precio y permitir la compra en línea"),
      { nombre: "peso_kg", etiqueta: "Peso con empaque (kg)", tipo: "numero", ayuda: "Se usa para calcular el envío. Si se deja vacío se asume 0,5 kg." },
      { nombre: "orden", etiqueta: "Orden", tipo: "numero" },
      SI_NO("destacado", "Destacado"),
      SI_NO("activo", "Visible en el sitio"),
    ],
  },
  tienda: {
    tabla: "configuracion_sitio", rol: "admin", unico: true, revalidar: ["/bolsa", "/pago/listo"],
    campos: [
      SI_NO("tienda_activa", "Compra en línea activa"),
      { nombre: "iva_porcentaje", etiqueta: "IVA (%)", tipo: "numero", requerido: true, ayuda: "Ecuador: 15 %" },
      { nombre: "envio_gratis_desde", etiqueta: "Envío gratis desde (USD sin IVA, opcional)", tipo: "numero" },
      { nombre: "retiro_en_local", etiqueta: "Texto de retiro en bodega", tipo: "texto", ancho: "completo" },
      { nombre: "datos_transferencia", etiqueta: "Datos para transferencia bancaria", tipo: "area", ancho: "completo", ayuda: "Banco, tipo y número de cuenta, titular y RUC. Se muestran al cliente que elige transferencia." },
    ],
  },
  zonas: {
    tabla: "zonas_envio", rol: "admin", revalidar: ["/envios"], orden: "orden",
    campos: [
      { nombre: "id", etiqueta: "Nombre de la zona", tipo: "texto", requerido: true },
      { nombre: "tiempo", etiqueta: "Tiempo de entrega", tipo: "texto", requerido: true, ayuda: "Ej.: 24 horas" },
      { nombre: "descripcion", etiqueta: "Descripción", tipo: "texto", ancho: "completo" },
      { nombre: "orden", etiqueta: "Orden", tipo: "numero" },
    ],
  },
  tarifas: {
    tabla: "tarifas_envio", rol: "admin", revalidar: ["/envios"], orden: "orden",
    campos: [
      { nombre: "provincia", etiqueta: "Provincia", tipo: "texto", requerido: true },
      { nombre: "ciudad", etiqueta: "Ciudad de destino", tipo: "texto", requerido: true },
      { nombre: "kg2", etiqueta: "2 kg (USD)", tipo: "numero", requerido: true },
      { nombre: "kg5", etiqueta: "5 kg (USD)", tipo: "numero", requerido: true },
      { nombre: "kg10", etiqueta: "10 kg (USD)", tipo: "numero", requerido: true },
      { nombre: "zona_id", etiqueta: "Zona", tipo: "seleccion", requerido: true },
      { nombre: "orden", etiqueta: "Orden", tipo: "numero" },
    ],
  },
  aliados: {
    tabla: "aliados", rol: "admin", revalidar: ["/", "/marcas-y-clientes"], orden: "orden",
    campos: [
      { nombre: "nombre", etiqueta: "Nombre de la marca o empresa", tipo: "texto", requerido: true },
      { nombre: "tipo", etiqueta: "Sección", tipo: "seleccion", requerido: true },
      { nombre: "logo_url", etiqueta: "Logo (PNG o WebP con fondo transparente, de preferencia horizontal)", tipo: "imagen", ancho: "completo" },
      { nombre: "enlace", etiqueta: "Sitio web (opcional)", tipo: "texto", ayuda: "Ej.: https://www.grundfos.com" },
      { nombre: "grupo", etiqueta: "Grupo en el muro de marcas", tipo: "texto", ayuda: "Ej.: Rodamientos, Filtros, Lubricantes, Bombas, Material eléctrico" },
      { nombre: "categorias", etiqueta: "Categorías donde se ofrece (identificadores, una por línea)", tipo: "lista", ayuda: "Ej.: rodamientos, filtros, lubricantes. Sus logos salen en las páginas de esos productos." },
      { nombre: "descripcion", etiqueta: "Texto corto (opcional)", tipo: "texto", ancho: "completo", ayuda: "Ej.: Rodamientos de bolas y rodillos" },
      { nombre: "orden", etiqueta: "Orden", tipo: "numero" },
      SI_NO("activo", "Visible en el sitio"),
    ],
  },
  sitio: {
    tabla: "configuracion_sitio", rol: "admin", unico: true, revalidar: ["/", "/contacto", "/nosotros", "/envios"],
    campos: [
      { nombre: "telefono", etiqueta: "Teléfono", tipo: "texto" },
      { nombre: "whatsapp_numero", etiqueta: "WhatsApp (5939…)", tipo: "texto", ayuda: "Solo números con código de país. Ej.: 593991234567" },
      { nombre: "email", etiqueta: "Correo", tipo: "texto" },
      { nombre: "horario", etiqueta: "Horario de atención", tipo: "texto" },
      { nombre: "direccion", etiqueta: "Dirección", tipo: "texto", ancho: "completo" },
      { nombre: "redes", etiqueta: "Redes sociales (JSON)", tipo: "json", ayuda: '{"facebook":"https://…","instagram":"https://…","linkedin":"https://…"}' },
      SI_NO("datos_de_ejemplo", "Mostrar el aviso «Datos de contacto de ejemplo» (desmárquelo cuando los datos sean reales)"),
      { nombre: "hero_titulo", etiqueta: "Portada: frase principal", tipo: "texto", ancho: "completo" },
      { nombre: "hero_texto", etiqueta: "Portada: texto de introducción", tipo: "area" },
      { nombre: "hero_imagen_url", etiqueta: "Portada: fotografía", tipo: "imagen", ancho: "completo" },
      { nombre: "mision", etiqueta: "Misión", tipo: "area" },
      { nombre: "vision", etiqueta: "Visión", tipo: "area" },
      { nombre: "cobertura", etiqueta: "Cobertura (JSON)", tipo: "json", ayuda: '[{"n":"Tungurahua","d":"Base en Ambato…"}]' },
      { nombre: "ventajas", etiqueta: "Por qué INGENIX (JSON)", tipo: "json", ayuda: '[{"t":"Título","d":"Texto","img":"/img/bombas.webp"}]' },
      { nombre: "valores", etiqueta: "Valores (JSON)", tipo: "json", ayuda: '[{"t":"Valor","d":"Descripción"}]' },
      { nombre: "envios_fuente", etiqueta: "Envíos: fuente de las tarifas", tipo: "area" },
    ],
  },
} satisfies Record<string, Entidad>;

export type NombreEntidad = keyof typeof ENTIDADES;
