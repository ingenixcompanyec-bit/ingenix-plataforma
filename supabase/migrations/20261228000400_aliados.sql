-- 04 · Marcas que representamos y empresas que confían en INGENIX (logos editables desde el panel)
create table public.aliados (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('marca','cliente')),
  nombre text not null check (char_length(nombre) <= 120),
  logo_url text,
  enlace text check (enlace is null or enlace ~ '^https?://'),
  descripcion text check (char_length(descripcion) <= 200),
  orden int not null default 0,
  activo boolean not null default false,
  actualizado_en timestamptz not null default now()
);
create index on public.aliados (tipo, orden);
create trigger tocar_aliados before update on public.aliados for each row execute function public.tocar_actualizado();
create trigger auditar_aliados after insert or update or delete on public.aliados for each row execute function public.auditar();
alter table public.aliados enable row level security;
create policy pub_aliados on public.aliados for select to anon, authenticated using (activo or public.es_staff());
create policy admin_ins_aliados on public.aliados for insert to authenticated with check (public.es_admin());
create policy admin_upd_aliados on public.aliados for update to authenticated using (public.es_admin()) with check (public.es_admin());
create policy admin_del_aliados on public.aliados for delete to authenticated using (public.es_admin());
-- Borradores ocultos: se publican al subir el logo y marcar «Visible en el sitio».
insert into public.aliados (tipo, nombre, orden) values
  ('marca','Grundfos',1),('marca','Siemens',2),
  ('cliente','Corporación El Rosado',1),('cliente','Corporación Favorita',2),('cliente','Acero Comercial Ecuatoriano',3);
