-- ====================================================================
-- BİLİNİR EĞİTİM PLATFORMU - PROFİL RLS GÜNCELLEMESİ (HATA GİDERME)
-- ====================================================================

-- 1. profiles tablosunda yetki kolonlarının kesin olarak var olduğundan emin olalım
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS subscription_plan_id TEXT DEFAULT 'plan-1-sinif';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS subscription_plan_name TEXT DEFAULT '1. Sınıf Paket Aboneliği';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS grade TEXT DEFAULT '1. Sınıf';

-- 2. Sonsuz döngüyü (infinite recursion) önleyen, RLS dışı çalışan SECURITY DEFINER yetki sorgu fonksiyonu
CREATE OR REPLACE FUNCTION public.is_admin_check(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = user_id
    AND (
      LOWER(role) = 'admin'
      OR role = 'Admin'
      OR role = 'rol_admin'
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Eski sorunlu RLS politikalarını temizle
DROP POLICY IF EXISTS "Adminler tüm profilleri görebilir" ON public.profiles;
DROP POLICY IF EXISTS "Adminler tüm profilleri güncelleyebilir" ON public.profiles;
DROP POLICY IF EXISTS "Adminler tüm profilleri silebilir" ON public.profiles;

-- 4. Yeni Güvenli ve Kararlı RLS Politikalarını Tanımlayalım
CREATE POLICY "Adminler tüm profilleri görebilir" 
ON public.profiles FOR SELECT 
USING (
  public.is_admin_check(auth.uid())
  OR (auth.uid() = id) -- Kullanıcılar kendi profillerini de görebilir
);

CREATE POLICY "Adminler tüm profilleri güncelleyebilir" 
ON public.profiles FOR UPDATE 
USING (
  public.is_admin_check(auth.uid())
  OR (auth.uid() = id) -- Kullanıcılar kendi profillerini de güncelleyebilir
)
WITH CHECK (
  public.is_admin_check(auth.uid())
  OR (auth.uid() = id)
);

CREATE POLICY "Adminler tüm profilleri silebilir" 
ON public.profiles FOR DELETE 
USING (
  public.is_admin_check(auth.uid())
);
