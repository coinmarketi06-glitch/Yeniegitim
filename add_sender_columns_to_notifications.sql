-- notifications tablosuna gönderen bilgilerinin eklenmesi
ALTER TABLE public.notifications 
ADD COLUMN IF NOT EXISTS sender_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS sender_name text,
ADD COLUMN IF NOT EXISTS sender_role text;

-- Realtime yayını için notifications tablosunu güncelle
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
-- Not: Eğer tablo zaten yayındaysa bu komut hata verebilir, yoksayılabilir.
