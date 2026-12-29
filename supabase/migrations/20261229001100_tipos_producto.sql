-- Subclasificación por tipo (rodamientos, bandas) y corrección de medidas ISO de rodamientos 60xx/62xx/63xx
alter table public.productos add column if not exists tipo text;
create index if not exists productos_tipo_idx on public.productos (categoria_id, tipo);
update public.productos set tipo='rigidos-bolas' where categoria_id='rodamientos' and referencia ~ '^6[0-9]{3}';
update public.productos set tipo='rodillos-cilindricos' where categoria_id='rodamientos' and referencia ~ '^(NU|NJ|NUP|N) ?[0-9]';
update public.productos set tipo='rodillos-rotula' where categoria_id='rodamientos' and referencia ~ '^2[23][0-9]{3}';
update public.productos set tipo='contacto-angular' where categoria_id='rodamientos' and referencia ~ '^7[0-9]{3}';
update public.productos set tipo='chumaceras' where categoria_id='rodamientos' and referencia ~ '^(UC|UCP|UCF|UCFL|UCT|P|F) ?[0-9]';
update public.productos set tipo='v-clasica' where categoria_id='bandas' and referencia ~ '^[ABCDE]-?[0-9]';
update public.productos set tipo='v-estrecha' where categoria_id='bandas' and referencia ~ '^(SP[ZABC]|3V|5V|8V)';
update public.productos set tipo='sincronicas' where categoria_id='bandas' and referencia ~ '^(HTD|GT|T[0-9]|XL|L |H |[0-9]+M)';
update public.productos set tipo='poleas' where categoria_id='bandas' and nombre ilike 'polea%';
update public.productos p set especificacion = v.d || ' × ' || v.dd || ' × ' || v.b || ' mm',
  especificaciones = jsonb_set(p.especificaciones, '{0,f}', jsonb_build_array(jsonb_build_array('d','Diámetro interior',v.d,'mm'), jsonb_build_array('D','Diámetro exterior',v.dd,'mm'), jsonb_build_array('B','Ancho',v.b,'mm')))
from (values
('6000','10','26','8'),('6001','12','28','8'),('6002','15','32','9'),('6003','17','35','10'),('6004','20','42','12'),('6005','25','47','12'),('6006','30','55','13'),('6007','35','62','14'),('6008','40','68','15'),('6009','45','75','16'),('6010','50','80','16'),
('6200','10','30','9'),('6201','12','32','10'),('6202','15','35','11'),('6203','17','40','12'),('6204','20','47','14'),('6206','30','62','16'),('6207','35','72','17'),('6208','40','80','18'),('6209','45','85','19'),('6210','50','90','20'),('6211','55','100','21'),('6212','60','110','22'),
('6300','10','35','11'),('6301','12','37','12'),('6302','15','42','13'),('6303','17','47','14'),('6304','20','52','15'),('6305','25','62','17'),('6306','30','72','19'),('6307','35','80','21'),('6309','45','100','25'),('6310','50','110','27'),('6311','55','120','29'),('6312','60','130','31')
) as v(ref,d,dd,b)
where p.categoria_id='rodamientos' and p.referencia=v.ref and p.especificaciones->0->>'s'='Dimensiones';
-- Filtros (industriales y automotrices): aire, aceite, combustible, hidráulicos y separadores
update public.productos set tipo = case
 when nombre ilike '%separador aire-aceite%' then 'separadores'
 when nombre ilike '%hidr%' then 'hidraulicos'
 when nombre ilike '%combustible%' then 'combustible'
 when nombre ilike '%aceite%' or nombre ilike '%lubricante%' then 'aceite'
 when nombre ilike '%aire%' or nombre ilike '%cabina%' then 'aire'
 else tipo end
where categoria_id in ('filtros','filtros-automotrices');
