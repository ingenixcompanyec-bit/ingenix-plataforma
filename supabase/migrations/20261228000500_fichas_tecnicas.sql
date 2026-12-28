-- 05 · Fichas técnicas por producto (estilo SKF / Donaldson): especificaciones, equivalencias y aplicaciones
alter table public.productos
  add column especificaciones jsonb not null default '[]'::jsonb,
  add column equivalencias text[] not null default '{}',
  add column aplicaciones text[] not null default '{}',
  add column ficha_url text,
  add column esquema_url text;
comment on column public.productos.especificaciones is '[{"s":"Sección","f":[["símbolo","Propiedad","valor","unidad"]]}]';

-- Rodamientos rígidos de bolas más vendidos (series 60, 62 y 63). Datos típicos ISO; varían ligeramente por fabricante.
create temporary table _rod (ref text, d numeric, dd numeric, b numeric, c numeric, c0 numeric, v int);
insert into _rod values ('6000',10,26,8,4.75,1.96,40000),('6001',12,28,8,5.4,2.36,38000),('6002',15,32,9,5.85,2.85,32000),('6003',17,35,10,6.37,3.25,28000),('6004',20,42,12,9.95,5,24000),('6005',25,47,12,11.9,6.55,20000),('6006',30,55,13,13.8,8.3,17000),('6007',35,62,14,16.8,10.2,15000),('6008',40,68,15,17.8,11,14000),('6009',45,75,16,22.1,14.6,12000),('6010',50,80,16,22.9,16,11000),('6200',10,30,9,5.4,2.36,36000),('6201',12,32,10,7.28,3.1,32000),('6202',15,35,11,8.06,3.75,28000),('6203',17,40,12,9.95,4.75,24000),('6204',20,47,14,13.5,6.55,20000),('6205',25,52,15,14.8,7.8,18000),('6206',30,62,16,20.3,11.2,15000),('6207',35,72,17,27,15.3,13000),('6208',40,80,18,32.5,19,11000),('6209',45,85,19,35.1,21.6,11000),('6210',50,90,20,37.1,23.2,10000),('6211',55,100,21,46.2,29,9000),('6212',60,110,22,55.3,36,8000),('6300',10,35,11,8.52,3.4,32000),('6301',12,37,12,10.1,4.15,28000),('6302',15,42,13,11.9,5.4,24000),('6303',17,47,14,14.3,6.55,22000),('6304',20,52,15,16.8,7.8,19000),('6305',25,62,17,23.4,11.6,16000),('6306',30,72,19,29.6,16,13000),('6307',35,80,21,35.1,19,12000),('6308',40,90,23,42.3,24,11000),('6309',45,100,25,55.3,31.5,9500),('6310',50,110,27,65,38,8500),('6311',55,120,29,74.1,45,8000),('6312',60,130,31,85.2,52,7000);
create or replace function pg_temp.fmt(x numeric) returns text language sql as $$ select replace(trim(trailing '.' from trim(trailing '0' from x::text)), '.', ',') $$;
create or replace function pg_temp.ficha(r _rod) returns jsonb language sql as $$
  select jsonb_build_array(
    jsonb_build_object('s','Dimensiones','f',jsonb_build_array(
      jsonb_build_array('d','Diámetro interior',pg_temp.fmt(r.d),'mm'),
      jsonb_build_array('D','Diámetro exterior',pg_temp.fmt(r.dd),'mm'),
      jsonb_build_array('B','Ancho',pg_temp.fmt(r.b),'mm'))),
    jsonb_build_object('s','Datos de cálculo','f',jsonb_build_array(
      jsonb_build_array('C','Capacidad de carga dinámica básica',pg_temp.fmt(r.c),'kN'),
      jsonb_build_array('C₀','Capacidad de carga estática básica',pg_temp.fmt(r.c0),'kN'),
      jsonb_build_array('n','Velocidad límite (lubricación con grasa)',replace(to_char(r.v,'FM999,999'),',','.'),'r/min'))),
    jsonb_build_object('s','Variantes disponibles','f',jsonb_build_array(
      jsonb_build_array('','Abierto','Sin protección',''),
      jsonb_build_array('ZZ / 2Z','Blindado','Tapas metálicas a ambos lados',''),
      jsonb_build_array('2RS / 2RSH','Sellado','Sellos de caucho a ambos lados',''),
      jsonb_build_array('C3','Juego interno','Mayor que el normal (motores, altas temperaturas)',''))),
    jsonb_build_object('s','Nota','f',jsonb_build_array(
      jsonb_build_array('','Valores de referencia','Datos típicos de la serie ISO; la capacidad y la velocidad varían ligeramente según el fabricante.',''))))
$$;
create or replace function pg_temp.apl(ref text) returns text[] language sql as $$
  select case left(ref,2) when '60' then array['Motores pequeños, ventiladores y electrodomésticos']
    when '62' then array['Motores eléctricos, bombas, ventiladores y transmisiones']
    else array['Motores, bombas y reductores con cargas altas'] end $$;

update public.productos p set especificaciones = pg_temp.ficha(r), aplicaciones = pg_temp.apl(r.ref),
  equivalencias = case when p.referencia like '%2RS' then array['SKF '||r.ref||'-2RSH','NSK '||r.ref||'DDU','FAG '||r.ref||'-2RSR','NTN '||r.ref||'LLU']
                       else array['SKF '||r.ref||'-2Z','NSK '||r.ref||'ZZ','FAG '||r.ref||'-2ZR','NTN '||r.ref||'ZZ'] end
from _rod r where p.referencia in ('6205-2RS','6308-ZZ') and split_part(p.referencia,'-',1) = r.ref;

