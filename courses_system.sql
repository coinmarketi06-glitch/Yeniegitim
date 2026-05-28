-- 1. courses tablosunu oluştur
CREATE TABLE IF NOT EXISTS public.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  category TEXT DEFAULT 'Matematik',
  level TEXT DEFAULT 'Orta' CHECK (level IN ('Başlangıç', 'Orta', 'İleri')),
  duration TEXT DEFAULT '0 Saat',
  price DECIMAL(10, 2) DEFAULT 0,
  discount INTEGER DEFAULT 0,
  is_published BOOLEAN DEFAULT FALSE,
  teacher_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  subscription_plan_id TEXT REFERENCES public.subscription_plans(id) ON DELETE SET NULL,
  grade TEXT DEFAULT '12. Sınıf',
  sections JSONB DEFAULT '[]'::jsonb,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS (Row Level Security) Politikalarını Etkinleştir
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;

-- 2. RLS Politikaları
DROP POLICY IF EXISTS "Kursları yetkili kullanıcılar görebilir" ON public.courses;
CREATE POLICY "Kursları yetkili kullanıcılar görebilir" ON public.courses
FOR SELECT
USING (
  -- Admin ve Öğretmen her şeyi görebilir
  (EXISTS (
    SELECT 1 FROM public.profiles
    WHERE public.profiles.id = auth.uid()
    AND (
      LOWER(public.profiles.role) IN ('admin', 'teacher', 'öğretmen', 'ogretmen')
      OR public.profiles.role IN ('Admin', 'Öğretmen')
    )
  ))
  OR
  -- Öğrenciler sadece yayındaki ve kendi yetkilerindeki kursları görebilir
  (
    is_published = true
    AND (
      -- Paket ve sınıf seviyesi uyuşmalı
      (
        grade = (SELECT grade FROM public.profiles WHERE id = auth.uid())
        AND subscription_plan_id = (SELECT subscription_plan_id FROM public.profiles WHERE id = auth.uid())
      )
      -- Ya da öğrencinin sınırsız paket erişimi olmalı (Premium veya VIP) ve sınıf uyuşmalı
      OR (
        (SELECT subscription_plan_id FROM public.profiles WHERE id = auth.uid()) IN ('plan-premium', 'plan-vip')
        AND grade = (SELECT grade FROM public.profiles WHERE id = auth.uid())
      )
    )
  )
);

DROP POLICY IF EXISTS "Sadece admin kurs ekleyebilir" ON public.courses;
CREATE POLICY "Sadece admin kurs ekleyebilir" ON public.courses
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE public.profiles.id = auth.uid()
    AND (
      LOWER(public.profiles.role) = 'admin'
      OR public.profiles.role = 'Admin'
    )
  )
);

DROP POLICY IF EXISTS "Adminler ve ilgili öğretmenler kursu güncelleyebilir" ON public.courses;
CREATE POLICY "Adminler ve ilgili öğretmenler kursu güncelleyebilir" ON public.courses
FOR UPDATE
USING (
  (EXISTS (
    SELECT 1 FROM public.profiles
    WHERE public.profiles.id = auth.uid()
    AND (
      LOWER(public.profiles.role) = 'admin'
      OR public.profiles.role = 'Admin'
    )
  ))
  OR
  (teacher_id = auth.uid() AND EXISTS (
    SELECT 1 FROM public.profiles
    WHERE public.profiles.id = auth.uid()
    AND (
      LOWER(public.profiles.role) IN ('teacher', 'öğretmen', 'ogretmen')
      OR public.profiles.role = 'Öğretmen'
    )
  ))
);

DROP POLICY IF EXISTS "Sadece admin kurs silebilir" ON public.courses;
CREATE POLICY "Sadece admin kurs silebilir" ON public.courses
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE public.profiles.id = auth.uid()
    AND (
      LOWER(public.profiles.role) = 'admin'
      OR public.profiles.role = 'Admin'
    )
  )
);

CREATE TABLE IF NOT EXISTS public.subscription_plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  period TEXT NOT NULL CHECK (period IN ('Aylık', 'Yıllık', 'Tek Seferlik')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  description TEXT,
  features TEXT[] NOT NULL DEFAULT '{}',
  subscribers INTEGER DEFAULT 0,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0;
ALTER TABLE public.subscription_plans ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0;
ALTER TABLE IF EXISTS public.exams ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0;
