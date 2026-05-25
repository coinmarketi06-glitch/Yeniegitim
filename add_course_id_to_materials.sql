-- =========================================================================
-- ÖNCELİKLİ GÜVENLİ KURULUM: BAĞLI TABLOLARDA EKSİK OLABİLECEK SÜTUNLARI EKLEME
-- =========================================================================

-- 1. profiles tablosunda eksik olabilecek abonelik ve sınıf sütunlarını ekleyelim
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS subscription_plan_id TEXT DEFAULT 'plan-1-sinif';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS subscription_plan_name TEXT DEFAULT '1. Sınıf Paket Aboneliği';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS grade TEXT DEFAULT '1. Sınıf';

-- 2. materials tablosunun ihtiyaç duyduğu description, metadata ve course_id kolonlarını ekleyelim
ALTER TABLE public.materials ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE public.materials ADD COLUMN IF NOT EXISTS metadata JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.materials ADD COLUMN IF NOT EXISTS course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE;

-- 3. Metadata JSONB içinde saklanan course_id değerlerini yeni kolona aktaralım (Simülasyon/Geçiş için)
-- Artık metadata kolonu kesinlikle var olduğu için bu sorgu hata vermez.
UPDATE public.materials
SET course_id = (metadata->>'course_id')::uuid
WHERE metadata->>'course_id' IS NOT NULL 
  AND (metadata->>'course_id') ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';

-- =========================================================================
-- RLS (ROW LEVEL SECURITY) POLİTİKALARINI GÜNCELLEME
-- =========================================================================

ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Herkes materyalleri okuyabilir" ON public.materials;
DROP POLICY IF EXISTS "Öğrenciler yetkili oldukları materyalleri okuyabilir" ON public.materials;

-- Öğrencilerin sadece kendi satın aldıkları pakete ait ve yayındaki kursların materyallerini görebilmesini sağlayan politika
CREATE POLICY "Öğrenciler yetkili oldukları materyalleri okuyabilir" ON public.materials
FOR SELECT
USING (
  -- Admin ve Öğretmenler her şeyi görebilir
  (EXISTS (
    SELECT 1 FROM public.profiles
    WHERE public.profiles.id = auth.uid()
    AND (
      LOWER(public.profiles.role) IN ('admin', 'teacher', 'öğretmen', 'ogretmen')
      OR public.profiles.role IN ('Admin', 'Öğretmen')
    )
  ))
  OR
  -- Öğrenci yetki kontrolü
  (EXISTS (
    SELECT 1 FROM public.courses c
    JOIN public.profiles p ON p.id = auth.uid()
    WHERE c.id = public.materials.course_id
    AND c.is_published = true
    AND (
      -- Sınıf ve Paket eşleşmesi
      (c.grade = p.grade AND c.subscription_plan_id = p.subscription_plan_id)
      -- Veya Sınırsız / Premium / VIP paketi
      OR (p.subscription_plan_id IN ('plan-premium', 'plan-vip') AND c.grade = p.grade)
      -- Veya ücretsiz ders
      OR (c.subscription_plan_id = 'free' OR c.subscription_plan_id IS NULL)
    )
  ))
);

-- Yazma Politikası: Sadece Admin ve o dersin atanmış öğretmeni materyal ekleyebilir/güncelleyebilir
DROP POLICY IF EXISTS "Sadece yetkili eğitmen ve admin materyal yönetebilir" ON public.materials;
CREATE POLICY "Sadece yetkili eğitmen ve admin materyal yönetebilir" ON public.materials
FOR ALL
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
  (EXISTS (
    SELECT 1 FROM public.courses c
    WHERE c.id = public.materials.course_id
    AND c.teacher_id = auth.uid()
  ))
);

-- =========================================================================
-- 4. SUBSCRIPTION PLANS TABLOSUNU OLUŞTURMA VE SINIF PAKETLERİNİ SEED ETME
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.subscription_plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price NUMERIC NOT NULL,
  period TEXT NOT NULL,
  status TEXT DEFAULT 'active',
  subscribers INTEGER DEFAULT 0,
  description TEXT,
  features TEXT[] DEFAULT '{}',
  allowed_grades TEXT[] DEFAULT '{}',
  entitlements TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Eski TYT/AYT planlarını pasifleştir veya sil
DELETE FROM public.subscription_plans WHERE id IN ('plan-tyt', 'plan-ayt');

-- Yeni sınıf-tabanlı planları ekleyelim (Eğer yoksa veya güncellenecekse)
INSERT INTO public.subscription_plans (id, name, price, period, status, subscribers, description, features, allowed_grades, entitlements)
VALUES 
  ('plan-1-sinif', '1. Sınıf Paket Aboneliği', 299, 'Aylık', 'active', 120, '1. sınıf düzeyine özel interaktif eğitim ve eğlenceli dersler.', ARRAY['Tüm 1. Sınıf Dersleri', 'Özel Görsel Materyaller', 'AI Destekli Akıllı Takip'], ARRAY['1. Sınıf', 'İlkokul 1. Sınıf'], ARRAY['video', 'pdf', 'quiz']),
  ('plan-2-sinif', '2. Sınıf Paket Aboneliği', 299, 'Aylık', 'active', 95, '2. sınıf düzeyine uygun Türkçe, Matematik ve İngilizce konu anlatımları.', ARRAY['Tüm 2. Sınıf Dersleri', 'Okuma-Anlama Kaynakları', 'Haftalık Ödev Takibi'], ARRAY['2. Sınıf', 'İlkokul 2. Sınıf'], ARRAY['video', 'pdf', 'quiz']),
  ('plan-3-sinif', '3. Sınıf Paket Aboneliği', 299, 'Aylık', 'active', 80, '3. sınıf seviyesinde akıllı soru havuzu ve pekiştirme aktiviteleri.', ARRAY['Tüm 3. Sınıf Dersleri', 'Yeni Nesil Çözümlü Testler', 'Eğlenceli Görevler'], ARRAY['3. Sınıf', 'İlkokul 3. Sınıf'], ARRAY['video', 'pdf', 'quiz']),
  ('plan-8-sinif', '8. Sınıf LGS Hazırlık Paketi', 499, 'Aylık', 'active', 310, 'Lise Geçiş Sınavı (LGS) için kapsamlı hazırlık programı ve deneme kulübü.', ARRAY['Tüm LGS Müfredatı', 'Türkiye Geneli Denemeler', 'Canlı Soru Çözüm Etkinlikleri', 'Detaylı Başarı Analizi'], ARRAY['8. Sınıf', 'Ortaokul 8. Sınıf'], ARRAY['video', 'pdf', 'quiz', 'homework', 'live_lesson']),
  ('plan-12-sinif', '12. Sınıf YKS Hazırlık Paketi', 599, 'Aylık', 'active', 450, 'YKS hazırlık dersleri, yapay zeka analizli denemeler ve uzman rehberlik desteği.', ARRAY['Tüm 12. Sınıf Konuları', 'YKS Derece Kampı Dersleri', 'Yapay Zeka Destekli Eksik Analizi', 'Canlı Dersler ve Kayıtları'], ARRAY['12. Sınıf', 'Mezun'], ARRAY['video', 'pdf', 'quiz', 'homework', 'live_lesson', 'coaching', 'club'])
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  description = EXCLUDED.description,
  features = EXCLUDED.features,
  allowed_grades = EXCLUDED.allowed_grades,
  entitlements = EXCLUDED.entitlements;
