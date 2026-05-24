-- profiles tablosuna abonelik sütunlarını ekleyelim
alter table public.profiles 
add column if not exists subscription_plan_id text default 'plan-tyt',
add column if not exists subscription_plan_name text default 'TYT Hazırlık Paketi';

-- profiles tablosundaki mevcut kullanıcılara varsayılan paket atayalım (örnek)
update public.profiles 
set subscription_plan_id = 'plan-tyt', subscription_plan_name = 'TYT Hazırlık Paketi'
where subscription_plan_id is null;
