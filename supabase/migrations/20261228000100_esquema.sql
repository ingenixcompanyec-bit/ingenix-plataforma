-- =====================================================================
-- 01 · Esquema · Plataforma INGENIX
-- Sitio público + panel de administración (contenido, mensajes y ventas).
-- Zona horaria del negocio: America/Guayaquil (UTC-5).
-- =====================================================================
create extension if not exists pgcrypto with schema extensions;

-- ---------- Usuarios del panel ----------
create table public.administradores (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  nombre text not null,
  rol text not null default 'ventas' check (rol in ('admin','ventas')),
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);
comment on table public.administradores is 'admin = todo; ventas = cotizaciones y mensajes, sin contenido, configuración ni usuarios.';

-- ---------- Configuración del sitio (fila única) ----------
create table public.configuracion_sitio (
  id smallint primary key default 1 check (id = 1),
  nombre_comercial text not null default 'INGENIX',
  telefono text, whatsapp_numero text, email text, direccion text, horario text,
  redes jsonb not null default '{}'::jsonb,               -- {"facebook":"…","instagram":"…","linkedin":"…"}
  datos_de_ejemplo boolean not null default true,         -- muestra el aviso "datos de ejemplo"
  hero_titulo text, hero_texto text, hero_imagen_url text,
  mision text, vision text,
  cobertura jsonb not null default '[]'::jsonb,           -- [{"n":"Tungurahua","d":"…"}]
  ventajas jsonb not null default '[]'::jsonb,            -- [{"t":"…","d":"…","img":"/img/…"}]
  valores jsonb not null default '[]'::jsonb,             -- [{"t":"…","d":"…"}]
  envios_fuente text,
  actualizado_en timestamptz not null default now()
);

-- ---------- Catálogo de servicios ----------
create table public.servicios (
  id text primary key check (id ~ '^[a-z0-9-]+$'),         -- dirección web: /servicios/<id>
  nombre text not null,
  corto text, titulo text, intro text,
  imagen_url text,
  aplica text[] not null default '{}',
  entrega text[] not null default '{}',
  normas text[] not null default '{}',
  beneficios jsonb not null default '[]'::jsonb,           -- [{"t":"…","d":"…"}]
  orden int not null default 0,
  activo boolean not null default true,
  actualizado_en timestamptz not null default now()
);

-- ---------- Productos ----------
create table public.categorias (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  nombre text not null,
  imagen_url text,
  orden int not null default 0,
  activa boolean not null default true
);

create table public.productos (
  id uuid primary key default gen_random_uuid(),
  categoria_id text not null references public.categorias(id) on update cascade on delete restrict,
  nombre text not null,
  referencia text,
  aplicacion text,
  especificacion text,
  marca text,
  imagen_url text,
  precio numeric(12,2) check (precio is null or precio >= 0),
  mostrar_precio boolean not null default false,
  destacado boolean not null default false,
  orden int not null default 0,
  activo boolean not null default true,
  actualizado_en timestamptz not null default now()
);
create index on public.productos (categoria_id, orden);

-- ---------- Envíos ----------
create table public.zonas_envio (
  id text primary key,
  tiempo text not null,
  descripcion text,
  orden int not null default 0
);
create table public.tarifas_envio (
  id uuid primary key default gen_random_uuid(),
  provincia text not null,
  ciudad text not null,
  kg2 numeric(8,2) not null, kg5 numeric(8,2) not null, kg10 numeric(8,2) not null,
  zona_id text not null references public.zonas_envio(id) on update cascade on delete restrict,
  orden int not null default 0
);

-- ---------- Ventas: cotizaciones que llegan por la web o se crean en el panel ----------
create sequence public.cotizaciones_numero;
create table public.cotizaciones (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique default ('COT-' || to_char(now() at time zone 'America/Guayaquil', 'YYYY') || '-' || lpad(nextval('public.cotizaciones_numero')::text, 4, '0')),
  nombre text not null check (char_length(nombre) <= 120),
  empresa text check (char_length(empresa) <= 160),
  provincia text, ciudad text,
  telefono text not null check (char_length(telefono) <= 30),
  email text check (char_length(email) <= 160),
  comentarios text check (char_length(comentarios) <= 2000),
  estado text not null default 'nueva' check (estado in ('nueva','en_proceso','cotizada','vendida','perdida')),
  envio numeric(10,2) check (envio is null or envio >= 0),
  descuento numeric(10,2) check (descuento is null or descuento >= 0),
  notas_internas text,
  origen text not null default 'web' check (origen in ('web','panel','whatsapp','telefono')),
  recibido_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index on public.cotizaciones (estado, recibido_en desc);

create table public.cotizacion_items (
  id uuid primary key default gen_random_uuid(),
  cotizacion_id uuid not null references public.cotizaciones(id) on delete cascade,
  tipo text not null check (tipo in ('servicio','producto','especial')),
  referencia_id text,
  descripcion text not null check (char_length(descripcion) <= 300),
  cantidad int not null default 1 check (cantidad between 1 and 100000),
  precio_unitario numeric(12,2) check (precio_unitario is null or precio_unitario >= 0),
  orden int not null default 0
);
create index on public.cotizacion_items (cotizacion_id, orden);

-- ---------- Mensajes de contacto ----------
create table public.mensajes_contacto (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(nombre) <= 120),
  empresa text check (char_length(empresa) <= 160),
  telefono text check (char_length(telefono) <= 30),
  email text check (char_length(email) <= 160),
  interes text check (char_length(interes) <= 120),
  mensaje text not null check (char_length(mensaje) <= 2000),
  estado text not null default 'pendiente' check (estado in ('pendiente','atendido')),
  recibido_en timestamptz not null default now()
);
create index on public.mensajes_contacto (estado, recibido_en desc);

-- ---------- Auditoría, errores y límites ----------
create table public.registro_actividad (
  id bigint generated always as identity primary key,
  usuario_id uuid, usuario_email text,
  tabla text not null, registro_id text, accion text not null,
  antes jsonb, despues jsonb,
  fecha timestamptz not null default now()
);
create index on public.registro_actividad (fecha desc);

create table public.registro_errores (
  id bigint generated always as identity primary key,
  origen text not null, mensaje text not null, detalle jsonb,
  fecha timestamptz not null default now()
);

create table public.limites_solicitudes (
  clave text not null, ventana timestamptz not null, conteo int not null default 0,
  primary key (clave, ventana)
);