insert into public.productos (categoria_id, nombre, referencia, aplicacion, especificacion, especificaciones, equivalencias, aplicaciones, orden)
select 'rodamientos',
  case left(ref,2) when '60' then 'Rodamiento rígido de bolas, serie ligera' when '62' then 'Rodamiento rígido de bolas' else 'Rodamiento rígido de bolas, serie media' end,
  ref, case left(ref,2) when '63' then 'Bombas' else 'Motores' end,
  pg_temp.fmt(d)||' × '||pg_temp.fmt(dd)||' × '||pg_temp.fmt(b)||' mm', pg_temp.ficha(r),
  array['SKF '||ref,'NSK '||ref,'FAG '||ref,'NTN '||ref,'Timken '||ref], pg_temp.apl(ref), 100 + row_number() over (order by ref)
from _rod r where ref not in ('6205','6308');

-- Filtros con datos verificados (fichas Donaldson, kits originales Toyota y guía de aplicaciones MAHLE)
insert into public.productos (categoria_id, nombre, referencia, aplicacion, especificacion, especificaciones, equivalencias, aplicaciones, orden) values
('filtros','Filtro de lubricante, flujo pleno, enroscable','P550162','Motores diésel',NULL,'[{"s": "Dimensiones", "f": [["", "Diámetro exterior", "81", "mm"], ["", "Rosca", "M20 × 1,5", ""], ["", "Largo", "86", "mm"], ["", "Diámetro exterior del empaque", "64", "mm"], ["", "Diámetro interior del empaque", "54", "mm"]]}, {"s": "Desempeño", "f": [["", "Eficiencia", "99 % a 39 µm", ""], ["", "Norma de ensayo", "ISO 16889", ""], ["", "Válvula antidrenaje", "Sí", ""], ["", "Válvula de alivio (bypass)", "0,8 – 1 bar", ""], ["", "Presión de colapso", "6,9", "bar"], ["", "Medio filtrante", "Celulosa", ""]]}, {"s": "Tipo", "f": [["", "Tipo", "Flujo pleno", ""], ["", "Estilo", "Enroscable (spin-on)", ""]]}]'::jsonb,'{}'::text[],'{"Motores diésel industriales y agrícolas"}'::text[],138),
('filtros','Filtro de combustible secundario, enroscable','P550881','Motores diésel',NULL,'[{"s": "Dimensiones", "f": [["", "Diámetro exterior", "93", "mm"], ["", "Rosca", "M20 × 1,5", ""], ["", "Largo", "174", "mm"], ["", "Diámetro exterior del empaque", "72", "mm"], ["", "Diámetro interior del empaque", "62", "mm"]]}, {"s": "Desempeño", "f": [["", "Eficiencia", "99,9 % a 7 µm", ""], ["", "Norma de ensayo", "SAE J1985", ""], ["", "Medio filtrante", "Fibras sintéticas (melt-blown)", ""]]}, {"s": "Tipo", "f": [["", "Tipo", "Secundario", ""], ["", "Estilo", "Enroscable (spin-on)", ""]]}]'::jsonb,'{}'::text[],'{"Motores diésel industriales y de construcción"}'::text[],139),
('filtros','Filtro de aceite Toyota original','90915-YZZJ3','Vehículos',NULL,'[]'::jsonb,'{}'::text[],'{"Toyota Hilux 2.4 (2GD-FTV) y 2.8 (1GD-FTV), 2015 en adelante","Toyota Fortuner 2.4 / 2.8 diésel"}'::text[],140),
('filtros','Filtro de aire Toyota original','17801-0L040','Vehículos',NULL,'[]'::jsonb,'{}'::text[],'{"Toyota Hilux 2.4 (2GD-FTV) y 2.8 (1GD-FTV), 2015 en adelante"}'::text[],141),
('filtros','Filtro de combustible Toyota original','23390-0L090','Vehículos',NULL,'[]'::jsonb,'{}'::text[],'{"Toyota Hilux 2.4 (2GD-FTV) y 2.8 (1GD-FTV), 2015 en adelante"}'::text[],142),
('filtros','Filtro de aceite','OC 996','Vehículos',NULL,'[]'::jsonb,'{}'::text[],'{"Chevrolet Groove 1.5 (2021 en adelante)","Chevrolet Aveo 1.5 (2018 en adelante)"}'::text[],143),
('filtros','Filtro de combustible','KL 669','Vehículos',NULL,'[]'::jsonb,'{}'::text[],'{"Chevrolet Groove 1.5 (2021 en adelante)"}'::text[],144),
('filtros','Filtro de aire','LX 4040','Vehículos',NULL,'[]'::jsonb,'{}'::text[],'{"Kia Rio 1.6 (2012 en adelante)","Hyundai Accent 1.6 (2018 a 2022)"}'::text[],145),
('filtros','Filtro de aceite','OX 1121D','Vehículos',NULL,'[]'::jsonb,'{}'::text[],'{"Hyundai Accent 1.6 (2018 a 2022)","Hyundai Tucson 1.6 (2023 en adelante)"}'::text[],146),
('filtros','Filtro de cabina (aire acondicionado)','LA 447','Vehículos',NULL,'[]'::jsonb,'{}'::text[],'{"Kia Rio 1.6 (2012 en adelante)","Hyundai Accent 1.6 (2018 a 2022)"}'::text[],147);
update public.productos set marca = case
  when referencia in ('P550162','P550881') then 'Donaldson'
  when referencia in ('90915-YZZJ3','17801-0L040','23390-0L090') then 'Toyota'
  when referencia in ('OC 996','KL 669','LX 4040','OX 1121D','LA 447') then 'MAHLE' else marca end
where categoria_id = 'filtros';
drop table _rod cascade;
