-- ====================================================================
-- BİLİNİR EĞİTİM PLATFORMU - ÖĞRETMEN ONAYLAMA VE GÜVENLİK SQL SCRIPT
-- ====================================================================

-- 1. profiles tablosuna is_approved kolonunu ekle (yoksa)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_approved BOOLEAN DEFAULT false;

-- 2. Mevcut kullanıcıları approved yap (geriye dönük uyumluluk ve kesintisiz çalışma için)
UPDATE public.profiles SET is_approved = true WHERE is_approved IS NULL;

-- 3. Yeni kayıt tetikleyicisini (handle_new_user) güncelle:
-- Öğretmenler varsayılan olarak onaylanmamış (false), diğer tüm roller (student, parent, admin) doğrudan onaylı (true) başlar.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  new_role TEXT;
  approved_status BOOLEAN;
BEGIN
  new_role := COALESCE(new.raw_user_meta_data->>'role', 'student');
  
  -- Sadece öğretmenler için onay durumu false, diğerleri için true
  IF new_role = 'teacher' OR new_role = 'ogretmen' OR new_role = 'Öğretmen' THEN
    approved_status := false;
  ELSE
    approved_status := true;
  END IF;

  INSERT INTO public.profiles (id, full_name, role, is_approved)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'ad_soyad', 'İsimsiz Kullanıcı'),
    new_role,
    approved_status
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Rol ve Onay durumunu JWT (app_metadata) ile eşitleyen fonksiyonu güncelle
CREATE OR REPLACE FUNCTION public.sync_role_to_auth()
RETURNS trigger AS $$
BEGIN
  UPDATE auth.users
  SET raw_app_meta_data = 
    COALESCE(raw_app_meta_data, '{}'::jsonb) || 
    jsonb_build_object('role', NEW.role, 'is_approved', NEW.is_approved)
  WHERE id = NEW.id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. Trigger'ı profiles tablosundaki hem role hem de is_approved sütunlarının değişimine göre çalışacak şekilde güncelle
DROP TRIGGER IF EXISTS on_profile_role_change ON public.profiles;
CREATE TRIGGER on_profile_role_change
AFTER INSERT OR UPDATE OF role, is_approved ON public.profiles
FOR EACH ROW EXECUTE PROCEDURE public.sync_role_to_auth();

-- 6. RLS yetkilerini düzenle: Adminler tüm profilleri ve ödemeleri görebilmeli ve düzenleyebilmeli
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- Admin profiles politikaları
DROP POLICY IF EXISTS "Adminler tüm profilleri görebilir" ON public.profiles;
CREATE POLICY "Adminler tüm profilleri görebilir" 
ON public.profiles FOR SELECT 
USING ( (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin' );

DROP POLICY IF EXISTS "Adminler tüm profilleri güncelleyebilir" ON public.profiles;
CREATE POLICY "Adminler tüm profilleri güncelleyebilir" 
ON public.profiles FOR UPDATE 
USING ( (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin' );

DROP POLICY IF EXISTS "Adminler tüm profilleri silebilir" ON public.profiles;
CREATE POLICY "Adminler tüm profilleri silebilir" 
ON public.profiles FOR DELETE 
USING ( (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin' );

-- Admin payments politikaları
DROP POLICY IF EXISTS "Adminler tüm ödemeleri görebilir" ON public.payments;
CREATE POLICY "Adminler tüm ödemeleri görebilir" 
ON public.payments FOR SELECT 
USING ( (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin' );

DROP POLICY IF EXISTS "Adminler tüm ödemeleri yönetebilir" ON public.payments;
CREATE POLICY "Adminler tüm ödemeleri yönetebilir" 
ON public.payments FOR ALL 
USING ( (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin' );

-- 7. Geçmişte atanmış ama JWT app_metadata'sı güncellenmemiş tüm kullanıcıların JWT meta verilerini (app_metadata) son durumla eşitle
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN SELECT id, role, is_approved FROM public.profiles LOOP
    UPDATE auth.users
    SET raw_app_meta_data = 
      COALESCE(raw_app_meta_data, '{}'::jsonb) || 
      jsonb_build_object('role', r.role, 'is_approved', r.is_approved)
    WHERE id = r.id;
  END LOOP;
END;
$$;
