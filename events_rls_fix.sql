-- ========================================================
-- BİLİNİR EĞİTİM PLATFORMU - GENEL VERİTABANI RLS DÜZELTME SQL SCRIPT
-- ========================================================
--
-- Bu script:
-- 1. "events", "classes", "class_students", "quizzes", "materials" ve "questions" tabloları için 
--    BİLİNİR RLS Naming Convention standartlarına uygun İngilizce ve semantik güvenlik kurallarını tanımlar.
-- 2. Öğretmenlerin sınıf, ödev, quiz, materyal ve soruları ekleyebilmesini, güncelleyebilmesini ve SİLEBİLMESİNİ sağlar.
-- 3. Öğrencilerin dersleri, takvimi, ödevleri ve quizleri görebilmesini sağlar.

-- ==========================================
-- A. TABLO EKSİK SÜTUNLARINI VE ALTYAPIYI GÜNCELLE
-- ==========================================
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS student_name TEXT;
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS grade TEXT;
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending';

-- Eğer status sütununda check constraint yoksa ekle (güvenlik için)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'events_status_check'
    ) THEN
        ALTER TABLE public.events ADD CONSTRAINT events_status_check CHECK (status IN ('pending', 'approved', 'rejected'));
    END IF;
END
$$;

-- ==========================================
-- B. TABLOLAR İÇİN RLS ETKİNLEŞTİR
-- ==========================================
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;

-- ==========================================
-- C. MEVCUT ÇAKIŞABİLECEK TÜM ESKİ POLİTİKALARI TEMİZLE (TÜRKÇE VE İNGİLİZCE)
-- ==========================================
-- events
DROP POLICY IF EXISTS "Herkes etkinlikleri görebilir" ON public.events;
DROP POLICY IF EXISTS "Anyone can view events" ON public.events;
DROP POLICY IF EXISTS "Kullanıcılar kendi etkinliklerini görebilir" ON public.events;
DROP POLICY IF EXISTS "Kullanıcılar etkinlik ekleyebilir" ON public.events;
DROP POLICY IF EXISTS "Teachers can insert events" ON public.events;
DROP POLICY IF EXISTS "Kullanıcılar kendi etkinliklerini güncelleyebilir" ON public.events;
DROP POLICY IF EXISTS "Kullanıcılar kendi etkinliklerini silebilir" ON public.events;
DROP POLICY IF EXISTS "Herkes ilişkili etkinlikleri görebilir" ON public.events;
DROP POLICY IF EXISTS "users_can_view_related_events" ON public.events;
DROP POLICY IF EXISTS "users_can_create_own_events" ON public.events;
DROP POLICY IF EXISTS "users_can_update_own_or_class_events" ON public.events;
DROP POLICY IF EXISTS "users_can_delete_own_events" ON public.events;

-- classes
DROP POLICY IF EXISTS "Classes read policy" ON public.classes;
DROP POLICY IF EXISTS "Classes write policy" ON public.classes;
DROP POLICY IF EXISTS "Classes delete policy" ON public.classes;
DROP POLICY IF EXISTS "Classes update policy" ON public.classes;
DROP POLICY IF EXISTS "Herkes sınıfları görebilir" ON public.classes;
DROP POLICY IF EXISTS "Öğretmenler sınıf oluşturabilir" ON public.classes;
DROP POLICY IF EXISTS "Öğretmenler kendi sınıflarını silebilir" ON public.classes;
DROP POLICY IF EXISTS "Öğretmenler kendi sınıflarını güncelleyebilir" ON public.classes;
DROP POLICY IF EXISTS "users_can_view_all_classes" ON public.classes;
DROP POLICY IF EXISTS "teachers_can_create_classes" ON public.classes;
DROP POLICY IF EXISTS "teachers_can_update_own_classes" ON public.classes;
DROP POLICY IF EXISTS "teachers_can_delete_own_classes" ON public.classes;

