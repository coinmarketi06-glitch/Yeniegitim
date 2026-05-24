-- ====================================================================
-- BİLİNİR EĞİTİM PLATFORMU - ÜRETİM ORTAMI VERİTABANI GÜVENLİK (RLS) POLİTİKALARI
-- ====================================================================
--
-- Bu SQL betiği, veri tabanındaki tüm tablolar için Row Level Security (RLS)
-- politikalarını en yüksek güvenlik standartlarına göre (Defense-in-Depth) yeniden yapılandırır.
--
-- ⚡ HATA ÖNLEME GÜNCELLEMESİ: Tablolar henüz oluşturulmamışsa scriptin hata 
-- vermesini (ERROR: relation does not exist) engellemek amacıyla tüm RLS ve 
-- politika tanımlamaları tablo varlık kontrolü (IF EXISTS) ile sarmalanmıştır.
--
-- Bu betiği Supabase Dashboard -> SQL Editor alanında çalıştırabilirsiniz.

-- ====================================================================
-- 1. PROFILES TABLOSU GÜVENLİĞİ
-- ====================================================================
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'profiles') THEN
    ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
    
    DROP POLICY IF EXISTS "Herkes kendi profilini görebilir" ON public.profiles;
    DROP POLICY IF EXISTS "Herkes kendi profilini güncelleyebilir" ON public.profiles;
    DROP POLICY IF EXISTS "Adminler tüm profilleri görebilir" ON public.profiles;
    DROP POLICY IF EXISTS "Adminler tüm profilleri güncelleyebilir" ON public.profiles;
    DROP POLICY IF EXISTS "Adminler tüm profilleri silebilir" ON public.profiles;
    DROP POLICY IF EXISTS "Profiles select policy" ON public.profiles;
    DROP POLICY IF EXISTS "Profiles update policy" ON public.profiles;
    DROP POLICY IF EXISTS "Profiles admin delete policy" ON public.profiles;

    -- Herkes kendi profilini veya admin tüm profilleri görebilir
    CREATE POLICY "Profiles select policy" ON public.profiles
      FOR SELECT TO authenticated
      USING (auth.uid() = id OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

    -- Herkes kendi profilini güncelleyebilir
    CREATE POLICY "Profiles update policy" ON public.profiles
      FOR UPDATE TO authenticated
      USING (auth.uid() = id)
      WITH CHECK (auth.uid() = id);

    -- Sadece Admin rolüne sahip kullanıcılar profil silebilir
    CREATE POLICY "Profiles admin delete policy" ON public.profiles
      FOR DELETE TO authenticated
      USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
  END IF;
END $$;

-- ====================================================================
-- 2. SUBSCRIPTIONS & PLANS TABLOSU GÜVENLİĞİ
-- ====================================================================
DO $$
BEGIN
  -- Subscriptions tablosu kontrolü
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'subscriptions') THEN
    ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
    
    DROP POLICY IF EXISTS "Users can view own subscription" ON public.subscriptions;
    DROP POLICY IF EXISTS "Service role can manage subscriptions" ON public.subscriptions;
    DROP POLICY IF EXISTS "Subscriptions select policy" ON public.subscriptions;

    CREATE POLICY "Subscriptions select policy" ON public.subscriptions
      FOR SELECT TO authenticated
      USING (auth.uid() = user_id OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
  END IF;

  -- Subscription Plans tablosu kontrolü
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'subscription_plans') THEN
    ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
    
    DROP POLICY IF EXISTS "Herkes plan ekleyebilir ve güncelleyebilir" ON public.subscription_plans;
    DROP POLICY IF EXISTS "Sadece admin plan ekleyebilir/güncelleyebilir" ON public.subscription_plans;
    DROP POLICY IF EXISTS "Subscription plans admin policy" ON public.subscription_plans;
    DROP POLICY IF EXISTS "Subscription plans select policy" ON public.subscription_plans;

    CREATE POLICY "Subscription plans select policy" ON public.subscription_plans
      FOR SELECT TO authenticated
      USING (true);

    CREATE POLICY "Subscription plans admin policy" ON public.subscription_plans
      FOR ALL TO authenticated
      USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
  END IF;
END $$;

