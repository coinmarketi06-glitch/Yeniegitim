-- ========================================================
-- BİLİNİR EĞİTİM PLATFORMU - ÖĞRETMEN PANELİ FULL DÜZELTME SQL SCRIPT
-- ========================================================
--
-- Bu script:
-- 1. Soru bankasındaki check constraint kısıtlamasını güncelleyerek 
--    ('matching', 'sorting', 'open_ended') gibi gelişmiş soru türlerinin kaydedilebilmesini sağlar.
-- 2. "quizzes", "questions" ve "materials" tabloları için modern RLS (Satır Bazlı Güvenlik) kurallarını kurar.
-- 3. Öğretmenlerin (role = 'teacher') sorunsuz şekilde quiz oluşturmasını, soru eklemesini ve materyal yüklemesini sağlar.

-- 1. Questions tablosu için eski check constraint'i sil ve 6 soru formatını da kapsayacak şekilde güncelle
ALTER TABLE public.questions DROP CONSTRAINT IF EXISTS questions_type_check;
ALTER TABLE public.questions ADD CONSTRAINT questions_type_check 
  CHECK (type IN ('multiple_choice', 'true_false', 'fill_blank', 'matching', 'sorting', 'open_ended'));

-- 2. RLS'leri Etkinleştir
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;

-- 3. Çakışmaları önlemek amacıyla mevcut eski RLS politikalarını kaldır
DROP POLICY IF EXISTS "Herkes quizleri görebilir" ON public.quizzes;
DROP POLICY IF EXISTS "Anyone can view quizzes" ON public.quizzes;
DROP POLICY IF EXISTS "Teachers can insert quizzes" ON public.quizzes;
DROP POLICY IF EXISTS "Öğretmenler quiz ekleyebilir" ON public.quizzes;
DROP POLICY IF EXISTS "Öğretmenler quiz güncelleyebilir" ON public.quizzes;
DROP POLICY IF EXISTS "Öğretmenler quiz silebilir" ON public.quizzes;

DROP POLICY IF EXISTS "Herkes soruları görebilir" ON public.questions;
DROP POLICY IF EXISTS "Anyone can view questions" ON public.questions;
DROP POLICY IF EXISTS "Teachers can insert questions" ON public.questions;
DROP POLICY IF EXISTS "Öğretmenler soru ekleyebilir" ON public.questions;
DROP POLICY IF EXISTS "Öğretmenler soru güncelleyebilir" ON public.questions;
DROP POLICY IF EXISTS "Öğretmenler soru silebilir" ON public.questions;

DROP POLICY IF EXISTS "Herkes materyalleri görebilir" ON public.materials;
DROP POLICY IF EXISTS "Öğretmenler materyal ekleyebilir" ON public.materials;
DROP POLICY IF EXISTS "Öğretmenler kendi materyallerini güncelleyebilir" ON public.materials;
DROP POLICY IF EXISTS "Öğretmenler kendi materyallerini silebilir" ON public.materials;

-- 4. Quizzes (Sınavlar) Politikaları
CREATE POLICY "Herkes quizleri görebilir" 
  ON public.quizzes FOR SELECT 
  USING (true);

CREATE POLICY "Öğretmenler quiz ekleyebilir" 
  ON public.quizzes FOR INSERT 
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'teacher')
    AND (created_by = auth.uid() OR created_by IS NULL)
  );

CREATE POLICY "Öğretmenler quiz güncelleyebilir" 
  ON public.quizzes FOR UPDATE 
  USING (created_by = auth.uid());

CREATE POLICY "Öğretmenler quiz silebilir" 
  ON public.quizzes FOR DELETE 
  USING (created_by = auth.uid());

-- 5. Questions (Sorular) Politikaları
CREATE POLICY "Herkes soruları görebilir" 
  ON public.questions FOR SELECT 
  USING (true);

CREATE POLICY "Öğretmenler soru ekleyebilir" 
  ON public.questions FOR INSERT 
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'teacher')
  );

CREATE POLICY "Öğretmenler soru güncelleyebilir" 
  ON public.questions FOR UPDATE 
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'teacher')
  );

CREATE POLICY "Öğretmenler soru silebilir" 
  ON public.questions FOR DELETE 
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'teacher')
  );

-- 6. Materials (Materyaller) Politikaları
CREATE POLICY "Herkes materyalleri görebilir" 
  ON public.materials FOR SELECT 
  USING (true);

CREATE POLICY "Öğretmenler materyal ekleyebilir" 
  ON public.materials FOR INSERT 
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'teacher')
    AND (uploader_id = auth.uid() OR uploader_id IS NULL)
  );

CREATE POLICY "Öğretmenler kendi materyallerini güncelleyebilir" 
  ON public.materials FOR UPDATE 
  USING (uploader_id = auth.uid());

CREATE POLICY "Öğretmenler kendi materyallerini silebilir" 
  ON public.materials FOR DELETE 
  USING (uploader_id = auth.uid());
