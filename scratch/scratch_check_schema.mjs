import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://zpyjhtkjiyoecvxpsnlu.supabase.co";
const SUPABASE_SERVICE_ROLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpweWpodGtqaXlvZWN2eHBzbmx1Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODc2MjgzMCwiZXhwIjoyMDk0MzM4ODMwfQ.vftceShfhIIhwOVOJzrnZKP6IABbnAr7CNReALBRoz8";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function check() {
  console.log("Checking exams table schema...");
  const { data: exams, error: err1 } = await supabase.from('exams').select('*').limit(1);
  if (err1) {
    console.error("Exams table error:", err1);
  } else if (exams && exams.length > 0) {
    console.log("Exams first row keys:", Object.keys(exams[0]));
    console.log("Exams first row:", exams[0]);
  } else {
    console.log("Exams table is empty, let's check columns using another query or check if table has rows.");
  }

  console.log("Checking quizzes table schema...");
  const { data: quizzes, error: err2 } = await supabase.from('quizzes').select('*').limit(1);
  if (err2) {
    console.error("Quizzes table error:", err2);
  } else if (quizzes && quizzes.length > 0) {
    console.log("Quizzes first row keys:", Object.keys(quizzes[0]));
    console.log("Quizzes first row:", quizzes[0]);
  } else {
    console.log("Quizzes table is empty.");
  }
}
check();
