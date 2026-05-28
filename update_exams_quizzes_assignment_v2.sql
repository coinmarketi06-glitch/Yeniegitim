-- ====================================================================
-- KAPASİTEMAX SINAV & QUİZ EĞİTMEN ATAMA VE SINIF GRUPLAMA YAMASI - V2
-- ====================================================================

-- 1. exams tablosunu oluşturalım (Eğer yoksa)
CREATE TABLE IF NOT EXISTS public.exams (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  exam_type TEXT DEFAULT 'TYT',
  duration_minutes INTEGER DEFAULT 135,
  category TEXT DEFAULT 'Matematik',
  is_published BOOLEAN DEFAULT false,
  course_id UUID REFERENCES public.courses(id) ON DELETE SET NULL,
  section_id TEXT,
  grade TEXT DEFAULT '12. Sınıf',
  required_plan_id TEXT,
  questions JSONB DEFAULT '[]'::jsonb,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. quizzes tablosuna gerekli sütunları ekleyelim (Eğer yoksa)
ALTER TABLE public.quizzes ADD COLUMN IF NOT EXISTS grade TEXT DEFAULT '12. Sınıf';
ALTER TABLE public.quizzes ADD COLUMN IF NOT EXISTS duration INTEGER DEFAULT 15;
ALTER TABLE public.quizzes ADD COLUMN IF NOT EXISTS questions JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.quizzes ADD COLUMN IF NOT EXISTS completions INTEGER DEFAULT 0;
ALTER TABLE public.quizzes ADD COLUMN IF NOT EXISTS success_rate INTEGER DEFAULT 0;

-- 3. Performans için indeks oluşturma
CREATE INDEX IF NOT EXISTS idx_exams_created_by ON public.exams(created_by);
CREATE INDEX IF NOT EXISTS idx_exams_grade ON public.exams(grade);
CREATE INDEX IF NOT EXISTS idx_quizzes_created_by ON public.quizzes(created_by);
CREATE INDEX IF NOT EXISTS idx_quizzes_grade ON public.quizzes(grade);

-- 4. RLS (Row Level Security) Etkinleştirme
ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;

-- 5. RLS Politikalarını Temizleme
DROP POLICY IF EXISTS "Anyone can view exams" ON public.exams;
DROP POLICY IF EXISTS "teachers_manage_own_exams" ON public.exams;
DROP POLICY IF EXISTS "Anyone can view quizzes" ON public.quizzes;
DROP POLICY IF EXISTS "teachers_manage_own_quizzes" ON public.quizzes;

-- 6. RLS Politikalarını Oluşturma
-- Sınavlar RLS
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

CREATE POLICY "Anyone can view exams" 
  ON public.exams FOR SELECT 
  TO authenticated 
  USING (is_published = true OR created_by = auth.uid() OR (auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'Admin'));

-- Quizler RLS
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

CREATE POLICY "Anyone can view quizzes" 
  ON public.quizzes FOR SELECT 
  TO authenticated 
  USING (true);
