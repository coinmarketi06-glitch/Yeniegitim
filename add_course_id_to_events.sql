-- events tablosuna course_id sütunu ekleme (Müfredat ve Canlı Ders/Sınav bağlantısı için)
ALTER TABLE public.events 
ADD COLUMN IF NOT EXISTS course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE;

-- Sorgu performansını ve indekslemeyi optimize edelim
CREATE INDEX IF NOT EXISTS idx_events_course_id ON public.events(course_id);
