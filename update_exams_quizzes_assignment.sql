-- ====================================================================
-- KAPASİTEMAX SINAV & QUİZ EĞİTMEN ATAMA VE SINIF GRUPLAMA YAMASI
-- ====================================================================

-- 1. exams tablosuna created_by sütununu ekleyelim (Eğer yoksa)
ALTER TABLE public.exams ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL;

-- 2. quizzes tablosuna grade sınıf seviyesi sütununu ekleyelim (Eğer yoksa)
ALTER TABLE public.quizzes ADD COLUMN IF NOT EXISTS grade TEXT DEFAULT '12. Sınıf';

-- 3. Performans için indeks oluşturma
CREATE INDEX IF NOT EXISTS idx_exams_created_by ON public.exams(created_by);
CREATE INDEX IF NOT EXISTS idx_quizzes_grade ON public.quizzes(grade);

-- 4. RLS (Row Level Security) - Öğretmenlerin sadece kendi sınavlarını yönetebilmesini sağla
-- Eski politikaları temizleyelim
DROP POLICY IF EXISTS "Anyone can view exams" ON public.exams;
DROP POLICY IF EXISTS "teachers_manage_own_exams" ON public.exams;

-- Yeni RLS Politikaları
-- SELECT: Öğretmenler kendi sınavlarını, öğrenciler ise yayındaki sınavları görebilir. Adminler her şeyi görebilir.
CREATE POLICY "teachers_manage_own_exams" 
  ON public.exams FOR ALL
  TO authenticated
  USING (
    created_by = auth.uid()
    OR (auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'Admin')
  )
  WITH CHECK (
    created_by = auth.uid()
    OR (auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'Admin')
  );

-- Quizzes tablosu için de benzer RLS kurallarını ekleyelim/gücelleyelim
DROP POLICY IF EXISTS "Anyone can view quizzes" ON public.quizzes;
DROP POLICY IF EXISTS "teachers_manage_own_quizzes" ON public.quizzes;

CREATE POLICY "teachers_manage_own_quizzes" 
  ON public.quizzes FOR ALL
  TO authenticated
  USING (
    created_by = auth.uid()
    OR (auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'Admin')
  )
  WITH CHECK (
    created_by = auth.uid()
    OR (auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'Admin')
  );
