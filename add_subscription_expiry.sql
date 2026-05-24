-- profiles tablosuna abonelik süre takip kolonlarını ekleyelim
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS subscription_approved_at TIMESTAMP WITH TIME ZONE DEFAULT now();
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS subscription_expires_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + INTERVAL '1 year');

-- Geriye dönük olarak mevcut kayıtlar için onay ve bitiş sürelerini set edelim
UPDATE public.profiles
SET 
  subscription_approved_at = COALESCE(created_at, now())
WHERE subscription_approved_at IS NULL;

UPDATE public.profiles
SET 
  subscription_expires_at = subscription_approved_at + INTERVAL '1 year'
WHERE subscription_expires_at IS NULL;
