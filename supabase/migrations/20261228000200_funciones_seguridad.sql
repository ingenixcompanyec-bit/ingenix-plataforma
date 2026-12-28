-- =====================================================================
-- 02 · Funciones, auditoría y seguridad (RLS)
-- =====================================================================
create or replace function public.es_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.administradores where id = auth.uid() and activo);
$$;
create or replace function public.es_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.administradores where id = auth.uid() and activo and rol = 'admin');
$$;

create or replace function public.tocar_actualizado() returns trigger
language plpgsql set search_path = public as $$ begin new.actualizado_en := now(); return new; end $$;
do $$ declare t text; begin
  foreach t in array array['configuracion_sitio','servicios','productos','cotizaciones'] loop
    execute format('create trigger tocar_%1$s before update on public.%1$I for each row execute function public.tocar_actualizado()', t);
  end loop;
end $$;

create or replace function public.auditar() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_antes jsonb; v_despues jsonb;
begin
  if tg_op <> 'INSERT' then v_antes := to_jsonb(old); end if;
  if tg_op <> 'DELETE' then v_despues := to_jsonb(new); end if;
  insert into public.registro_actividad (usuario_id, usuario_email, tabla, registro_id, accion, antes, despues)
  values (auth.uid(), auth.jwt()->>'email', tg_table_name, coalesce(v_despues->>'id', v_antes->>'id'), lower(tg_op), v_antes, v_despues);
  return coalesce(new, old);
end $$;
do $$ declare t text; begin
  foreach t in array array['administradores','configuracion_sitio','servicios','categorias','productos','zonas_envio','tarifas_envio','cotizaciones','mensajes_contacto'] loop
    execute format('create trigger auditar_%1$s after insert or update or delete on public.%1$I for each row execute function public.auditar()', t);
  end loop;
end $$;

-- Límite de solicitudes por IP (formularios públicos)
create or replace function public.verificar_limite(p_clave text, p_maximo int, p_ventana_segundos int)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_ventana timestamptz := to_timestamp(floor(extract(epoch from now()) / p_ventana_segundos) * p_ventana_segundos);
        v_conteo int;
begin
  insert into public.limites_solicitudes (clave, ventana, conteo) values (p_clave, v_ventana, 1)
  on conflict (clave, ventana) do update set conteo = limites_solicitudes.conteo + 1
  returning conteo into v_conteo;
  delete from public.limites_solicitudes where ventana < now() - interval '1 day';
  return v_conteo <= p_maximo;
end $$;

-- Crea una cotización con sus ítems en una sola transacción (lo usa la API pública con la clave de servicio).
create or replace function public.crear_cotizacion(p_datos jsonb, p_items jsonb)
returns text language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_codigo text;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 100 then
    raise exception 'ITEMS_INVALIDOS';
  end if;
  insert into public.cotizaciones (nombre, empresa, provincia, ciudad, telefono, email, comentarios, origen)
  values (p_datos->>'nombre', nullif(p_datos->>'empresa',''), nullif(p_datos->>'provincia',''), nullif(p_datos->>'ciudad',''),
          p_datos->>'telefono', nullif(p_datos->>'email',''), nullif(p_datos->>'comentarios',''), 'web')
  returning id, codigo into v_id, v_codigo;
  insert into public.cotizacion_items (cotizacion_id, tipo, referencia_id, descripcion, cantidad, precio_unitario, orden)
  select v_id, i->>'tipo', nullif(i->>'referencia_id',''), i->>'descripcion', (i->>'cantidad')::int,
         case when i->>'tipo' = 'producto' then (select p.precio from public.productos p where p.id::text = i->>'referencia_id' and p.mostrar_precio) end,
         n
  from jsonb_array_elements(p_items) with ordinality as t(i, n);
  return v_codigo;
end $$;

