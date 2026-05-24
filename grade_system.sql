-- 1. profiles tablosuna grade kolonunu ekleyelim
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS grade TEXT DEFAULT 'İlkokul 1. Sınıf';

-- 2. subscription_plans tablosuna allowed_grades kolonunu ekleyelim
ALTER TABLE public.subscription_plans 
ADD COLUMN IF NOT EXISTS allowed_grades TEXT[] NOT NULL DEFAULT '{}';

-- 3. materials tablosuna grade kolonunu ekleyelim
ALTER TABLE public.materials 
ADD COLUMN IF NOT EXISTS grade TEXT;

-- Mevcut paketlerin (plan-tyt, plan-ayt, plan-vip, plan-camp, plan-premium) allowed_grades yetkilerini güncelleyelim
UPDATE public.subscription_plans 
SET allowed_grades = ARRAY['İlkokul 1. Sınıf', 'İlkokul 2. Sınıf'] 
WHERE id = 'plan-tyt';

UPDATE public.subscription_plans 
SET allowed_grades = ARRAY['İlkokul 3. Sınıf', 'İlkokul 4. Sınıf'] 
WHERE id = 'plan-ayt';

UPDATE public.subscription_plans 
SET allowed_grades = ARRAY['İlkokul 1. Sınıf', 'İlkokul 2. Sınıf', 'İlkokul 3. Sınıf', 'İlkokul 4. Sınıf'] 
WHERE id = 'plan-vip';

UPDATE public.subscription_plans 
SET allowed_grades = ARRAY['İlkokul 1. Sınıf', 'İlkokul 2. Sınıf'] 
WHERE id = 'plan-camp';

UPDATE public.subscription_plans 
SET allowed_grades = ARRAY['İlkokul 1. Sınıf', 'İlkokul 2. Sınıf', 'İlkokul 3. Sınıf', 'İlkokul 4. Sınıf'] 
WHERE id = 'plan-premium';

-- Mevcut örnek materyallere (materials) sınıf seviyesi atayalım
UPDATE public.materials 
SET grade = 'İlkokul 1. Sınıf' 
WHERE id IN ('e1111111-1111-1111-1111-111111111111', 'e2222222-2222-2222-2222-222222222222');

UPDATE public.materials 
SET grade = 'İlkokul 3. Sınıf' 
WHERE id IN ('e3333333-3333-3333-3333-333333333333', 'e4444444-4444-4444-4444-444444444444');

UPDATE public.materials 
SET grade = 'İlkokul 4. Sınıf' 
WHERE id = 'e5555555-5555-5555-5555-555555555555';
