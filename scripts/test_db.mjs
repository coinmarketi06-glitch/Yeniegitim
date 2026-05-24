import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://zpyjhtkjiyoecvxpsnlu.supabase.co";
const SUPABASE_SERVICE_ROLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpweWpodGtqaXlvZWN2eHBzbmx1Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODc2MjgzMCwiZXhwIjoyMDk0MzM4ODMwfQ.vftceShfhIIhwOVOJzrnZKP6IABbnAr7CNReALBRoz8";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function check() {
  const { data: events, error: err1 } = await supabase.from('events').select('*').limit(1);
  console.log("Events sample:", events);
  if (err1) console.error("Events error:", err1);

  const { data: materials, error: err2 } = await supabase.from('materials').select('*').limit(1);
  console.log("Materials sample:", materials);
  if (err2) console.error("Materials error:", err2);
}
check();
