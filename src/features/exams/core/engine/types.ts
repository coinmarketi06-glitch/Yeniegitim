export interface EngineQuestion {
  id: string;
  type: string;
  content: string;
  options: string[];
  correctAnswer: string;
  xpReward: number;
}

export interface AnswerLogEntry {
  question_id: string;
  user_answer: string;
  is_correct: boolean;
  time_taken_seconds: number;
}

export interface EngineState {
  // Config
  questions: EngineQuestion[];
  quizId: string | null;
  
  // Progress
  currentQuestionIdx: number;
  isFinished: boolean;
  
  // Battle Mechanics
  playerHP: number;
  enemyHP: number;
  score: number;
  streak: number;
  
  // Interaction State
  selectedAnswer: string | null;
  isChecked: boolean;
  isCorrect: boolean;
  
  // Analytics / Telemetry
  answersLog: AnswerLogEntry[];
  questionStartTime: number; // Timestamp when current question was shown
}
