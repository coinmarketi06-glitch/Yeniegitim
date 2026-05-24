-- 1. profiles tablosuna eksik olan status ve admin_notes kolonlarını ekle
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'suspended', 'rejected'));
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS admin_notes TEXT;

-- 2. Mevcut onay durumuna göre status kolonunu güncelle
UPDATE public.profiles SET status = 'active' WHERE is_approved = true AND role IN ('teacher', 'ogretmen', 'Öğretmen');
UPDATE public.profiles SET status = 'pending' WHERE is_approved = false AND role IN ('teacher', 'ogretmen', 'Öğretmen');

-- 3. Rolü admin, veli veya öğrenci olanları aktif yap
UPDATE public.profiles SET status = 'active' WHERE role NOT IN ('teacher', 'ogretmen', 'Öğretmen');
