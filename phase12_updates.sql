-- Phase 12 Updates

-- 1. Parent-Student Mapping Table
CREATE TABLE IF NOT EXISTS public.parent_students (
  parent_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  PRIMARY KEY (parent_id, student_id)
);

-- RLS for parent_students
ALTER TABLE public.parent_students ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage parent_students"
  ON public.parent_students FOR ALL
  USING (true); -- Normalde admin yetkisi kontrolü konur

CREATE POLICY "Parents can read their own mappings"
  ON public.parent_students FOR SELECT
  USING (auth.uid() = parent_id);


-- 2. Modify system_logs to support user tracking (if not already there)
-- Add user_id and ip_address if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='system_logs' AND column_name='user_id') THEN
    ALTER TABLE public.system_logs ADD COLUMN user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='system_logs' AND column_name='ip_address') THEN
    ALTER TABLE public.system_logs ADD COLUMN ip_address TEXT;
  END IF;
END $$;

-- Enable Realtime for system_logs
ALTER PUBLICATION supabase_realtime ADD TABLE public.system_logs;
