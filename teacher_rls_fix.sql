-- Öğretmenlerin sınıf ekleyebilmesi için RLS (Satır Bazlı Güvenlik) Kuralları

-- 1. classes tablosu için INSERT yetkisi
CREATE POLICY "Öğretmenler kendi sınıflarını ekleyebilir" 
ON public.classes 
FOR INSERT 
WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'teacher') 
  AND teacher_id = auth.uid()
);

-- 2. classes tablosu için UPDATE yetkisi (Sadece öğretmenin kendisi yapabilir)
CREATE POLICY "Öğretmenler kendi sınıflarını güncelleyebilir" 
ON public.classes 
FOR UPDATE 
USING (teacher_id = auth.uid());

-- 3. classes tablosu için DELETE yetkisi (Sadece öğretmenin kendisi yapabilir)
CREATE POLICY "Öğretmenler kendi sınıflarını silebilir" 
ON public.classes 
FOR DELETE 
USING (teacher_id = auth.uid());

-- 4. class_students tablosu için INSERT yetkisi (Sınıfa öğrenci ekleme)
CREATE POLICY "Öğretmenler kendi sınıflarına öğrenci ekleyebilir" 
ON public.class_students 
FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.classes 
    WHERE public.classes.id = class_id AND public.classes.teacher_id = auth.uid()
  )
);

-- 5. class_students tablosu için DELETE yetkisi (Sınıftan öğrenci çıkarma)
CREATE POLICY "Öğretmenler kendi sınıflarından öğrenci silebilir" 
ON public.class_students 
FOR DELETE 
USING (
  EXISTS (
    SELECT 1 FROM public.classes 
    WHERE public.classes.id = class_id AND public.classes.teacher_id = auth.uid()
  )
);
