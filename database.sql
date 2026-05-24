-- Veritabanı Şeması: public.profiles ve auth trigger

-- 1. profiles tablosunu oluştur
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  ad_soyad TEXT NOT NULL,
  email TEXT NOT NULL,
  rol TEXT NOT NULL DEFAULT 'Öğrenci' CHECK (rol IN ('Öğrenci', 'Öğretmen', 'Veli', 'Admin')),
  avatar TEXT,
  xp INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  streak INTEGER DEFAULT 0,
  secili_karakter TEXT DEFAULT 'akinci',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS (Row Level Security) Politikaları
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Herkes kendi profilini görebilir"
ON public.profiles FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Herkes kendi profilini güncelleyebilir"
ON public.profiles FOR UPDATE
USING (auth.uid() = id);

-- 2. Trigger Function: Yeni kullanıcı kayıt olduğunda public.profiles tablosuna satır ekle
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, ad_soyad, email, rol)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'ad_soyad',
    new.email,
    COALESCE(new.raw_user_meta_data->>'rol', 'Öğrenci')
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Trigger: auth.users tablosuna kayıt yapıldığında fonksiyonu tetikle
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ========================================================
-- Soru & Quiz Motoru Veritabanı Şeması (Phase 7)
-- ========================================================

-- 1. categories (Ders/Alan)
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL, -- Örn: Tarih, Coğrafya
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. topics (Konu/Ünite)
CREATE TABLE IF NOT EXISTS public.topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL, -- Örn: Osmanlı'nın Kuruluşu
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. quizzes (Savaş/Bölüm)
CREATE TABLE IF NOT EXISTS public.quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id UUID REFERENCES public.topics(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  difficulty TEXT DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard', 'boss')),
  total_xp_reward INTEGER DEFAULT 100,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. questions (Soru Bankası)
CREATE TABLE IF NOT EXISTS public.questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID REFERENCES public.quizzes(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('multiple_choice', 'true_false', 'fill_blank')),
  content TEXT NOT NULL, -- Soru metni
  options JSONB, -- Şıklar (JSON array)
  correct_answer JSONB NOT NULL, -- Doğru cevap
  xp_reward INTEGER DEFAULT 10,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. quiz_attempts (Savaş Kayıtları)
CREATE TABLE IF NOT EXISTS public.quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  quiz_id UUID REFERENCES public.quizzes(id) ON DELETE CASCADE,
  score INTEGER DEFAULT 0,
  xp_earned INTEGER DEFAULT 0,
  time_spent_seconds INTEGER DEFAULT 0,
  completed BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. answers (Cevap Kayıtları - Detaylı Analiz İçin)
CREATE TABLE IF NOT EXISTS public.answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID REFERENCES public.quiz_attempts(id) ON DELETE CASCADE,
  question_id UUID REFERENCES public.questions(id) ON DELETE CASCADE,
  user_answer JSONB,
  is_correct BOOLEAN NOT NULL,
  time_taken_seconds INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ========================================================
-- RLS (Row Level Security) Politikaları (Phase 7)
-- ========================================================

-- Tüm yeni tablolarda RLS'yi aktif et
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.answers ENABLE ROW LEVEL SECURITY;

-- Okuma İzinleri (Herkes soruları ve kategorileri görebilir)
CREATE POLICY "Herkes kategorileri görebilir" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Herkes konuları görebilir" ON public.topics FOR SELECT USING (true);
CREATE POLICY "Herkes quizleri görebilir" ON public.quizzes FOR SELECT USING (true);
CREATE POLICY "Herkes soruları görebilir" ON public.questions FOR SELECT USING (true);

-- Yazma ve Okuma İzinleri (Kullanıcılar sadece kendi quiz attempt ve cevaplarını görebilir/yazabilir)
CREATE POLICY "Kullanıcılar kendi quiz attempt'lerini okuyabilir" ON public.quiz_attempts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Kullanıcılar kendi quiz attempt'lerini ekleyebilir" ON public.quiz_attempts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Kullanıcılar kendi quiz attempt'lerini güncelleyebilir" ON public.quiz_attempts FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Kullanıcılar kendi cevaplarını okuyabilir" ON public.answers FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.quiz_attempts
    WHERE public.quiz_attempts.id = public.answers.attempt_id
    AND public.quiz_attempts.user_id = auth.uid()
  )
);

CREATE POLICY "Kullanıcılar cevap ekleyebilir" ON public.answers FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.quiz_attempts
    WHERE public.quiz_attempts.id = public.answers.attempt_id
    AND public.quiz_attempts.user_id = auth.uid()
  )
);

-- ========================================================
-- ADMIN, ÖĞRETMEN VE VELİ PANELLERİ İÇİN YENİ TABLOLAR (Phase 8)
-- ========================================================

-- 1. schools (Kurumlar)
CREATE TABLE IF NOT EXISTS public.schools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  city TEXT,
  package_type TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'warning', 'expired')),
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. payments (Ödemeler)
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount DECIMAL(10, 2) NOT NULL,
  method TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. system_logs (Sistem Logları)
CREATE TABLE IF NOT EXISTS public.system_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  level TEXT NOT NULL CHECK (level IN ('info', 'warning', 'error', 'critical', 'success')),
  source TEXT NOT NULL,
  message TEXT NOT NULL,
  code TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. reports (İçerik Şikayetleri/Moderasyon)
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reported_user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  reporter_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  reason TEXT NOT NULL,
  content TEXT,
  severity TEXT DEFAULT 'low' CHECK (severity IN ('low', 'medium', 'high')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'resolved', 'ignored')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. classes (Öğretmen Sınıfları)
CREATE TABLE IF NOT EXISTS public.classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE,
  teacher_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  subject TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. class_students (Sınıf-Öğrenci Bağlantısı)
CREATE TABLE IF NOT EXISTS public.class_students (
  class_id UUID REFERENCES public.classes(id) ON DELETE CASCADE,
  student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  PRIMARY KEY (class_id, student_id)
);

-- 7. materials (Ders Materyalleri)
CREATE TABLE IF NOT EXISTS public.materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID REFERENCES public.classes(id) ON DELETE CASCADE,
  uploader_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('pdf', 'video', 'quiz', 'other')),
  file_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 8. events (Takvim Etkinlikleri)
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  class_id UUID REFERENCES public.classes(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('exam', 'deadline', 'meeting', 'other')),
  event_date TIMESTAMP WITH TIME ZONE NOT NULL,
  location TEXT,
  student_name TEXT,
  grade TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- YENİ TABLOLAR İÇİN RLS (Temel seviyede okuma izni)
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_students ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Herkes okulları görebilir" ON public.schools FOR SELECT USING (true);
CREATE POLICY "Sınıflar görülebilir" ON public.classes FOR SELECT USING (true);
CREATE POLICY "Sınıf öğrencileri görülebilir" ON public.class_students FOR SELECT USING (true);
