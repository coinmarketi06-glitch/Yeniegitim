-- 1. subscription_plans tablosuna entitlements kolonunu ekleyelim
ALTER TABLE public.subscription_plans 
ADD COLUMN IF NOT EXISTS entitlements TEXT[] NOT NULL DEFAULT '{}';

-- Mevcut paketlerin yetki tanımlarını güncelleyelim
UPDATE public.subscription_plans 
SET entitlements = ARRAY['video', 'pdf', 'quiz'] 
WHERE id = 'plan-tyt';

UPDATE public.subscription_plans 
SET entitlements = ARRAY['video', 'pdf', 'quiz', 'homework'] 
WHERE id = 'plan-ayt';

UPDATE public.subscription_plans 
SET entitlements = ARRAY['video', 'pdf', 'quiz', 'homework', 'live_lesson', 'coaching', 'club'] 
WHERE id = 'plan-vip';

UPDATE public.subscription_plans 
SET entitlements = ARRAY['video', 'pdf', 'live_lesson'] 
WHERE id = 'plan-camp';

UPDATE public.subscription_plans 
SET entitlements = ARRAY['video', 'pdf', 'quiz', 'homework', 'live_lesson', 'coaching', 'club'] 
WHERE id = 'plan-premium';

-- 2. materials tablosunu yeni tipler ve kolonlarla zenginleştirelim
ALTER TABLE public.materials 
ADD COLUMN IF NOT EXISTS description TEXT,
ADD COLUMN IF NOT EXISTS metadata JSONB NOT NULL DEFAULT '{}'::jsonb;

-- materials tablosunun type CHECK kısıtlamasını güncelleyelim
-- Önce eski kısıtlamayı kaldırıyoruz (adı genellikle materials_type_check olur)
ALTER TABLE public.materials DROP CONSTRAINT IF EXISTS materials_type_check;

-- Yeni tipleri destekleyen kısıtlamayı ekliyoruz
ALTER TABLE public.materials 
ADD CONSTRAINT materials_type_check 
CHECK (type IN ('pdf', 'video', 'quiz', 'homework', 'live_lesson', 'coaching', 'club'));

-- 3. plan_contents (Paket - İçerik Junction Table) tablosunu oluşturalım
CREATE TABLE IF NOT EXISTS public.plan_contents (
  plan_id TEXT REFERENCES public.subscription_plans(id) ON DELETE CASCADE,
  content_id UUID REFERENCES public.materials(id) ON DELETE CASCADE,
  PRIMARY KEY (plan_id, content_id)
);

-- RLS (Row Level Security) Politikaları plan_contents için aktif edelim
ALTER TABLE public.plan_contents ENABLE ROW LEVEL SECURITY;

-- Okuma Politikası: Herkes paket içerik eşleşmelerini okuyabilir (yetki kontrolü API katmanında veya SQL joins ile yapılacak)
CREATE POLICY "Herkes plan_contents tablosunu okuyabilir" ON public.plan_contents
  FOR SELECT USING (true);

-- Yazma Politikası: Sadece Admin rolüne sahip kullanıcılar işlem yapabilir
CREATE POLICY "Sadece admin plan_contents düzenleyebilir" ON public.plan_contents
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE public.profiles.id = auth.uid()
      AND (
        LOWER(public.profiles.role) = 'admin'
        OR public.profiles.role = 'Admin'
      )
    )
  );

-- ========================================================
-- ÖRNEK VERİLERİ (SEED DATA) EKLEYELİM
-- ========================================================

-- classes tablosunda bir sınıfımız olduğunu doğrulamak veya eklemek için:
-- Not: classes tablosunda school_id ve teacher_id mevcuttur. RLS'ye takılmamak için veya seed olması için:
-- Önce bir tane örnek sınıf oluşturalım.
-- Eğer öğretmen veya sınıf yoksa testlerde hata almamak için var olan bir sınıfı bulalım veya geçici bir sınıf id'si referans edelim.
-- Not: Mevcut veri tabanındaki classes tablosunu süzüp varsa kullanmak mantıklı.

