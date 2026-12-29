-- 10 · Una marca por producto (asignación provisional; el administrador la cambia en el panel)
update public.productos set marca = 'SKF' where marca is null and categoria_id = 'rodamientos';
update public.productos set marca = 'Gates' where marca is null and categoria_id = 'bandas' and referencia in ('HTD 8M-1200-30','B-48','2B 8"');
update public.productos set marca = 'Optibelt' where marca is null and categoria_id = 'bandas' and referencia = 'SPA 1250';
update public.productos set marca = 'Donaldson' where marca is null and categoria_id = 'filtros';
update public.productos set marca = 'Pedrollo' where marca is null and nombre = 'Bomba centrífuga';
update public.productos set marca = 'Siemens' where marca is null and nombre = 'Motorreductor de ejes paralelos';
update public.productos set marca = 'Schneider Electric' where marca is null and nombre = 'Variador de frecuencia';
update public.productos set marca = 'WEG' where marca is null and nombre = 'Motor eléctrico trifásico';
update public.productos set marca = 'Lovejoy' where marca is null and nombre = 'Acople flexible de mandíbula';
update public.productos set marca = 'INGENIX' where marca is null and categoria_id = 'repuestos' and referencia in ('Fabricación','Módulo a pedido');
update public.productos set marca = 'National Oil Seals' where marca is null and nombre = 'Retenedor de doble labio';
update public.productos set marca = 'NOK' where marca is null and nombre = 'Kit de o-rings métricos';
update public.productos set marca = 'John Crane' where marca is null and nombre = 'Sello mecánico para bomba';

-- Ajuste de Juan Carlos (2026-12-29): productos de prueba
insert into public.aliados (id, tipo, nombre, logo_url, descripcion, orden, activo, grupo, categorias) values ('65df69ae-6167-593a-a010-49187f1ac2dc','marca','Mitsuboshi','/img/marcas/mitsuboshi.svg','Bandas en V y sincrónicas',112,true,'Bandas y transmisión',array['bandas']::text[]) on conflict (id) do nothing;
update public.productos set marca = 'Mitsuboshi' where categoria_id = 'bandas';
update public.productos set marca = 'Siemens' where nombre ilike '%bomba%' and categoria_id = 'equipos';
update public.productos set marca = 'NOK' where categoria_id = 'retenedores';