-- ====================================================================
-- 3. PAYMENTS TABLOSU GÜVENLİĞİ
-- ====================================================================
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'payments') THEN
    ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
    
    DROP POLICY IF EXISTS "Adminler tüm ödemeleri görebilir" ON public.payments;
    DROP POLICY IF EXISTS "Adminler tüm ödemeleri yönetebilir" ON public.payments;
    DROP POLICY IF EXISTS "Payments select policy" ON public.payments;
    DROP POLICY IF EXISTS "Payments admin insert/update/delete policy" ON public.payments;

    CREATE POLICY "Payments select policy" ON public.payments
      FOR SELECT TO authenticated
      USING (auth.uid() = user_id OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

    CREATE POLICY "Payments admin insert/update/delete policy" ON public.payments
      FOR ALL TO authenticated
      USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
  END IF;
END $$;

-- ====================================================================
-- 4. NOTIFICATIONS TABLOSU GÜVENLİĞİ
-- ====================================================================
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'notifications') THEN
    ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
    
    DROP POLICY IF EXISTS "Users can view their own notifications" ON public.notifications;
    DROP POLICY IF EXISTS "Users can update their own notifications" ON public.notifications;
    DROP POLICY IF EXISTS "Notifications select policy" ON public.notifications;
    DROP POLICY IF EXISTS "Notifications update policy" ON public.notifications;

    CREATE POLICY "Notifications select policy" ON public.notifications
      FOR SELECT TO authenticated
      USING (auth.uid() = user_id);

    CREATE POLICY "Notifications update policy" ON public.notifications
      FOR UPDATE TO authenticated
      USING (auth.uid() = user_id)
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- ====================================================================
-- 5. QUIZ MUKAVEMETİ VE İLİŞKİLİ TABLOLAR
-- ====================================================================
DO $$
BEGIN
  -- Categories
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'categories') THEN
    ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "Herkes kategorileri görebilir" ON public.categories;
    DROP POLICY IF EXISTS "Categories select policy" ON public.categories;
    DROP POLICY IF EXISTS "Categories admin policy" ON public.categories;
    
    CREATE POLICY "Categories select policy" ON public.categories FOR SELECT TO authenticated USING (true);
    CREATE POLICY "Categories admin policy" ON public.categories FOR ALL TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
  END IF;

  -- Topics
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'topics') THEN
    ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "Herkes konuları görebilir" ON public.topics;
    DROP POLICY IF EXISTS "Topics select policy" ON public.topics;
    DROP POLICY IF EXISTS "Topics admin policy" ON public.topics;
    
    CREATE POLICY "Topics select policy" ON public.topics FOR SELECT TO authenticated USING (true);
    CREATE POLICY "Topics admin policy" ON public.topics FOR ALL TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
  END IF;

  -- Quizzes
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'quizzes') THEN
    ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "Herkes quizleri görebilir" ON public.quizzes;
    DROP POLICY IF EXISTS "Quizzes select policy" ON public.quizzes;
    DROP POLICY IF EXISTS "Quizzes admin policy" ON public.quizzes;
    
    CREATE POLICY "Quizzes select policy" ON public.quizzes FOR SELECT TO authenticated USING (true);
    CREATE POLICY "Quizzes admin policy" ON public.quizzes FOR ALL TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
  END IF;

  -- Questions
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'questions') THEN
    ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "Herkes soruları görebilir" ON public.questions;
    DROP POLICY IF EXISTS "Questions select policy" ON public.questions;
    DROP POLICY IF EXISTS "Questions admin policy" ON public.questions;
    
    CREATE POLICY "Questions select policy" ON public.questions FOR SELECT TO authenticated USING (true);
    CREATE POLICY "Questions admin policy" ON public.questions FOR ALL TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
  END IF;

  -- Quiz Attempts
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'quiz_attempts') THEN
    ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "Kullanıcılar kendi quiz attempt'lerini okuyabilir" ON public.quiz_attempts;
    DROP POLICY IF EXISTS "Kullanıcılar kendi quiz attempt'lerini ekleyebilir" ON public.quiz_attempts;
    DROP POLICY IF EXISTS "Kullanıcılar kendi quiz attempt'lerini güncelleyebilir" ON public.quiz_attempts;
    DROP POLICY IF EXISTS "Quiz attempts select policy" ON public.quiz_attempts;
    DROP POLICY IF EXISTS "Quiz attempts insert policy" ON public.quiz_attempts;
    DROP POLICY IF EXISTS "Quiz attempts update policy" ON public.quiz_attempts;
    
    CREATE POLICY "Quiz attempts select policy" ON public.quiz_attempts FOR SELECT TO authenticated USING (auth.uid() = user_id);
    CREATE POLICY "Quiz attempts insert policy" ON public.quiz_attempts FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "Quiz attempts update policy" ON public.quiz_attempts FOR UPDATE TO authenticated USING (auth.uid() = user_id);
  END IF;

  -- Answers
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'answers') THEN
    ALTER TABLE public.answers ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "Kullanıcılar kendi cevaplarını okuyabilir" ON public.answers;
    DROP POLICY IF EXISTS "Kullanıcılar cevap ekleyebilir" ON public.answers;
    DROP POLICY IF EXISTS "Answers select policy" ON public.answers;
    DROP POLICY IF EXISTS "Answers insert policy" ON public.answers;
    
    CREATE POLICY "Answers select policy" ON public.answers FOR SELECT TO authenticated USING (
      EXISTS (
        SELECT 1 FROM public.quiz_attempts
        WHERE public.quiz_attempts.id = public.answers.attempt_id
        AND public.quiz_attempts.user_id = auth.uid()
      )
    );
    CREATE POLICY "Answers insert policy" ON public.answers FOR INSERT TO authenticated WITH CHECK (
      EXISTS (
        SELECT 1 FROM public.quiz_attempts
        WHERE public.quiz_attempts.id = public.answers.attempt_id
        AND public.quiz_attempts.user_id = auth.uid()
      )
    );
  END IF;