-- Önce mock materyalleri ekleyelim (Eğer classes boşsa class_id'yi null yapabilmek veya REFERENCES'a uymak için)
-- materials tablosundaki class_id FK kısıtlaması nullable ise null eklenebilir, değilse ilişkileri kontrol edeceğiz.
-- Veritabanında class_id REFERENCES public.classes(id) ON DELETE CASCADE dir.
-- Sınıf oluşturmak gerekirse önce schools ve classes tablolarına ekleme yapalım:

INSERT INTO public.schools (id, name, city, package_type, status)
VALUES ('00000000-0000-0000-0000-000000000001', 'KapasiteMax Online Akademi', 'İstanbul', 'Enterprise', 'active')
ON CONFLICT (id) DO NOTHING;

-- Ahmet Yılmaz isimli mock öğretmen profili yoksa oluşturalım (UUID'si sabit olsun)
-- auth.users içinde bu id yoksa profiles FK hatası verebilir, bu yüzden RLS/FK kısıtlamalarını dikkate alarak uploader_id'yi null bırakabiliriz veya mevcut admin/öğretmen id'si atarız.
-- materials tablosunda uploader_id public.profiles(id) referansıdır ve nullable'dır.
-- Bu yüzden uploader_id ve class_id alanlarını null bırakmak en güvenli yoldur. Eğer veritabanı kısıtlaması NOT NULL değilse.
-- Kısıtlamaları incelediğimizde `uploader_id UUID REFERENCES public.profiles(id)` ve `class_id UUID REFERENCES public.classes(id)` nullable'dır.

-- Mock Sınıf Ekleyelim
INSERT INTO public.classes (id, school_id, name, subject)
VALUES ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'YKS Sayısal Derece Sınıfı', 'Matematik')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.classes (id, school_id, name, subject)
VALUES ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'YKS Sözel Şampiyonlar Sınıfı', 'Tarih')
ON CONFLICT (id) DO NOTHING;

