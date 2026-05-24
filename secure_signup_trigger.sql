-- ====================================================================
-- BİLİNİR EĞİTİM PLATFORMU - KAYIT ROLÜ GÜVENLİK TETİKLEYİCİ GÜNCELLEMESİ
-- ====================================================================
--
-- Bu SQL betiği, doğrudan Supabase Auth API üzerinden (Next.js bypass edilerek)
-- yapılabilecek "admin" rolü alma (Privilege Escalation) açığını kapatır.
--
-- Bu betiği Supabase Dashboard -> SQL Editor alanında çalıştırabilirsiniz.

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  new_role TEXT;
  approved_status BOOLEAN;
BEGIN
  -- Dışarıdan gelen user_metadata içindeki rolü al
  new_role := COALESCE(new.raw_user_meta_data->>'role', 'student');
  
  -- GÜVENLİK ÖNLEMİ: Kayıt olan kullanıcı kesinlikle doğrudan "admin" rolünü ALAMAZ.
  -- Eğer istek "admin" ise otomatik olarak "student" rolüne düşürülür.
  IF LOWER(new_role) = 'admin' THEN
    new_role := 'student';
  END IF;

  -- Sadece öğretmenler için onay durumu false, diğerleri için true başlar
  IF new_role = 'teacher' OR new_role = 'ogretmen' OR new_role = 'Öğretmen' THEN
    approved_status := false;
  ELSE
    approved_status := true;
  END IF;

  -- Profile kaydını ekle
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

-- Bilgilendirme: Trigger'ı yeniden oluşturmaya gerek yoktur çünkü fonksiyon güncellenmiştir.
-- Fonksiyon SECURITY DEFINER yetkisiyle çalıştığı için güvenlidir.