END $$;

-- ====================================================================
-- 6. DERS / SINIF VE MATERYAL YETKİLERİ
-- ====================================================================
DO $$
BEGIN
  -- Schools
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'schools') THEN
    ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "Herkes okulları görebilir" ON public.schools;
    DROP POLICY IF EXISTS "Schools select policy" ON public.schools;
    
    CREATE POLICY "Schools select policy" ON public.schools FOR SELECT TO authenticated USING (true);
  END IF;

  -- Classes
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'classes') THEN
    ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "Sınıflar görülebilir" ON public.classes;
    DROP POLICY IF EXISTS "Classes select policy" ON public.classes;
    DROP POLICY IF EXISTS "Classes write policy" ON public.classes;
    
    CREATE POLICY "Classes select policy" ON public.classes FOR SELECT TO authenticated USING (true);
    CREATE POLICY "Classes write policy" ON public.classes FOR ALL TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'teacher'));
  END IF;

  -- Class Students
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'class_students') THEN
    ALTER TABLE public.class_students ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "Sınıf öğrencileri görülebilir" ON public.class_students;
    DROP POLICY IF EXISTS "Class students select policy" ON public.class_students;
    DROP POLICY IF EXISTS "Class students write policy" ON public.class_students;
    
    CREATE POLICY "Class students select policy" ON public.class_students FOR SELECT TO authenticated USING (true);
    CREATE POLICY "Class students write policy" ON public.class_students FOR ALL TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'teacher'));
  END IF;

  -- Materials
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'materials') THEN
    ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "Materials select policy" ON public.materials;
    DROP POLICY IF EXISTS "Materials write policy" ON public.materials;
    
    CREATE POLICY "Materials select policy" ON public.materials FOR SELECT TO authenticated USING (true);
    CREATE POLICY "Materials write policy" ON public.materials FOR ALL TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'teacher'));
  END IF;

  -- System Logs
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'system_logs') THEN
    ALTER TABLE public.system_logs ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "System logs admin policy" ON public.system_logs;
    
    CREATE POLICY "System logs admin policy" ON public.system_logs FOR SELECT TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
  END IF;

  -- Reports
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'reports') THEN
    ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "Reports insert policy" ON public.reports;
    DROP POLICY IF EXISTS "Reports admin policy" ON public.reports;
    
    CREATE POLICY "Reports insert policy" ON public.reports FOR INSERT TO authenticated WITH CHECK (auth.uid() = reporter_id);
    CREATE POLICY "Reports admin policy" ON public.reports FOR ALL TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
  END IF;

  -- Courses
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'courses') THEN
    ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
    
    DROP POLICY IF EXISTS "Kursları yetkili kullanıcılar görebilir" ON public.courses;
    DROP POLICY IF EXISTS "Sadece admin kurs ekleyebilir" ON public.courses;
    DROP POLICY IF EXISTS "Adminler ve ilgili öğretmenler kursu güncelleyebilir" ON public.courses;
    DROP POLICY IF EXISTS "Sadece admin kurs silebilir" ON public.courses;
    DROP POLICY IF EXISTS "Courses select policy" ON public.courses;
    DROP POLICY IF EXISTS "Courses insert policy" ON public.courses;
    DROP POLICY IF EXISTS "Courses update policy" ON public.courses;
    DROP POLICY IF EXISTS "Courses delete policy" ON public.courses;
    
    -- Okuma izni: Öğretmenler/Adminler tümünü görebilir, öğrenciler ise sadece yayınlanmış olanları görebilir
    CREATE POLICY "Courses select policy" ON public.courses
      FOR SELECT TO authenticated
      USING (
        (auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'teacher')
        OR is_published = true
      );

    -- Ekleme izni: Yalnızca admin ve öğretmenler kurs ekleyebilir
    CREATE POLICY "Courses insert policy" ON public.courses
      FOR INSERT TO authenticated
      WITH CHECK (
        (auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'teacher')
        AND (teacher_id = auth.uid() OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
      );

    -- Güncelleme izni: Adminler veya ilgili öğretmenler kendi kursunu güncelleyebilir
    CREATE POLICY "Courses update policy" ON public.courses
      FOR UPDATE TO authenticated
      USING (
        (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
        OR (teacher_id = auth.uid() AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'teacher')
      )
      WITH CHECK (
        (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
        OR (teacher_id = auth.uid() AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'teacher')
      );

    -- Silme izni: Adminler veya ilgili öğretmenler kendi kursunu silebilir
    CREATE POLICY "Courses delete policy" ON public.courses
      FOR DELETE TO authenticated
      USING (
        (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
        OR (teacher_id = auth.uid() AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'teacher')
      );
  END IF;
END $$;

