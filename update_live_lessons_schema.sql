-- ====================================================================
-- KAPASİTEMAX CANLI DERS SİSTEMİ VERİTABANI ŞEMA VE GÜVENLİK YAMASI
-- ====================================================================

-- 1. events tablosuna gerekli yeni kolonları ekleyelim (Eğer yoksa)
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS platform TEXT DEFAULT 'meet';
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS duration_minutes INTEGER DEFAULT 0;
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS participant_count INTEGER DEFAULT 0;
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS attendance_logs JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS stats JSONB DEFAULT '{}'::jsonb;

-- 2. Platform ve Grade kolonları için check constraints ekleyelim
ALTER TABLE public.events DROP CONSTRAINT IF EXISTS events_platform_check;
ALTER TABLE public.events ADD CONSTRAINT events_platform_check CHECK (platform IN ('zoom', 'meet', 'jitsi'));

-- 3. Performans için indeks oluşturalım
CREATE INDEX IF NOT EXISTS idx_events_platform ON public.events(platform);
CREATE INDEX IF NOT EXISTS idx_events_grade ON public.events(grade);

-- 4. RLS (Row Level Security) - Adminlerin tüm Canlı Dersler ve Etkinlikler üzerinde tam kontrol sahibi olmasını sağla
DROP POLICY IF EXISTS "admins_all_access_on_events" ON public.events;
CREATE POLICY "admins_all_access_on_events" 
  ON public.events FOR ALL 
  TO authenticated
  USING (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'Admin'
  )
  WITH CHECK (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'Admin'
  );

-- 5. Status CHECK constraint'ini güncelleyerek active ve completed durumlarını desteklemesini sağlayalım
ALTER TABLE public.events DROP CONSTRAINT IF EXISTS events_status_check;
ALTER TABLE public.events ADD CONSTRAINT events_status_check CHECK (status IN ('pending', 'approved', 'rejected', 'active', 'completed'));

