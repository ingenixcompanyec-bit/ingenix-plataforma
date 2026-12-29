-- 07 · Líneas de producto (Industrial, Automotriz, Eléctrica, Filtración, Lubricación) sobre las categorías.
create table public.lineas (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  nombre text not null,
  descripcion text check (char_length(descripcion) <= 300),
  imagen_url text,
  orden int not null default 0,
  activa boolean not null default true
);
create trigger auditar_lineas after insert or update or delete on public.lineas for each row execute function public.auditar();
alter table public.lineas enable row level security;
create policy pub_lineas on public.lineas for select to anon, authenticated using (activa or public.es_staff());
create policy admin_ins_lineas on public.lineas for insert to authenticated with check (public.es_admin());
create policy admin_upd_lineas on public.lineas for update to authenticated using (public.es_admin()) with check (public.es_admin());
create policy admin_del_lineas on public.lineas for delete to authenticated using (public.es_admin());

insert into public.lineas (id, nombre, descripcion, imagen_url, orden) values
('industrial', 'Industrial', 'Rodamientos, bandas, retenedores, repuestos a medida y maquinaria para plantas de producción.', '/img/bombas.webp', 1),
('automotriz', 'Automotriz', 'Filtros y repuestos de mantenimiento para vehículos livianos, camionetas y flotas.', '/img/automotriz.webp', 2),
('electrica', 'Eléctrica', 'Motores eléctricos, variadores de frecuencia y equipos de control y protección.', '/img/control-electrico.webp', 3),
('filtracion', 'Filtración', 'Filtros de aceite, combustible, aire e hidráulicos para motores diésel, compresores y maquinaria.', '/img/filtros.webp', 4),
('lubricacion', 'Lubricación', 'Grasas y aceites industriales para rodamientos, reductores, compresores e hidráulica.', '/img/lubricacion.webp', 5);

alter table public.categorias
  add column linea_id text references public.lineas(id) on update cascade on delete set null,
  add column descripcion text check (char_length(descripcion) <= 300);

update public.categorias set linea_id = 'industrial' where id in ('rodamientos','bandas','retenedores','repuestos','equipos');
update public.categorias set linea_id = 'filtracion', nombre = 'Filtros industriales y diésel' where id = 'filtros';

insert into public.categorias (id, nombre, imagen_url, orden, activa, linea_id) values
('filtros-automotrices', 'Filtros para vehículos', '/img/filtros-auto.webp', 7, true, 'automotriz'),
('motores-electricos', 'Motores y variadores', '/img/motores.webp', 8, true, 'electrica'),
('control-proteccion', 'Control y protección eléctrica', '/img/tablero.webp', 9, true, 'electrica'),
('lubricantes', 'Grasas y aceites industriales', '/img/lubricacion.webp', 10, true, 'lubricacion')
on conflict (id) do nothing;

-- Reubicar productos existentes
update public.productos set categoria_id = 'filtros-automotrices'
  where categoria_id = 'filtros' and referencia in ('90915-YZZJ3','17801-0L040','23390-0L090','OC 996','KL 669','LX 4040','OX 1121D','LA 447');
update public.productos set categoria_id = 'motores-electricos'
  where categoria_id = 'equipos' and (nombre ilike 'Motor eléctrico%' or nombre ilike 'Variador de frecuencia%');

-- Corrección: la velocidad límite del 6205-2RS (sellos de contacto) es menor que la del rodamiento abierto.
update public.productos
  set especificaciones = replace(replace(especificaciones::text, '"18.000"', '"8.500"'),
        'Velocidad límite (lubricación con grasa)', 'Velocidad límite (versión sellada 2RS)')::jsonb
  where referencia = '6205-2RS';
