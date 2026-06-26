"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

import { cookies } from "next/headers";

export async function login(formData: FormData) {
  const supabase = await createClient();

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPassword = String(password || '').trim();

  // Define mock users map for local development/offline testing
  const mockUsers: Record<string, { role: string; name: string; redirect: string; password?: string }> = {
    "admin@fetih.com": { role: "admin", name: "Sistem Yöneticisi", redirect: "/yonetim", password: "admin123password" },
    "ogretmen@fetih.com": { role: "teacher", name: "Ahmet Öğretmen", redirect: "/ogretmen", password: "ogretmen123" },
    "veli@fetih.com": { role: "parent", name: "Veli Baba", redirect: "/veli", password: "veli123" },
    "ogrenci@fetih.com": { role: "student", name: "Ömer Öğrenci", redirect: "/ogrenci", password: "ogrenci123" }
  };

  const isMockUser = mockUsers[cleanEmail] && mockUsers[cleanEmail].password === cleanPassword;

  if (isMockUser) {
    const mockData = mockUsers[cleanEmail];
    const mockUser = {
      id: `mock-${mockData.role}-id`,
      email: cleanEmail,
      app_metadata: { role: mockData.role, is_approved: true },
      user_metadata: { ad_soyad: mockData.name, role: mockData.role, rol: mockData.role }
    };
    
    const cookieStore = await cookies();
    cookieStore.set("mock_session", JSON.stringify(mockUser), { path: "/" });
    return { success: true, redirect: mockData.redirect };
  }

  try {
    const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password: cleanPassword });

    if (error) {
      return { error: error.message };
    }

    const { data: { user } } = await supabase.auth.getUser();
    const rawRole = user?.app_metadata?.role || user?.user_metadata?.role || user?.user_metadata?.rol || 'student';
    const role = String(rawRole).toLowerCase().trim();
    
    let redirectUrl = '/ogrenci';
    if (role === 'teacher' || role === 'ogretmen' || role === 'öğretmen') redirectUrl = '/ogretmen';
    else if (role === 'admin') redirectUrl = '/yonetim';
    else if (role === 'parent' || role === 'veli') redirectUrl = '/veli';

    // Clear any leftover mock session on successful real login
    const cookieStore = await cookies();
    cookieStore.delete("mock_session");

    return { success: true, redirect: redirectUrl };
  } catch (e: any) {
    return { error: "Oturum açma hatası veya sunucu bağlantısı kurulamadı. Lütfen mock bilgileri kullanın." };
  }
}

export async function signup(formData: FormData) {
  const supabase = await createClient();

  const rawRole = formData.get("role") as string;
  let role = String(rawRole || 'student').toLowerCase().trim();

  // Güvenlik Önlemi: Kayıt aşamasında admin rolü atanamaz, bilinmeyen roller 'student' olarak sıfırlanır
  if (role === 'admin' || !['student', 'teacher', 'parent', 'ogrenci', 'ogretmen', 'veli', 'öğretmen', 'öğrenci'].includes(role)) {
    role = 'student';
  }

  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
    options: {
      data: {
        ad_soyad: formData.get("ad_soyad") as string,
        role: role,
        rol: role // For backward compatibility with the trigger
      }
    }
  };

  const { data: authData, error } = await supabase.auth.signUp(data);

  if (error) {
    return { error: error.message };
  }

  // Eğer kullanıcı rolü öğrenci ise, formdan gelen abonelik planını profiline işleyelim
  if (role === "student" && authData?.user) {
    const planId = (formData.get("subscription_plan_id") as string) || "plan-1-sinif";
    const planName = (formData.get("subscription_plan_name") as string) || "1. Sınıf Paket Aboneliği";

    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        subscription_plan_id: planId,
        subscription_plan_name: planName
      })
      .eq("id", authData.user.id);

    if (profileError) {
      console.error("Error updating profile subscription plan:", profileError.message);
    }
  }

  let redirectUrl = '/ogrenci';
  if (role === 'teacher' || role === 'ogretmen' || role === 'öğretmen') redirectUrl = '/ogretmen';
  else if (role === 'admin') redirectUrl = '/yonetim';
  else if (role === 'parent' || role === 'veli') redirectUrl = '/veli';

  return { success: true, redirect: redirectUrl };
}

export async function logout() {
  const supabase = await createClient();
  try {
    await supabase.auth.signOut();
  } catch (e) {}
  
  const cookieStore = await cookies();
  cookieStore.delete("mock_session");
  redirect("/login");
}
