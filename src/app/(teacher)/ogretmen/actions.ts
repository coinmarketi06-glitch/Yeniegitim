"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function seedDummyData() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) return { error: "Giriş yapılmadı" };

  // 1. Yeni bir Quiz oluştur (Öğretmenin kendi kimliğiyle)
  const { data: quiz, error: quizError } = await supabase
    .from("quizzes")
    .insert({
      title: "Öğretmen Deneme Sınavı",
      topic: "Yazılım ve Teknoloji",
      created_by: user.id
    })
    .select("id")
    .single();

  if (quizError || !quiz) return { error: quizError?.message || "Quiz oluşturulamadı" };

  // 2. Bu Quiz içerisine örnek sorular ekle
  const mockQuestions = [
    {
      quiz_id: quiz.id,
      type: "multiple_choice",
      content: "Aşağıdakilerden hangisi bir JavaScript kütüphanesidir?",
      options: ["React", "Laravel", "Django", "Spring"],
      correct_answer: "React",
      xp_reward: 50
    },
    {
      quiz_id: quiz.id,
      type: "true_false",
      content: "HTML, sunucu tarafında (backend) çalışan bir programlama dilidir.",
      options: ["Doğru", "Yanlış"],
      correct_answer: "Yanlış",
      xp_reward: 30
    },
    {
      quiz_id: quiz.id,
      type: "multiple_choice",
      content: "Next.js'in (App Router) sunduğu en önemli avantajlardan biri hangisidir?",
      options: ["React Code base'ini veritabanına dönüştürmek", "Sunucu Taraflı İşleme (SSR/RSC) ile performansı artırmak", "Mobil işletim sistemi yazmak", "Grafik tasarım yapmak"],
      correct_answer: "Sunucu Taraflı İşleme (SSR/RSC) ile performansı artırmak",
      xp_reward: 100
    }
  ];

  const { error: questionsError } = await supabase
    .from("questions")
    .insert(mockQuestions);

  if (questionsError) return { error: questionsError.message };

  revalidatePath("/ogretmen");
  return { success: true };
}