-- class_students
DROP POLICY IF EXISTS "Class students read policy" ON public.class_students;
DROP POLICY IF EXISTS "Class students write policy" ON public.class_students;
DROP POLICY IF EXISTS "Class students delete policy" ON public.class_students;
DROP POLICY IF EXISTS "Herkes sınıf listesini görebilir" ON public.class_students;
DROP POLICY IF EXISTS "Öğretmenler sınıfa öğrenci ekleyebilir" ON public.class_students;
DROP POLICY IF EXISTS "Öğretmenler sınıftan öğrenci silebilir" ON public.class_students;
DROP POLICY IF EXISTS "users_can_view_class_roster" ON public.class_students;
DROP POLICY IF EXISTS "teachers_can_add_students_to_own_classes" ON public.class_students;
DROP POLICY IF EXISTS "teachers_can_remove_students_from_own_classes" ON public.class_students;

-- quizzes
DROP POLICY IF EXISTS "Quizzes read policy" ON public.quizzes;
DROP POLICY IF EXISTS "Quizzes write policy" ON public.quizzes;
DROP POLICY IF EXISTS "Quizzes delete policy" ON public.quizzes;
DROP POLICY IF EXISTS "Quizzes update policy" ON public.quizzes;
DROP POLICY IF EXISTS "Herkes quizleri görebilir" ON public.quizzes;
DROP POLICY IF EXISTS "Öğretmenler quiz oluşturabilir" ON public.quizzes;
DROP POLICY IF EXISTS "Öğretmenler kendi quizlerini silebilir" ON public.quizzes;
DROP POLICY IF EXISTS "Öğretmenler kendi quizlerini güncelleyebilir" ON public.quizzes;
DROP POLICY IF EXISTS "users_can_view_all_quizzes" ON public.quizzes;
DROP POLICY IF EXISTS "teachers_can_create_quizzes" ON public.quizzes;
DROP POLICY IF EXISTS "teachers_can_update_own_quizzes" ON public.quizzes;
DROP POLICY IF EXISTS "teachers_can_delete_own_quizzes" ON public.quizzes;

-- materials
DROP POLICY IF EXISTS "Materials read policy" ON public.materials;
DROP POLICY IF EXISTS "Materials write policy" ON public.materials;
DROP POLICY IF EXISTS "Materials delete policy" ON public.materials;
DROP POLICY IF EXISTS "Materials update policy" ON public.materials;
DROP POLICY IF EXISTS "Herkes materyalleri görebilir" ON public.materials;
DROP POLICY IF EXISTS "Öğretmenler materyal yükleyebilir" ON public.materials;
DROP POLICY IF EXISTS "Öğretmenler kendi materyallerini silebilir" ON public.materials;
DROP POLICY IF EXISTS "Öğretmenler kendi materyallerini güncelleyebilir" ON public.materials;
DROP POLICY IF EXISTS "users_can_view_all_materials" ON public.materials;
DROP POLICY IF EXISTS "teachers_can_create_materials" ON public.materials;
DROP POLICY IF EXISTS "teachers_can_update_own_materials" ON public.materials;
DROP POLICY IF EXISTS "teachers_can_delete_own_materials" ON public.materials;

-- questions
DROP POLICY IF EXISTS "Questions read policy" ON public.questions;
DROP POLICY IF EXISTS "Questions write policy" ON public.questions;
DROP POLICY IF EXISTS "Questions delete policy" ON public.questions;
DROP POLICY IF EXISTS "Questions update policy" ON public.questions;
DROP POLICY IF EXISTS "Herkes soruları görebilir" ON public.questions;
DROP POLICY IF EXISTS "Öğretmenler soru ekleyebilir" ON public.questions;
DROP POLICY IF EXISTS "Öğretmenler soru silebilir" ON public.questions;
DROP POLICY IF EXISTS "Öğretmenler soru güncelleyebilir" ON public.questions;
DROP POLICY IF EXISTS "users_can_view_all_questions" ON public.questions;
DROP POLICY IF EXISTS "teachers_can_insert_questions_to_own_quizzes" ON public.questions;
DROP POLICY IF EXISTS "teachers_can_update_questions_in_own_quizzes" ON public.questions;
DROP POLICY IF EXISTS "teachers_can_delete_questions_from_own_quizzes" ON public.questions;


