// Genera supabase/migrations/..._datos_iniciales.sql y src/lib/semilla.json desde el data.js del sitio estático.
import fs from 'node:fs'; import vm from 'node:vm';
const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(process.argv[2], 'utf8'), ctx);
const S = ctx.window.SITE, E = S.empresa;
const IMG = { termo:'termografia', vib:'vibraciones', aisl:'aislamiento', ultra:'mecanico', plan:'planes', scan:'escaneo', rod:'rodamientos', banda:'bandas', ret:'retenedores', filtro:'filtros', engrane:'repuestos', motor:'equipos', zona:'chimborazo', bombas:'bombas', equipo:'banner-equipo', control:'control' };
const img = k => `/img/${IMG[k] ?? k}.webp`;
const q = v => v == null ? 'null' : `'${String(v).replace(/'/g, "''")}'`;
const arr = a => `array[${a.map(q).join(',')}]::text[]`;
const js = o => `${q(JSON.stringify(o))}::jsonb`;
const sem = {
  sitio: { nombre_comercial: 'INGENIX', telefono: E.telefono, whatsapp_numero: E.whatsapp, email: E.correo, direccion: E.direccion, horario: E.horario, redes: {}, datos_de_ejemplo: true,
    hero_titulo: 'Que ninguna máquina se detenga por sorpresa', hero_texto: null, hero_imagen_url: '/img/hero.webp',
    mision: 'Ayudamos a industrias, empresas públicas y negocios del centro del Ecuador a mantener sus equipos operando: medimos su condición real con tecnología predictiva, convertimos esos datos en decisiones de mantenimiento claras y suministramos la maquinaria, los equipos y los repuestos adecuados de marcas confiables.',
    vision: 'Ser la empresa de referencia en mantenimiento predictivo y suministro de equipos y repuestos industriales de la región, reconocida por la precisión de sus diagnósticos, la calidad de sus productos y su capacidad de ayudar a sus clientes a operar con más confiabilidad y menos costo.',
    cobertura: E.provincias, ventajas: S.ventajas.map(v => ({ t: v.t, d: v.d, img: img(v.art) })), valores: S.valores.map(([t, d]) => ({ t, d })), envios_fuente: S.envios.fuente },
  servicios: S.servicios.map((s, i) => ({ id: s.id, nombre: s.nombre, corto: s.corto, titulo: s.titulo, intro: s.intro, imagen_url: img(s.art), aplica: s.aplica, entrega: s.entrega, normas: s.normas, beneficios: s.beneficios.map(([t, d]) => ({ t, d })), orden: i + 1, activo: true })),
  categorias: S.categorias.map((c, i) => ({ id: c.id, nombre: c.nombre, imagen_url: img(c.art), orden: i + 1, activa: true })),
  productos: S.productos.map((p, i) => ({ id: `00000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`, categoria_id: p.cat, nombre: p.nombre, referencia: p.ref, aplicacion: p.aplic, especificacion: p.spec, marca: null, imagen_url: null, precio: null, mostrar_precio: false, destacado: false, orden: i + 1, activo: true })),
  zonas: Object.entries(S.envios.zonas).map(([id, z], i) => ({ id, tiempo: z.t, descripcion: z.d, orden: i + 1 })),
  tarifas: S.envios.filas.map(([provincia, ciudad, kg2, kg5, kg10, zona_id], i) => ({ id: `00000000-0000-4000-9000-${String(i + 1).padStart(12, '0')}`, provincia, ciudad, kg2, kg5, kg10, zona_id, orden: i + 1 })),
};
fs.writeFileSync(process.argv[3], JSON.stringify(sem, null, 1));
const s = sem.sitio; let sql = `-- 03 · Datos iniciales (contenido del sitio estático v4). Datos de contacto DE EJEMPLO.\n`;
sql += `insert into public.configuracion_sitio (id, nombre_comercial, telefono, whatsapp_numero, email, direccion, horario, redes, datos_de_ejemplo, hero_titulo, hero_imagen_url, mision, vision, cobertura, ventajas, valores, envios_fuente) values (1, ${q(s.nombre_comercial)}, ${q(s.telefono)}, ${q(s.whatsapp_numero)}, ${q(s.email)}, ${q(s.direccion)}, ${q(s.horario)}, '{}'::jsonb, true, ${q(s.hero_titulo)}, ${q(s.hero_imagen_url)}, ${q(s.mision)}, ${q(s.vision)}, ${js(s.cobertura)}, ${js(s.ventajas)}, ${js(s.valores)}, ${q(s.envios_fuente)});\n`;
sql += `insert into public.servicios (id, nombre, corto, titulo, intro, imagen_url, aplica, entrega, normas, beneficios, orden) values\n` + sem.servicios.map(x => `(${q(x.id)}, ${q(x.nombre)}, ${q(x.corto)}, ${q(x.titulo)}, ${q(x.intro)}, ${q(x.imagen_url)}, ${arr(x.aplica)}, ${arr(x.entrega)}, ${arr(x.normas)}, ${js(x.beneficios)}, ${x.orden})`).join(',\n') + ';\n';
sql += `insert into public.categorias (id, nombre, imagen_url, orden) values\n` + sem.categorias.map(x => `(${q(x.id)}, ${q(x.nombre)}, ${q(x.imagen_url)}, ${x.orden})`).join(',\n') + ';\n';
sql += `insert into public.productos (categoria_id, nombre, referencia, aplicacion, especificacion, orden) values\n` + sem.productos.map(x => `(${q(x.categoria_id)}, ${q(x.nombre)}, ${q(x.referencia)}, ${q(x.aplicacion)}, ${q(x.especificacion)}, ${x.orden})`).join(',\n') + ';\n';
sql += `insert into public.zonas_envio (id, tiempo, descripcion, orden) values\n` + sem.zonas.map(x => `(${q(x.id)}, ${q(x.tiempo)}, ${q(x.descripcion)}, ${x.orden})`).join(',\n') + ';\n';
sql += `insert into public.tarifas_envio (provincia, ciudad, kg2, kg5, kg10, zona_id, orden) values\n` + sem.tarifas.map(x => `(${q(x.provincia)}, ${q(x.ciudad)}, ${x.kg2}, ${x.kg5}, ${x.kg10}, ${q(x.zona_id)}, ${x.orden})`).join(',\n') + ';\n';
fs.writeFileSync(process.argv[4], sql);
