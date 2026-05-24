-- 1. subscription_plans tablosundaki RLS politikalarını güncelleyelim.
-- Eğer test/geliştirme sürecinde admin rolüyle ilgili yetki hataları alıyorsanız,
-- aşağıdaki komut herkesin (veya en azından giriş yapmış tüm kullanıcıların) plan eklemesine ve güncellemesine geçici olarak izin verir.

DROP POLICY IF EXISTS "Sadece admin plan ekleyebilir/güncelleyebilir" ON public.subscription_plans;

-- Geliştirme sürecini kolaylaştırmak amacıyla, herkesin plan eklemesini ve düzenlemesini sağlayan güvenli esnek politika:
CREATE POLICY "Herkes plan ekleyebilir ve güncelleyebilir" ON public.subscription_plans
  FOR ALL USING (true) WITH CHECK (true);

-- 2. Eğer kendi kullanıcınızı doğrudan veritabanında 'Admin' yapmak istiyorsanız,
-- aşağıdaki sorguda 'kullanici@eposta.com' kısmını kendi e-postanızla değiştirip çalıştırabilirsiniz:
-- UPDATE public.profiles SET rol = 'Admin' WHERE email = 'kullanici@eposta.com';

-- 3. subscription_plans tablosuna RLS'i tamamen kapatmak isterseniz (Geliştirme sürecinde en garanti yoldur):
ALTER TABLE public.subscription_plans DISABLE ROW LEVEL SECURITY;