-- Indicadores del resumen del panel
create or replace function public.admin_indicadores() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_mes timestamptz := date_trunc('month', now() at time zone 'America/Guayaquil') at time zone 'America/Guayaquil';
begin
  if not public.es_staff() then raise exception 'NO_AUTORIZADO' using errcode = '42501'; end if;
  return jsonb_build_object(
    'nuevas', (select count(*) from cotizaciones where estado = 'nueva'),
    'en_proceso', (select count(*) from cotizaciones where estado in ('en_proceso','cotizada')),
    'vendidas_mes', (select count(*) from cotizaciones where estado = 'vendida' and actualizado_en >= v_mes),
    'monto_mes', coalesce((select sum(coalesce(i.cantidad * i.precio_unitario, 0)) from cotizaciones c join cotizacion_items i on i.cotizacion_id = c.id
                           where c.estado = 'vendida' and c.actualizado_en >= v_mes), 0)
                 + coalesce((select sum(coalesce(envio,0) - coalesce(descuento,0)) from cotizaciones where estado = 'vendida' and actualizado_en >= v_mes), 0),
    'recibidas_mes', (select count(*) from cotizaciones where recibido_en >= v_mes),
    'mensajes_pendientes', (select count(*) from mensajes_contacto where estado = 'pendiente'),
    'productos', (select count(*) from productos where activo)
  );
end $$;

-- ---------- RLS ----------
do $$ declare t text; begin
  foreach t in array array['administradores','configuracion_sitio','servicios','categorias','productos','zonas_envio','tarifas_envio',
    'cotizaciones','cotizacion_items','mensajes_contacto','registro_actividad','registro_errores','limites_solicitudes'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- Lectura pública del contenido publicado
create policy pub_config on public.configuracion_sitio for select to anon, authenticated using (true);
create policy pub_serv on public.servicios for select to anon, authenticated using (activo or public.es_staff());
create policy pub_cat on public.categorias for select to anon, authenticated using (activa or public.es_staff());
create policy pub_prod on public.productos for select to anon, authenticated using (activo or public.es_staff());
create policy pub_zonas on public.zonas_envio for select to anon, authenticated using (true);
create policy pub_tarifas on public.tarifas_envio for select to anon, authenticated using (true);

-- Contenido: solo administradores escriben
do $$ declare t text; begin
  foreach t in array array['configuracion_sitio','servicios','categorias','productos','zonas_envio','tarifas_envio'] loop
    execute format('create policy admin_ins_%1$s on public.%1$I for insert to authenticated with check (public.es_admin())', t);
    execute format('create policy admin_upd_%1$s on public.%1$I for update to authenticated using (public.es_admin()) with check (public.es_admin())', t);
    execute format('create policy admin_del_%1$s on public.%1$I for delete to authenticated using (public.es_admin())', t);
  end loop;
end $$;

-- Ventas y mensajes: todo el personal; borrar solo administración
create policy staff_cot on public.cotizaciones for select to authenticated using (public.es_staff());
create policy staff_cot_ins on public.cotizaciones for insert to authenticated with check (public.es_staff());
create policy staff_cot_upd on public.cotizaciones for update to authenticated using (public.es_staff()) with check (public.es_staff());
create policy admin_cot_del on public.cotizaciones for delete to authenticated using (public.es_admin());
create policy staff_items on public.cotizacion_items for all to authenticated using (public.es_staff()) with check (public.es_staff());
create policy staff_msj on public.mensajes_contacto for select to authenticated using (public.es_staff());
create policy staff_msj_upd on public.mensajes_contacto for update to authenticated using (public.es_staff()) with check (public.es_staff());
create policy admin_msj_del on public.mensajes_contacto for delete to authenticated using (public.es_admin());

create policy admin_actividad on public.registro_actividad for select to authenticated using (public.es_admin());
create policy admin_errores on public.registro_errores for select to authenticated using (public.es_admin());
create policy admin_usuarios on public.administradores for all to authenticated using (public.es_admin()) with check (public.es_admin());
create policy yo_mismo on public.administradores for select to authenticated using (id = auth.uid());
-- limites_solicitudes: sin políticas (solo funciones internas)

-- ---------- Permisos de funciones ----------
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.es_staff() to anon, authenticated;
grant execute on function public.es_admin() to anon, authenticated;
grant execute on function public.admin_indicadores() to authenticated;
grant execute on all functions in schema public to service_role;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
revoke all on table public.limites_solicitudes from anon, authenticated;

-- ---------- Storage: fotos del sitio ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('publico', 'publico', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do nothing;
create policy storage_admin_publico on storage.objects for all to authenticated
  using (bucket_id = 'publico' and public.es_admin()) with check (bucket_id = 'publico' and public.es_admin());
