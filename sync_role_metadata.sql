-- Bu SQL scripti, Supabase üzerinde custom claims (app_metadata) kullanarak
-- rol bilgisini JWT içine güvenli bir şekilde ekler.
-- Böylece Edge (Middleware) katmanında veritabanına gitmeye gerek kalmaz.

-- 1. Kullanıcı rolleri değiştiğinde auth.users içindeki app_metadata'yı güncelleyecek fonksiyon
CREATE OR REPLACE FUNCTION public.sync_role_to_auth()
RETURNS trigger AS $$
BEGIN
  -- Sadece role veya rol sütunu değiştiğinde çalışsın
  -- Eğer profil oluşturuluyorsa ya da rol güncelleniyorsa:
  UPDATE auth.users
  SET raw_app_meta_data = 
    COALESCE(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role', NEW.rol)
  WHERE id = NEW.id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. profiles tablosuna trigger ekleyelim
DROP TRIGGER IF EXISTS on_profile_role_change ON public.profiles;
CREATE TRIGGER on_profile_role_change
AFTER INSERT OR UPDATE OF rol ON public.profiles
FOR EACH ROW EXECUTE PROCEDURE public.sync_role_to_auth();

-- 3. Mevcut kullanıcıların rol bilgilerini app_metadata'ya (JWT) kopyalayalım
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN SELECT id, rol FROM public.profiles LOOP
    UPDATE auth.users
    SET raw_app_meta_data = 
      COALESCE(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role', r.rol)
    WHERE id = r.id;
  END LOOP;
END;
$$;
