import { useQuery } from '@tanstack/react-query';
import { createClient } from '@/utils/supabase/client';

const BASELINE_SUBJECTS = [
  { name: "Tarih", score: 85, color: "bg-emerald-500", icon: "📜", id: "tarih" },
  { name: "Coğrafya", score: 72, color: "bg-cyan-500", icon: "🌍", id: "cografya" },
  { name: "Matematik", score: 45, color: "bg-orange-500", icon: "📐", id: "matematik" },
  { name: "Edebiyat", score: 90, color: "bg-indigo-500", icon: "📚", id: "edebiyat" },
  { name: "Fizik", score: 30, color: "bg-red-500", icon: "⚡", id: "fizik" },
];

function getSubjectMeta(catName: string) {
  const nameLower = catName.toLowerCase();
  if (nameLower.includes("tarih")) return { color: "bg-emerald-500", icon: "📜", defaultScore: 85 };
  if (nameLower.includes("coğrafya") || nameLower.includes("cografya")) return { color: "bg-cyan-500", icon: "🌍", defaultScore: 72 };
  if (nameLower.includes("matematik")) return { color: "bg-orange-500", icon: "📐", defaultScore: 45 };
  if (nameLower.includes("edebiyat")) return { color: "bg-indigo-500", icon: "📚", defaultScore: 90 };
  if (nameLower.includes("fizik")) return { color: "bg-red-500", icon: "⚡", defaultScore: 30 };
  return { color: "bg-slate-500", icon: "🧠", defaultScore: 50 };
}

function getAiCoachSuggestion(subjectName: string, score: number) {
  const nameLower = subjectName.toLowerCase();
  if (nameLower.includes("tarih")) return { title: "Zaman Çarkında Sapma!", message: `Tarih hakimiyetiniz %${score}. Telafi Quizi çözün!` };
  if (nameLower.includes("matematik")) return { title: "Formül Kaybı!", message: `Matematik başarı oranınız %${score}. Telafi başlatın!` };
  return { title: `AI Önerisi: ${subjectName}`, message: `${subjectName} alanında başarınız %${score}. Telafi Quizi hazırladık.` };
}

export function useAnalyticsData() {
  const supabase = createClient();

  return useQuery({
    queryKey: ['analyticsData'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No user");

      const { data: quizAttempts } = await supabase.from('quiz_attempts').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
      const { data: profile } = await supabase.from('profiles').select('xp, level, streak').eq('id', user.id).single();

      let xpVal = profile?.xp || 10840;
      let computedRank = xpVal >= 15000 ? "İlk %5" : xpVal >= 10000 ? "İlk %10" : xpVal >= 5000 ? "İlk %15" : xpVal >= 2000 ? "İlk %20" : "İlk %30";

      let payload = {
        overallSuccess: 74,
        totalSolved: 1240,
        totalStudyTime: "12s 45dk",
        rankPercentile: computedRank,
        subjects: BASELINE_SUBJECTS,
        recentExams: [] as any[],
        aiCoach: getAiCoachSuggestion(BASELINE_SUBJECTS[0].name, BASELINE_SUBJECTS[0].score) as any
      };

      if (!quizAttempts || quizAttempts.length === 0) {
        return payload;
      }

      const totalSeconds = quizAttempts.reduce((sum, att) => sum + (att.time_spent_seconds || 0), 0);
      const hours = Math.floor(totalSeconds / 3600);
      const mins = Math.floor((totalSeconds % 3600) / 60);
      payload.totalStudyTime = hours > 0 ? `${hours}s ${mins}dk` : `${Math.max(1, mins)}dk`;

      const attemptIds = quizAttempts.map(a => a.id);
      const { data: answers } = await supabase.from('answers').select('is_correct, question_id, time_taken_seconds').in('attempt_id', attemptIds);

      if (answers && answers.length > 0) {
        payload.totalSolved = answers.length;
        const correctCount = answers.filter(a => a.is_correct).length;
        payload.overallSuccess = Math.round((correctCount / payload.totalSolved) * 100);

        if (totalSeconds === 0) {
          const sumTaken = answers.reduce((sum, ans) => sum + (ans.time_taken_seconds || 0), 0);
          const hTaken = Math.floor(sumTaken / 3600);
          const mTaken = Math.floor((sumTaken % 3600) / 60);
          payload.totalStudyTime = hTaken > 0 ? `${hTaken}s ${mTaken}dk` : `${Math.max(1, mTaken)}dk`;
        }
      }

      // Quick recent exams
      const avgScore = quizAttempts.reduce((sum, att) => sum + (att.score || 0), 0) / quizAttempts.length;
      payload.recentExams = quizAttempts.slice(0, 3).map((att: any) => ({
        id: att.id,
        name: "Genel Deneme",
        date: new Date(att.created_at).toLocaleDateString('tr-TR'),
        score: `%${att.score || 0} Başarı`,
        trend: (att.score || 0) >= avgScore ? "up" : "down"
      }));

      return payload;
    }
  });
}
