import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SUPABASE_URL = "https://zpyjhtkjiyoecvxpsnlu.supabase.co";
const SUPABASE_SERVICE_ROLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpweWpodGtqaXlvZWN2eHBzbmx1Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODc2MjgzMCwiZXhwIjoyMDk0MzM4ODMwfQ.vftceShfhIIhwOVOJzrnZKP6IABbnAr7CNReALBRoz8";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function runMigration() {
  try {
    const sqlPath = path.join(__dirname, '../courses_system.sql');
    console.log("Reading migration SQL from:", sqlPath);
    const sql = fs.readFileSync(sqlPath, 'utf8');

    console.log("Running courses migration via exec_sql RPC...");
    const { data, error } = await supabase.rpc('exec_sql', { sql });

    if (error) {
      console.error("Migration failed:", error);
      process.exit(1);
    } else {
      console.log("Courses migration executed successfully! Result:", data);
    }
  } catch (err) {
    console.error("Error executing script:", err);
    process.exit(1);
  }
}

runMigration();
