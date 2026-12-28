-- Tienda en línea: peso por producto, pedidos con pago (Payphone o transferencia), IVA y envío.
-- Los pedidos solo los crea el servidor (clave secreta) tras recalcular precios; el público no lee ni escribe.

alter table public.productos add column if not exists peso_kg numeric(8,3) check (peso_kg is null or peso_kg >= 0);

alter table public.configuracion_sitio
  add column if not exists tienda_activa boolean not null default true,
  add column if not exists iva_porcentaje numeric(5,2) not null default 15 check (iva_porcentaje between 0 and 50),
  add column if not exists envio_gratis_desde numeric(10,2) check (envio_gratis_desde is null or envio_gratis_desde >= 0),
  add column if not exists retiro_en_local text default 'Retiro sin costo en nuestra bodega de Ambato (dirección de ejemplo).',
  add column if not exists datos_transferencia text default 'Banco de ejemplo · Cuenta corriente 0000000000 · INGENIX · RUC 0000000000001 (datos de ejemplo: reemplácelos en el panel).';

create sequence if not exists public.pedidos_numero;
create table if not exists public.pedidos (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique default ('PED-' || to_char(now() at time zone 'America/Guayaquil', 'YYYY') || '-' || lpad(nextval('public.pedidos_numero')::text, 4, '0')),
  estado text not null default 'pendiente_pago'
    check (estado in ('pendiente_pago','pagado','preparando','enviado','entregado','cancelado')),
  metodo_pago text not null check (metodo_pago in ('payphone','transferencia')),
  -- Cliente y facturación
  nombre text not null check (char_length(nombre) <= 120),
  identificacion text not null check (char_length(identificacion) between 10 and 13),
  email text not null check (char_length(email) <= 160),
  telefono text not null check (char_length(telefono) <= 30),
  empresa text check (char_length(empresa) <= 160),
  -- Entrega
  entrega text not null default 'envio' check (entrega in ('envio','retiro')),
  provincia text, ciudad text,
  direccion text check (char_length(direccion) <= 300),
  peso_kg numeric(10,3) not null default 0,
  notas text check (char_length(notas) <= 1000),
  -- Montos (USD)
  subtotal numeric(12,2) not null check (subtotal >= 0),
  iva_porcentaje numeric(5,2) not null,
  iva numeric(12,2) not null check (iva >= 0),
  envio numeric(10,2) not null default 0 check (envio >= 0),
  total numeric(12,2) not null check (total >= 0),
  -- Pasarela
  pago_referencia text,            -- paymentId / transactionId de Payphone
  pago_autorizacion text,
  pago_detalle jsonb,
  pagado_en timestamptz,
  notas_internas text,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index if not exists pedidos_estado_idx on public.pedidos (estado, creado_en desc);

create table if not exists public.pedido_items (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null references public.pedidos(id) on delete cascade,
  producto_id uuid references public.productos(id) on delete set null,
  referencia text,
  descripcion text not null check (char_length(descripcion) <= 300),
  cantidad int not null check (cantidad between 1 and 10000),
  precio_unitario numeric(12,2) not null check (precio_unitario >= 0),
  orden int not null default 0
);
create index if not exists pedido_items_pedido_idx on public.pedido_items (pedido_id, orden);

create trigger tocar_pedidos before update on public.pedidos for each row execute function public.tocar_actualizado();
create trigger auditar_pedidos after insert or update or delete on public.pedidos for each row execute function public.auditar();

alter table public.pedidos enable row level security;
alter table public.pedido_items enable row level security;
create policy staff_sel_pedidos on public.pedidos for select to authenticated using (public.es_staff());
create policy staff_upd_pedidos on public.pedidos for update to authenticated using (public.es_staff()) with check (public.es_staff());
create policy admin_del_pedidos on public.pedidos for delete to authenticated using (public.es_admin());
create policy staff_sel_pedido_items on public.pedido_items for select to authenticated using (public.es_staff());

-- Pesos aproximados de partida (el administrador los corrige en el panel)
update public.productos set peso_kg = case
  when categoria_id = 'rodamientos' then 0.3
  when categoria_id = 'filtros' then 0.5
  when categoria_id = 'bandas' then 0.4
  when categoria_id = 'retenedores' then 0.1
  else 1 end
where peso_kg is null;
