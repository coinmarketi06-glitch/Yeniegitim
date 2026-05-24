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

-- Örnek dersleri ekleyelim (seeding)
-- 1. TYT Tarih Kursu (TYT Paketi ve 12. Sınıf için)
INSERT INTO public.courses (title, description, category, level, duration, price, discount, is_published, subscription_plan_id, grade, sections)
VALUES (
  'YKS Tarih - Sıfırdan Zirveye',
  'Tarih dersini ezberlemekten çıkarıp mantığını kavratan, görsel hafıza teknikleri destekli YKS hazırlık kampı.',
  'Tarih',
  'Orta',
  '18 Saat',
  499.00,
  10,
  true,
  'plan-tyt',
  '12. Sınıf',
  '[
    {
      "id": "s1",
      "title": "Bölüm 1: İslamiyet Öncesi Türk Tarihi",
      "lessons": [
        { "id": "l1", "title": "1. İlk Türk Devletleri ve Göçler", "duration": "18:45", "video": "tarih_1_1.mp4", "notes": "Orta Asya göçlerinin nedenleri ve sonuçları." },
        { "id": "l2", "title": "2. Kavimler Göçü ve Etkileri", "duration": "22:10", "video": "tarih_1_2.mp4", "notes": "Roma İmparatorluğunun ikiye ayrılması." }
      ]
    },
    {
      "id": "s2",
      "title": "Bölüm 2: Osmanlı İmparatorluğu Kuruluş Dönemi",
      "lessons": [
        { "id": "l3", "title": "3. Söğüt''ten Domaniç''e Beylikten Devlete", "duration": "25:30", "video": "tarih_2_1.mp4", "notes": "Bizans sınırlarındaki gazavat politikası." }
      ]
    }
  ]'::jsonb
) ON CONFLICT DO NOTHING;

-- 2. AYT Matematik Problemler (AYT Paketi ve 12. Sınıf için)
INSERT INTO public.courses (title, description, category, level, duration, price, discount, is_published, subscription_plan_id, grade, sections)
VALUES (
  'YKS Matematik - Problemler Şampiyonası',
  'Sayı, kesir, yaş, işçi ve grafik problemlerini formülsüz, mantıksal modelleme metoduyla çözme rehberi.',
  'Matematik',
  'İleri',
  '15 Saat',
  599.00,
  15,
  true,
  'plan-ayt',
  '12. Sınıf',
  '[
    {
      "id": "s3",
      "title": "Bölüm 1: Sayı ve Kesir Problemleri",
      "lessons": [
        { "id": "l6", "title": "1. Denklem Kurma Taktikleri", "duration": "24:15", "video": "mat_1_1.mp4", "notes": "Matematik diline çevirme kuralları." }
      ]
    }
  ]'::jsonb
) ON CONFLICT DO NOTHING;
