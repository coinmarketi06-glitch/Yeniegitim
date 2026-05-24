import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://zpyjhtkjiyoecvxpsnlu.supabase.co";
const SUPABASE_SERVICE_ROLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpweWpodGtqaXlvZWN2eHBzbmx1Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODc2MjgzMCwiZXhwIjoyMDk0MzM4ODMwfQ.vftceShfhIIhwOVOJzrnZKP6IABbnAr7CNReALBRoz8";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const accounts = [
  { email: 'ogrenci@fetih.com', password: 'password123', role: 'student', name: 'Test Öğrenci' },
  { email: 'ogretmen@fetih.com', password: 'password123', role: 'teacher', name: 'Test Öğretmen' },
  { email: 'veli@fetih.com', password: 'password123', role: 'parent', name: 'Test Veli' },
  { email: 'admin@fetih.com', password: 'password123', role: 'admin', name: 'Test Yönetici' }
];

async function createAccounts() {
  for (const acc of accounts) {
    console.log(`Creating ${acc.email}...`);
    // 1. Create User in auth.users and auto-confirm email
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: acc.email,
      password: acc.password,
      email_confirm: true,
      user_metadata: {
        ad_soyad: acc.name,
        role: acc.role,
        rol: acc.role
      }
    });

    if (authError) {
      console.log(`Error creating ${acc.email}: ${authError.message}`);
      continue;
    }

    const userId = authData.user.id;
    console.log(`User created. ID: ${userId}`);

    // Wait a sec for triggers to potentially fire
    await new Promise(r => setTimeout(r, 1000));

    // 2. Ensure role is set in profiles table (assuming profiles exists)
    const { error: profileError } = await supabase
      .from('profiles')
      .upsert({ id: userId, role: acc.role, xp: 0, level: 1, streak: 0, league_points: 0 });

    if (profileError) {
        console.log(`Error upserting profile: ${profileError.message}`);
        // If 'profiles' doesn't exist, maybe it's 'public.users'
        const { error: userError } = await supabase
          .from('users')
          .update({ rol: acc.role })
          .eq('id', userId);
        
        if (userError) console.log(`Error updating users table: ${userError.message}`);
    } else {
        console.log(`Profile updated for ${acc.email} to ${acc.role}`);
    }
  }
  console.log("Done.");
}

createAccounts();