-- ========================================================
-- D. BİLİNİR RLS NAMING CONVENTION UYUMLU YENİ POLİTİKALARI TANIMLA
-- ========================================================

-- ------------------------------------------
-- 1. EVENTS (Takvim & Ödevler) TABLOSU
-- ------------------------------------------
-- SELECT: Kullanıcı kendi oluşturduğu, sınıfına ait veya null/görüşme olan etkinlikleri görebilir.
CREATE POLICY "users_can_view_related_events" 
  ON public.events FOR SELECT 
  USING (
    creator_id = auth.uid()
    OR (type = 'meeting' AND class_id IS NULL)
    OR class_id IN (
      SELECT id FROM public.classes WHERE teacher_id = auth.uid()
    )
    OR class_id IN (
      SELECT class_id FROM public.class_students WHERE student_id = auth.uid()
    )
  );

-- INSERT: Giriş yapmış kullanıcılar kendi adına etkinlik ekleyebilir.
CREATE POLICY "users_can_create_own_events" 
  ON public.events FOR INSERT 
  WITH CHECK (
    auth.uid() = creator_id
  );

-- UPDATE: Etkinlik sahibi veya sınıfın öğretmeni güncelleyebilir.
CREATE POLICY "users_can_update_own_or_class_events" 
  ON public.events FOR UPDATE 
  USING (
    creator_id = auth.uid()
    OR class_id IN (
      SELECT id FROM public.classes WHERE teacher_id = auth.uid()
    )
  );

-- DELETE: Sadece etkinliği oluşturan kişi silebilir.
CREATE POLICY "users_can_delete_own_events" 
  ON public.events FOR DELETE 
  USING (
    creator_id = auth.uid()
  );


-- ------------------------------------------
-- 2. CLASSES (Sınıflar) TABLOSU
-- ------------------------------------------
-- SELECT: Herkes (öğretmenler ve öğrenciler) sınıf detaylarını görebilir.
CREATE POLICY "users_can_view_all_classes" 
  ON public.classes FOR SELECT 
  USING (true);

-- INSERT: Giriş yapmış öğretmenler sınıf oluşturabilir.
CREATE POLICY "teachers_can_create_classes" 
  ON public.classes FOR INSERT 
  WITH CHECK (
    auth.uid() = teacher_id
  );

-- UPDATE: Sınıfın kendi öğretmeni güncelleyebilir.
CREATE POLICY "teachers_can_update_own_classes" 
  ON public.classes FOR UPDATE 
  USING (
    auth.uid() = teacher_id
  );

-- DELETE: Sınıfın kendi öğretmeni silebilir.
CREATE POLICY "teachers_can_delete_own_classes" 
  ON public.classes FOR DELETE 
  USING (
    auth.uid() = teacher_id
  );


-- ------------------------------------------
-- 3. CLASS_STUDENTS (Sınıf Kadrosu) TABLOSU
-- ------------------------------------------
-- SELECT: Herkes sınıf listesini görebilir.
CREATE POLICY "users_can_view_class_roster" 
  ON public.class_students FOR SELECT 
  USING (true);

-- INSERT: Sınıfın sahibi öğretmen sınıfa öğrenci ekleyebilir.
CREATE POLICY "teachers_can_add_students_to_own_classes" 
  ON public.class_students FOR INSERT 
  WITH CHECK (
    class_id IN (
      SELECT id FROM public.classes WHERE teacher_id = auth.uid()
    )
  );

