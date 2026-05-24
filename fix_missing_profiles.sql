-- 1. Trigger fonksiyonunu 'role' sütunu ismine göre güncelliyoruz
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'ad_soyad', 'İsimsiz Kullanıcı'),
    COALESCE(new.raw_user_meta_data->>'role', 'student')
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Eğer trigger daha önce eklenmemişse auth.users üzerine ekliyoruz
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 3. Geçmişte kayıt olmuş ancak trigger hatası yüzünden 
-- profiles tablosuna eklenememiş kullanıcıları içeri aktarıyoruz.
INSERT INTO public.profiles (id, full_name, role)
SELECT 
  id, 
  COALESCE(raw_user_meta_data->>'ad_soyad', 'İsimsiz Kullanıcı'), 
  COALESCE(raw_user_meta_data->>'role', 'teacher')
FROM auth.users
WHERE id NOT IN (SELECT id FROM public.profiles);
