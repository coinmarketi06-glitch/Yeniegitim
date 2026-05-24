-- Bilinir Eğitim Platformu - Sınıf Oluşturma ve Yabancı Anahtar (Foreign Key) Düzeltme SQL Scripti
--
-- SORUN: Sınıf eklerken alınan "classes_teacher_id_fkey" yabancı anahtar kısıtlaması hatası.
-- NEDEN: Live veritabanındaki "classes" tablosu, "teacher_id" sütununu "profiles" tablosu yerine 
--        eski/boş olan "users" tablosuna referans gösteriyor. Bu sebeple kayıt hatası alınıyor.
-- ÇÖZÜM: Tüm tablolardaki kısıtlamaları (Foreign Key) doğru şekilde "profiles" tablosuna bağlamak.

-- 1. classes tablosu için yabancı anahtar ilişkisini düzelt
ALTER TABLE public.classes DROP CONSTRAINT IF EXISTS classes_teacher_id_fkey;
ALTER TABLE public.classes 
  ADD CONSTRAINT classes_teacher_id_fkey 
  FOREIGN KEY (teacher_id) 
  REFERENCES public.profiles(id) 
  ON DELETE CASCADE;

-- 2. class_students tablosu için yabancı anahtar ilişkisini düzelt
ALTER TABLE public.class_students DROP CONSTRAINT IF EXISTS class_students_student_id_fkey;
ALTER TABLE public.class_students 
  ADD CONSTRAINT class_students_student_id_fkey 
  FOREIGN KEY (student_id) 
  REFERENCES public.profiles(id) 
  ON DELETE CASCADE;

-- 3. materials tablosu için yabancı anahtar ilişkisini düzelt
ALTER TABLE public.materials DROP CONSTRAINT IF EXISTS materials_uploader_id_fkey;
ALTER TABLE public.materials 
  ADD CONSTRAINT materials_uploader_id_fkey 
  FOREIGN KEY (uploader_id) 
  REFERENCES public.profiles(id) 
  ON DELETE CASCADE;

-- 4. events tablosu için yabancı anahtar ilişkisini düzelt
ALTER TABLE public.events DROP CONSTRAINT IF EXISTS events_creator_id_fkey;
ALTER TABLE public.events 
  ADD CONSTRAINT events_creator_id_fkey 
  FOREIGN KEY (creator_id) 
  REFERENCES public.profiles(id) 
  ON DELETE CASCADE;

-- 5. quiz_attempts tablosu için yabancı anahtar ilişkisini düzelt
ALTER TABLE public.quiz_attempts DROP CONSTRAINT IF EXISTS quiz_attempts_user_id_fkey;
ALTER TABLE public.quiz_attempts 
  ADD CONSTRAINT quiz_attempts_user_id_fkey 
  FOREIGN KEY (user_id) 
  REFERENCES public.profiles(id) 
  ON DELETE CASCADE;

-- 6. payments tablosu için yabancı anahtar ilişkisini düzelt
ALTER TABLE public.payments DROP CONSTRAINT IF EXISTS payments_user_id_fkey;
ALTER TABLE public.payments 
  ADD CONSTRAINT payments_user_id_fkey 
  FOREIGN KEY (user_id) 
  REFERENCES public.profiles(id) 
  ON DELETE CASCADE;

-- 7. reports tablosu için yabancı anahtar ilişkilerini düzelt
ALTER TABLE public.reports DROP CONSTRAINT IF EXISTS reports_reported_user_id_fkey;
ALTER TABLE public.reports 
  ADD CONSTRAINT reports_reported_user_id_fkey 
  FOREIGN KEY (reported_user_id) 
  REFERENCES public.profiles(id) 
  ON DELETE CASCADE;

ALTER TABLE public.reports DROP CONSTRAINT IF EXISTS reports_reporter_id_fkey;
ALTER TABLE public.reports 
  ADD CONSTRAINT reports_reporter_id_fkey 
  FOREIGN KEY (reporter_id) 
  REFERENCES public.profiles(id) 
  ON DELETE CASCADE;

-- BİLGİLENDİRME: Bu işlemler veritabanındaki mevcut hiçbir veriyi silmez. 
-- Sadece tablolar arası ilişkilerin doğru kurulmasını ve sınıf oluşturma gibi işlemlerin sorunsuz çalışmasını sağlar.