-- DELETE: Sınıfın sahibi öğretmen sınıftan öğrenci çıkarabilir (SİLEBİLİR).
CREATE POLICY "teachers_can_remove_students_from_own_classes" 
  ON public.class_students FOR DELETE 
  USING (
    class_id IN (
      SELECT id FROM public.classes WHERE teacher_id = auth.uid()
    )
  );


-- ------------------------------------------
-- 4. QUIZZES (Sınavlar) TABLOSU
-- ------------------------------------------
-- SELECT: Herkes görebilir.
CREATE POLICY "users_can_view_all_quizzes" 
  ON public.quizzes FOR SELECT 
  USING (true);

-- INSERT: Giriş yapmış öğretmenler quiz oluşturabilir.
CREATE POLICY "teachers_can_create_quizzes" 
  ON public.quizzes FOR INSERT 
  WITH CHECK (
    auth.uid() = created_by
  );

-- UPDATE: Quizi oluşturan öğretmen güncelleyebilir.
CREATE POLICY "teachers_can_update_own_quizzes" 
  ON public.quizzes FOR UPDATE 
  USING (
    auth.uid() = created_by
  );

-- DELETE: Quizi oluşturan öğretmen silebilir.
CREATE POLICY "teachers_can_delete_own_quizzes" 
  ON public.quizzes FOR DELETE 
  USING (
    auth.uid() = created_by
  );


-- ------------------------------------------
-- 5. MATERIALS (Ders Materyalleri) TABLOSU
-- ------------------------------------------
-- SELECT: Herkes görebilir.
CREATE POLICY "users_can_view_all_materials" 
  ON public.materials FOR SELECT 
  USING (true);

-- INSERT: Öğretmenler materyal yükleyebilir.
CREATE POLICY "teachers_can_create_materials" 
  ON public.materials FOR INSERT 
  WITH CHECK (
    auth.uid() = uploader_id
  );

-- UPDATE: Materyali yükleyen öğretmen güncelleyebilir.
CREATE POLICY "teachers_can_update_own_materials" 
  ON public.materials FOR UPDATE 
  USING (
    auth.uid() = uploader_id
  );

-- DELETE: Materyali yükleyen öğretmen silebilir.
CREATE POLICY "teachers_can_delete_own_materials" 
  ON public.materials FOR DELETE 
  USING (
    auth.uid() = uploader_id
  );


-- ------------------------------------------
-- 6. QUESTIONS (Sorular) TABLOSU
-- ------------------------------------------
-- SELECT: Herkes görebilir.
CREATE POLICY "users_can_view_all_questions" 
  ON public.questions FOR SELECT 
  USING (true);

-- INSERT: Quizin sahibi olan öğretmen soru ekleyebilir.
CREATE POLICY "teachers_can_insert_questions_to_own_quizzes" 
  ON public.questions FOR INSERT 
  WITH CHECK (
    quiz_id IN (
      SELECT id FROM public.quizzes WHERE created_by = auth.uid()
    )
  );

-- UPDATE: Quizin sahibi olan öğretmen soruyu güncelleyebilir.
CREATE POLICY "teachers_can_update_questions_in_own_quizzes" 
  ON public.questions FOR UPDATE 
  USING (
    quiz_id IN (
      SELECT id FROM public.quizzes WHERE created_by = auth.uid()
    )
  );

-- DELETE: Quizin sahibi olan öğretmen soruyu silebilir.
CREATE POLICY "teachers_can_delete_questions_from_own_quizzes" 
  ON public.questions FOR DELETE 
  USING (
    quiz_id IN (
      SELECT id FROM public.quizzes WHERE created_by = auth.uid()
    )
  );

-- ========================================================
-- BİLİNİR EĞİTİM PLATFORMU - TÜM UYUMLU RLS POLİTİKALARI BAŞARIYLA KURULDU!
-- ========================================================
