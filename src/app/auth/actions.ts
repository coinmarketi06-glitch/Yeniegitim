"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export async function login(formData: FormData) {
  const supabase = await createClient();

  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const { error } = await supabase.auth.signInWithPassword(data);

  if (error) {
    return { error: error.message };
  }

  const { data: { user } } = await supabase.auth.getUser();
  const rawRole = user?.app_metadata?.role || 'student';
  const role = String(rawRole).toLowerCase().trim();
  
  let redirectUrl = '/ogrenci';
  if (role === 'teacher' || role === 'ogretmen' || role === 'öğretmen') redirectUrl = '/ogretmen';
  else if (role === 'admin') redirectUrl = '/yonetim';
  else if (role === 'parent' || role === 'veli') redirectUrl = '/veli';

  return { success: true, redirect: redirectUrl };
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
  await supabase.auth.signOut();
  redirect("/login");
}
