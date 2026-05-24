-- 1. Quizzes Table (Sınavlar/Testler)
CREATE TABLE public.quizzes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  topic TEXT NOT NULL DEFAULT 'Genel',
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view quizzes" ON public.quizzes FOR SELECT USING (true);
CREATE POLICY "Teachers can insert quizzes" ON public.quizzes FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'teacher')
);

-- 2. Questions Table (Sorular)
CREATE TABLE public.questions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  quiz_id UUID REFERENCES public.quizzes(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL, -- 'multiple_choice', 'true_false', 'fill_blank', 'matching', 'sorting', 'open_ended'
  content TEXT NOT NULL,
  options JSONB, -- Storing array of options, or objects for matching
  correct_answer JSONB NOT NULL, -- Storing the correct logic depending on type
  xp_reward INTEGER DEFAULT 10,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view questions" ON public.questions FOR SELECT USING (true);
CREATE POLICY "Teachers can insert questions" ON public.questions FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'teacher')
);

-- 3. Initial Mock Data (Sistemin boş kalmaması için örnek veriler)
-- Insert a dummy quiz to assign questions to. We assume teacher id might be unknown, so created_by is null.
INSERT INTO public.quizzes (id, title, topic) VALUES
('11111111-1111-1111-1111-111111111111', 'Tarih 1. Dönem Denemesi', 'Tarih'),
('22222222-2222-2222-2222-222222222222', 'Matematik Fonksiyonlar Testi', 'Matematik');

-- Insert initial questions for student battle tests
INSERT INTO public.questions (quiz_id, type, content, options, correct_answer, xp_reward) VALUES
(
  '11111111-1111-1111-1111-111111111111', 
  'multiple_choice', 
  'Osmanlı Devleti''nin ikinci başkenti neresidir?', 
  '["Bursa", "Edirne", "İstanbul", "Söğüt"]', 
  '"Edirne"', 
  50
),
(
  '11111111-1111-1111-1111-111111111111', 
  'true_false', 
  'Ankara Savaşı (1402) sonucunda Osmanlı Devleti Fetret Devri''ne girmiştir.', 
  '[true, false]', 
  'true', 
  50
),
(
  '11111111-1111-1111-1111-111111111111', 
  'multiple_choice', 
  'Aşağıdakilerden hangisi İstanbul''un fethinin dünya tarihi açısından sonuçlarından biridir?', 
  '["Bizans İmparatorluğu''nun yıkılması", "Orta Çağ''ın kapanıp Yeni Çağ''ın başlaması", "Rönesans hareketlerinin başlamasına zemin hazırlaması", "Hepsi"]', 
  '"Hepsi"', 
  100
);
