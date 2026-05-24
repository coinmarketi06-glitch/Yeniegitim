import { useState, useCallback, useEffect } from 'react';
import { EngineQuestion, EngineState } from './types';
import { BATTLE_CONSTANTS, calculateDamage, calculateDamageAmount, calculateScore } from './scoring';
import { useSubmitAttempt } from '../../api/mutations';
import { useProgressionStore } from '@/features/progression';

export function useBattleEngine(quizId: string | null, questions: EngineQuestion[]) {
  const [state, setState] = useState<EngineState>({
    questions,
    quizId,
    currentQuestionIdx: 0,
    isFinished: false,
    playerHP: BATTLE_CONSTANTS.STARTING_HP,
    enemyHP: BATTLE_CONSTANTS.STARTING_HP,
    score: 0,
    streak: 0,
    selectedAnswer: null,
    isChecked: false,
    isCorrect: false,
    answersLog: [],
    questionStartTime: Date.now(),
  });

  const submitAttempt = useSubmitAttempt();
  const winBattle = useProgressionStore((s) => s.winBattle);

  // Sync questions if they load late (e.g. from react-query)
  useEffect(() => {
    if (questions.length > 0 && state.questions.length === 0) {
      setState(prev => ({ ...prev, questions, questionStartTime: Date.now() }));
    }
  }, [questions]);

  // Hook to save quiz attempt and update progression when game ends
  useEffect(() => {
    if (state.isFinished && state.quizId) {
      const isVictory = state.playerHP > 0;
      
      submitAttempt.mutate({
        currentQuizId: state.quizId,
        score: state.score,
        isVictory,
        answersLog: state.answersLog
      }, {
        onSuccess: () => {
          if (isVictory) {
            winBattle(1, state.score, undefined); 
          }
        },
        onError: (err) => {
          console.error("Failed to save attempt via mutation", err);
        }
      });
    }
  }, [state.isFinished, state.quizId, state.playerHP, state.score, state.answersLog, submitAttempt, winBattle]);


  const selectAnswer = useCallback((answer: string) => {
    setState(prev => {
      if (prev.isChecked) return prev;
      return { ...prev, selectedAnswer: answer };
    });
  }, []);

  const checkAnswer = useCallback(() => {
    setState(prev => {
      if (!prev.selectedAnswer || prev.isChecked) return prev;

      const currentQ = prev.questions[prev.currentQuestionIdx];
      const isCorrect = prev.selectedAnswer === currentQ.correctAnswer;
      const timeTakenMs = Date.now() - prev.questionStartTime;
      const timeTaken = Math.floor(timeTakenMs / 1000);

      let newPlayerHP = prev.playerHP;
      let newEnemyHP = prev.enemyHP;
      let newScore = prev.score;
      let newStreak = prev.streak;

      if (isCorrect) {
        newStreak += 1;
        const damageAmount = calculateDamageAmount({
          baseDamage: BATTLE_CONSTANTS.DAMAGE_TO_ENEMY,
          isCorrect: true,
          streak: newStreak,
          timeTakenMs
        });
        newEnemyHP = calculateDamage(prev.enemyHP, damageAmount);
        
        const earnedXp = calculateScore(currentQ.xpReward || BATTLE_CONSTANTS.BASE_XP_PER_CORRECT, timeTaken, newStreak >= 3);
        newScore += earnedXp;
      } else {
        newStreak = 0;
        const damageAmount = calculateDamageAmount({
          baseDamage: BATTLE_CONSTANTS.DAMAGE_PER_ERROR,
          isCorrect: false,
          streak: newStreak,
          timeTakenMs
        });
        newPlayerHP = calculateDamage(prev.playerHP, damageAmount);
      }

      const newLog = {
        question_id: currentQ.id,
        user_answer: prev.selectedAnswer,
        is_correct: isCorrect,
        time_taken_seconds: timeTaken
      };

      // Check if battle ends immediately due to HP loss
      const shouldFinishNow = newPlayerHP <= 0 || newEnemyHP <= 0;

      if (shouldFinishNow) {
        // We set a small timeout in the UI usually, but state-wise we can mark it finished or let UI handle it.
        // Better to let UI handle the delay so we just update HP here.
      }

      return {
        ...prev,
        isChecked: true,
        isCorrect,
        playerHP: newPlayerHP,
        enemyHP: newEnemyHP,
        score: newScore,
        streak: newStreak,
        answersLog: [...prev.answersLog, newLog],
      };
    });
  }, []);

  const triggerFinish = useCallback(() => {
    setState(prev => ({ ...prev, isFinished: true }));
  }, []);

  const nextQuestion = useCallback(() => {
    setState(prev => {
      if (prev.currentQuestionIdx + 1 < prev.questions.length) {
        return {
          ...prev,
          currentQuestionIdx: prev.currentQuestionIdx + 1,
          selectedAnswer: null,
          isChecked: false,
          isCorrect: false,
          questionStartTime: Date.now(), // Reset timer for new question
        };
      } else {
        return {
          ...prev,
          isFinished: true
        };
      }
    });
  }, []);

  return {
    state,
    currentQuestion: state.questions[state.currentQuestionIdx],
    isVictory: state.playerHP > 0,
    actions: {
      selectAnswer,
      checkAnswer,
      nextQuestion,
      triggerFinish
    }
  };
}
