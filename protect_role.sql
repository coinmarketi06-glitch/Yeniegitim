-- Bu SQL scripti, "profiles" tablosundaki rol sütununun 
-- sıradan kullanıcılar tarafından Supabase Client kullanılarak 
-- değiştirilmesini veritabanı seviyesinde katı bir şekilde engeller.

CREATE OR REPLACE FUNCTION public.protect_profile_role()
RETURNS trigger AS $$
BEGIN
  -- Eğer rolu değiştirmeye çalışılıyorsa:
  IF NEW.rol IS DISTINCT FROM OLD.rol THEN
    
    -- İsteği yapan kişinin JWT token'ından rol bilgisini alalım.
    -- App_metadata içerisine kendi yazdığımız custom rolümüz:
    -- NOT: Supabase arka plan servisleri (Service Role) bu kısıtlamaya takılmaz.
    IF (auth.jwt() -> 'app_metadata' ->> 'role') != 'admin' THEN
      -- Eğer işlemi yapan bir "admin" değilse işlemi kesin olarak reddet
      RAISE EXCEPTION 'Güvenlik İhlali: Kullanıcılar kendi rollerini değiştiremez.';
    END IF;

  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Varsa eski trigger'ı silelim
DROP TRIGGER IF EXISTS enforce_role_protection ON public.profiles;

-- Güncelleme öncesi çalışacak trigger'ı bağlayalım
CREATE TRIGGER enforce_role_protection
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE PROCEDURE public.protect_profile_role();
