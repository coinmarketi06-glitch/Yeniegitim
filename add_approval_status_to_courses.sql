-- ====================================================================
-- BİLİNİR EĞİTİM PLATFORMU - KURS ONAY MEKANİZMASI SQL GÜNCELLEMESİ
-- ====================================================================

-- 1. courses tablosuna approval_status kolonunu ekle
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS approval_status TEXT DEFAULT 'draft' CHECK (approval_status IN ('draft', 'pending', 'approved'));

-- 2. Geriye dönük uyumluluk: Mevcut yayındaki kursları 'approved' (Onaylandı) yapalım
UPDATE public.courses SET approval_status = 'approved' WHERE is_published = true;
UPDATE public.courses SET approval_status = 'draft' WHERE is_published = false OR is_published IS NULL;

-- 3. RLS (Row Level Security) Politikalarını Güncelleyelim
-- Öğrencilerin sadece onaylanmış ve yetkili oldukları sınıf paketindeki dersleri görebilmesini sağlayalım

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
  -- Öğrenciler sadece onaylı ve kendi yetkilerindeki kursları görebilir
  (
    (approval_status = 'approved' OR is_published = true)
    AND (
      -- Sınıf ve Paket eşleşmesi
      (
        grade = (SELECT grade FROM public.profiles WHERE id = auth.uid())
        AND subscription_plan_id = (SELECT subscription_plan_id FROM public.profiles WHERE id = auth.uid())
      )
      -- Veya Sınırsız / Premium / VIP paketi
      OR (
        (SELECT subscription_plan_id FROM public.profiles WHERE id = auth.uid()) IN ('plan-premium', 'plan-vip')
        AND grade = (SELECT grade FROM public.profiles WHERE id = auth.uid())
      )
      -- Veya ücretsiz/serbest dersler
      OR (
        subscription_plan_id IS NULL OR subscription_plan_id = 'free'
      )
    )
  )
);
