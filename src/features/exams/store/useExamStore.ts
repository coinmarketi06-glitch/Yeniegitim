import { create } from 'zustand';

interface ExamState {
  // Timer State
  timeLeft: number;
  isActive: boolean;
  totalDuration: number;
  
  // Exam Progress State
  currentQuestionIndex: number;
  answers: Record<number, string>;
  isSubmitted: boolean;

  // Actions
  startExam: (durationSeconds: number) => void;
  tick: () => void;
  pauseExam: () => void;
  resumeExam: () => void;
  submitAnswer: (questionIndex: number, answerId: string) => void;
  nextQuestion: () => void;
  prevQuestion: () => void;
  finishExam: () => void;
}

export const useExamStore = create<ExamState>((set, get) => ({
  timeLeft: 0,
  isActive: false,
  totalDuration: 0,
  currentQuestionIndex: 0,
  answers: {},
  isSubmitted: false,

  startExam: (durationSeconds: number) => 
    set({ 
      timeLeft: durationSeconds, 
      totalDuration: durationSeconds, 
      isActive: true,
      currentQuestionIndex: 0,
      answers: {},
      isSubmitted: false
    }),

  tick: () => set((state) => {
    if (!state.isActive || state.timeLeft <= 0) {
      if (state.timeLeft === 0 && !state.isSubmitted && state.isActive) {
        // Auto-submit when time reaches zero
        return { isActive: false, isSubmitted: true, timeLeft: 0 };
      }
      return state;
    }
    return { timeLeft: state.timeLeft - 1 };
  }),

  pauseExam: () => set({ isActive: false }),
  
  resumeExam: () => set((state) => ({ 
    isActive: !state.isSubmitted && state.timeLeft > 0 
  })),

  submitAnswer: (questionIndex: number, answerId: string) => 
    set((state) => ({
      answers: { ...state.answers, [questionIndex]: answerId }
    })),

  nextQuestion: () => set((state) => ({ 
    currentQuestionIndex: state.currentQuestionIndex + 1 
  })),

  prevQuestion: () => set((state) => ({ 
    currentQuestionIndex: Math.max(0, state.currentQuestionIndex - 1) 
  })),

  finishExam: () => set({ 
    isActive: false, 
    isSubmitted: true 
  }),
}));
