-- 1. subscription_plans tablosunu oluştur
CREATE TABLE IF NOT EXISTS public.subscription_plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  period TEXT NOT NULL CHECK (period IN ('Aylık', 'Yıllık', 'Tek Seferlik')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  description TEXT,
  features TEXT[] NOT NULL DEFAULT '{}',
  subscribers INTEGER DEFAULT 0,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS (Row Level Security) Politikaları
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;

-- Okuma Politikası: Herkes aktif planları görebilir
CREATE POLICY "Herkes aktif planları görebilir" ON public.subscription_plans
  FOR SELECT USING (true);

-- Yazma Politikası: Sadece Admin rolüne sahip kullanıcılar işlem yapabilir
CREATE POLICY "Sadece admin plan ekleyebilir/güncelleyebilir" ON public.subscription_plans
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

-- Temel Paketleri Ekleyelim
INSERT INTO public.subscription_plans (id, name, price, period, status, description, features, subscribers)
VALUES 
  (
    'plan-tyt',
    'TYT Hazırlık Paketi',
    499.00,
    'Aylık',
    'active',
    'Tüm TYT konu anlatımları, soru bankası erişimi ve haftalık denemeler.',
    ARRAY['Tüm TYT Konuları', '10,000+ Soru Çözümü', 'Yapay Zeka Çalışma Programı', 'Haftalık TYT Denemeleri'],
    1420
  ),
  (
    'plan-ayt',
    'AYT Uzmanlık Paketi',
    599.00,
    'Aylık',
    'active',
    'İleri düzey AYT dersleri, özel alan denemeleri ve detaylı rehberlik videoları.',
    ARRAY['Sayısal/Sözel/EA AYT Konuları', 'Gelişmiş Soru Çözümleri', 'Konu Analiz Raporları', 'Canlı Soru Çözüm Odaları'],
    980
  ),
  (
    'plan-vip',
    'VIP Birebir Koçluk',
    2499.00,
    'Aylık',
    'active',
    'Haftalık canlı 1-1 rehber öğretmen görüşmeleri ve kişiye özel günlük takip planları.',
    ARRAY['Haftalık 1-1 Canlı Görüşme', 'Özel Veli Bilgilendirme Portalı', '7/24 Rehberlik Desteği', 'Özel Çözüm Kampları'],
    155
  ),
  (
    'plan-camp',
    'Canlı Soru Çözüm Kampı',
    799.00,
    'Tek Seferlik',
    'active',
    'Sınav öncesi hızlandırılmış canlı konu tekrarları ve soru çözüm kampları.',
    ARRAY['50 Saat Canlı Yayın', 'Geçmiş Yayın Kayıtları', 'Kamp Özel PDF Dökümanları', 'Öğretmen Soru-Cevap Grubu'],
    410
  ),
  (
    'plan-premium',
    'Premium Sınırsız Sistem',
    4999.00,
    'Yıllık',
    'active',
    'Platformdaki tüm kurslar, sınavlar, canlı kamplar ve soru bankalarına sınırsız erişim.',
    ARRAY['Tüm Kurs & Kamplara Erişim', 'Tüm Canlı Ders & Replayler', 'Sınırsız Soru Bankası & AI Çözüm', 'VIP Rehberlik Desteği'],
    630
  )
ON CONFLICT (id) DO NOTHING;

-- sort_order kolonunu güvenle ekle
ALTER TABLE public.subscription_plans ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0;
