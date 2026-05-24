import { useQuery } from '@tanstack/react-query';
import { createClient } from '@/utils/supabase/client';

export function useQuestions(quizId?: string | null) {
  return useQuery({
    queryKey: ['questions', quizId],
    queryFn: async () => {
      const supabase = createClient();
      let activeQuizId = quizId;

      if (!activeQuizId) {
        const { data: firstQuiz } = await supabase
          .from('quizzes')
          .select('id')
          .limit(1)
          .single();
        if (firstQuiz) {
          activeQuizId = firstQuiz.id;
        }
      }

      let query = supabase
        .from('questions')
        .select('*')
        .in('type', ['multiple_choice', 'true_false']);

      if (activeQuizId) {
        query = query.eq('quiz_id', activeQuizId);
      } else {
        query = query.limit(5);
      }

      const { data, error } = await query;
      if (error) throw error;

      return {
        questions: data?.map(q => {
          let opts = q.options || [];
          if (q.type === 'true_false' && (!opts || opts.length === 0)) {
            opts = ["Doğru", "Yanlış"];
          }
          
          let correct = q.correct_answer;
          if (q.type === 'true_false') {
             correct = correct === true || correct === 'true' ? "Doğru" : "Yanlış";
          }
          
          return {
            id: q.id,
            type: q.type,
            content: q.content,
            options: Array.isArray(opts) ? opts.map(String) : [],
            correctAnswer: String(correct),
            xpReward: q.xp_reward || 50
          };
        }) || [],
        activeQuizId
      };
    },
  });
}
