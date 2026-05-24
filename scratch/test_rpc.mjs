import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://zpyjhtkjiyoecvxpsnlu.supabase.co";
const SUPABASE_SERVICE_ROLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpweWpodGtqaXlvZWN2eHBzbmx1Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODc2MjgzMCwiZXhwIjoyMDk0MzM4ODMwfQ.vftceShfhIIhwOVOJzrnZKP6IABbnAr7CNReALBRoz8";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function testRpc() {
  const sql = `
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name = 'profiles';
  `;
  const { data, error } = await supabase.rpc('exec_sql', { sql });
  console.log("exec_sql Result:", data);
  console.log("exec_sql Error:", error);
}

testRpc();