-- Mock Materyalleri Ekleyelim (Materials)
-- 1. TYT Matematik Videosu
INSERT INTO public.materials (id, class_id, title, type, file_url, description, metadata)
VALUES (
  'e1111111-1111-1111-1111-111111111111',
  '10000000-0000-0000-0000-000000000001',
  'Temel Kavramlar ve Sayı Kümeleri - Ders 1',
  'video',
  'https://bunny-stream.b-cdn.net/yks-mat-1.mp4',
  'Bu dersimizde sayı kümelerini, tek-çift, pozitif-negatif sayıları ve ardışık sayıları detaylı olarak inceliyoruz.',
  '{"duration": "25:40", "level": "Başlangıç", "course_id": "c2"}'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- 2. TYT Tarih PDF Dökümanı
INSERT INTO public.materials (id, class_id, title, type, file_url, description, metadata)
VALUES (
  'e2222222-2222-2222-2222-222222222222',
  '10000000-0000-0000-0000-000000000002',
  'İslamiyet Öncesi Türk Tarihi - Ders Notu',
  'pdf',
  'https://kapasitemax-storage.s3.amazonaws.com/tarih-ders1.pdf',
  'İslamiyet öncesi kurulan ilk Türk devletleri, Orta Asya göçleri ve kültür uygarlık konusu detaylı özet PDF.',
  '{"page_count": 12, "level": "Tüm Düzeyler", "course_id": "c1"}'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- 3. AYT Matematik İleri Seviye Videosu (AYT paketi ve üzeri erişebilir)
INSERT INTO public.materials (id, class_id, title, type, file_url, description, metadata)
VALUES (
  'e3333333-3333-3333-3333-333333333333',
  '10000000-0000-0000-0000-000000000001',
  'İkinci Dereceden Denklemler ve Eşitsizlikler',
  'video',
  'https://bunny-stream.b-cdn.net/yks-mat-ayt.mp4',
  'İkinci dereceden denklemlerin kök analizi, delta hesaplamaları ve eşitsizlik tabloları oluşturma teknikleri.',
  '{"duration": "35:15", "level": "İleri Düzey", "course_id": "c2"}'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- 4. VIP Canlı Ders (Sadece VIP ve Premium paket erişebilir)
INSERT INTO public.materials (id, class_id, title, type, file_url, description, metadata)
VALUES (
  'e4444444-4444-4444-4444-444444444444',
  '10000000-0000-0000-0000-000000000001',
  'Birebir Derece Öğrencisi Derece Kampı - Canlı Ders',
  'live_lesson',
  'https://100ms.live/meeting/vip-derece-kamp',
  'Sadece VIP ve Premium öğrencilerine özel, Türkiye derecesi hedefleyen öğrenciler için canlı soru çözüm ve taktik dersi.',
  '{"duration": "50:00", "level": "VIP Derece", "course_id": "c2"}'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- 5. Özel VIP Koçluk Dosyası (Sadece VIP erişebilir)
INSERT INTO public.materials (id, class_id, title, type, file_url, description, metadata)
VALUES (
  'e5555555-5555-5555-5555-555555555555',
  '10000000-0000-0000-0000-000000000001',
  'Kişiye Özel YKS Haftalık Takip Şablonu',
  'coaching',
  'https://kapasitemax-storage.s3.amazonaws.com/kocluk-takip.pdf',
  'Haftalık bazda hedeflerinizin, çözdüğünüz soru sayılarının ve yanlış analizlerinizin takip edildiği VIP koçluk dökümanı.',
  '{"page_count": 2, "level": "Kişiye Özel", "course_id": "c2"}'::jsonb
) ON CONFLICT (id) DO NOTHING;


-- Paketler ile İçerikleri Eşleştirelim (plan_contents)
-- TYT Hazırlık Paketi (plan-tyt) Erişimleri:
-- TYT paketine sahip öğrenci sadece sayı kümeleri videosu ve İslamiyet öncesi Türk tarihi PDF'ini görebilir.
INSERT INTO public.plan_contents (plan_id, content_id) VALUES
  ('plan-tyt', 'e1111111-1111-1111-1111-111111111111'),
  ('plan-tyt', 'e2222222-2222-2222-2222-222222222222')
ON CONFLICT (plan_id, content_id) DO NOTHING;

-- AYT Uzmanlık Paketi (plan-ayt) Erişimleri:
-- AYT öğrencisi hem TYT materyallerini hem de AYT ileri seviye videosunu görebilir.
INSERT INTO public.plan_contents (plan_id, content_id) VALUES
  ('plan-ayt', 'e1111111-1111-1111-1111-111111111111'),
  ('plan-ayt', 'e2222222-2222-2222-2222-222222222222'),
  ('plan-ayt', 'e3333333-3333-3333-3333-333333333333')
ON CONFLICT (plan_id, content_id) DO NOTHING;

-- VIP Birebir Koçluk Paketi (plan-vip) Erişimleri:
-- VIP öğrencisi tüm materyallere, canlı derslere ve koçluk dosyalarına erişebilir.
INSERT INTO public.plan_contents (plan_id, content_id) VALUES
  ('plan-vip', 'e1111111-1111-1111-1111-111111111111'),
  ('plan-vip', 'e2222222-2222-2222-2222-222222222222'),
  ('plan-vip', 'e3333333-3333-3333-3333-333333333333'),
  ('plan-vip', 'e4444444-4444-4444-4444-444444444444'),
  ('plan-vip', 'e5555555-5555-5555-5555-555555555555')
ON CONFLICT (plan_id, content_id) DO NOTHING;

-- Canlı Soru Çözüm Kampı (plan-camp) Erişimleri:
-- Kamp öğrencisi TYT videolarını ve Canlı Dersi görebilir.
INSERT INTO public.plan_contents (plan_id, content_id) VALUES
  ('plan-camp', 'e1111111-1111-1111-1111-111111111111'),
  ('plan-camp', 'e4444444-4444-4444-4444-444444444444')
ON CONFLICT (plan_id, content_id) DO NOTHING;

-- Premium Sınırsız Sistem (plan-premium) Erişimleri:
-- Premium öğrencisi de tüm materyallere erişebilir.
INSERT INTO public.plan_contents (plan_id, content_id) VALUES
  ('plan-premium', 'e1111111-1111-1111-1111-111111111111'),
  ('plan-premium', 'e2222222-2222-2222-2222-222222222222'),
  ('plan-premium', 'e3333333-3333-3333-3333-333333333333'),
  ('plan-premium', 'e4444444-4444-4444-4444-444444444444'),
  ('plan-premium', 'e5555555-5555-5555-5555-555555555555')
ON CONFLICT (plan_id, content_id) DO NOTHING;
