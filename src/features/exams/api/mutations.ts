import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/utils/supabase/client';

export function useSubmitAttempt() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({
      currentQuizId,
      score,
      isVictory,
      answersLog
    }: {
      currentQuizId: string;
      score: number;
      isVictory: boolean;
      answersLog: any[];
    }) => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      // 1. Insert into quiz_attempts
      const { data: attemptData, error: attemptError } = await supabase
        .from("quiz_attempts")
        .insert({
          user_id: user.id,
          quiz_id: currentQuizId,
          score: score,
          xp_earned: isVictory ? score : 0,
          completed: isVictory
        })
        .select("id")
        .single();

      if (attemptError) throw attemptError;
      const attemptId = attemptData?.id;
      if (!attemptId) throw new Error("Attempt ID is missing");

      // 2. Insert into answers
      if (answersLog.length > 0) {
        const formattedAnswers = answersLog.map(ans => ({
          attempt_id: attemptId,
          question_id: ans.question_id,
          user_answer: ans.user_answer,
          is_correct: ans.is_correct,
          time_taken_seconds: ans.time_taken_seconds
        }));

        const { error: answersError } = await supabase
          .from("answers")
          .insert(formattedAnswers);

        if (answersError) throw answersError;
      }

      // If this is a real platform, we might update the profile XP in DB here too.
      // But we will let optimistic updates cover the UI for now.

      return { attemptId, isVictory, score };
    },
    onMutate: async ({ score, isVictory }) => {
      // Optimistic Update
      await queryClient.cancelQueries({ queryKey: ['analyticsData'] });
      await queryClient.cancelQueries({ queryKey: ['leaderboard'] });
      
      const previousAnalytics = queryClient.getQueryData(['analyticsData']);
      const previousLeaderboard = queryClient.getQueryData(['leaderboard']);

      if (isVictory && score > 0) {
        // Optimistically update Leaderboard if user is in it
        queryClient.setQueryData(['leaderboard'], (old: any) => {
          if (!old) return old;
          return old.map((user: any) => 
            user.isMe ? { ...user, xp: user.xp + score } : user
          ).sort((a: any, b: any) => b.xp - a.xp).map((u: any, idx: number) => ({ ...u, rank: idx + 1 }));
        });
        
        // Optimistically update Analytics
        queryClient.setQueryData(['analyticsData'], (old: any) => {
          if (!old) return old;
          return {
            ...old,
            totalSolved: old.totalSolved + 5, // Approximation for optimistic UI
          };
        });
      }

      return { previousAnalytics, previousLeaderboard };
    },
    onError: (err, newTodo, context) => {
      if (context?.previousAnalytics) {
        queryClient.setQueryData(['analyticsData'], context.previousAnalytics);
      }
      if (context?.previousLeaderboard) {
        queryClient.setQueryData(['leaderboard'], context.previousLeaderboard);
      }
    },
    onSettled: () => {
      // Invalidate to fetch real data
      queryClient.invalidateQueries({ queryKey: ['analyticsData'] });
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
      queryClient.invalidateQueries({ queryKey: ['regions'] });
    }
  });
}
