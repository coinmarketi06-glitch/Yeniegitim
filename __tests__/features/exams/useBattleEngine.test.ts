import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useBattleEngine } from '@/features/exams/core/engine/useBattleEngine';
import { EngineQuestion } from '@/features/exams/core/engine/types';
import { BATTLE_CONSTANTS } from '@/features/exams/core/engine/scoring';

const mockQuestions: EngineQuestion[] = [
  { id: '1', type: 'quiz', content: 'Q1', options: ['A', 'B'], correctAnswer: 'A', xpReward: 50 },
  { id: '2', type: 'quiz', content: 'Q2', options: ['A', 'B'], correctAnswer: 'B', xpReward: 50 },
  { id: '3', type: 'quiz', content: 'Q3', options: ['A', 'B'], correctAnswer: 'A', xpReward: 50 },
];

// Mock the progression store and API mutation
vi.mock('@/features/exams/api/mutations', () => ({
  useSubmitAttempt: () => ({ mutate: vi.fn() })
}));

vi.mock('@/features/progression', () => ({
  useProgressionStore: () => vi.fn()
}));

describe('useBattleEngine hook', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should initialize with correct default state', () => {
    const { result } = renderHook(() => useBattleEngine('q1', mockQuestions));
    
    expect(result.current.state.playerHP).toBe(BATTLE_CONSTANTS.STARTING_HP);
    expect(result.current.state.enemyHP).toBe(BATTLE_CONSTANTS.STARTING_HP);
    expect(result.current.state.score).toBe(0);
    expect(result.current.state.streak).toBe(0);
    expect(result.current.state.isFinished).toBe(false);
    expect(result.current.currentQuestion.id).toBe('1');
  });

  it('should process a correct answer', () => {
    const { result } = renderHook(() => useBattleEngine('q1', mockQuestions));

    act(() => {
      // Simulate taking 2 seconds
      vi.advanceTimersByTime(2000); 
      result.current.actions.selectAnswer('A'); // Correct answer
      result.current.actions.checkAnswer();
    });

    // Enemy HP should decrease
    // base damage is 34. Time taken < 5s gives +20% -> 34 * 1.2 = ~41
    expect(result.current.state.enemyHP).toBeLessThan(BATTLE_CONSTANTS.STARTING_HP);
    expect(result.current.state.playerHP).toBe(BATTLE_CONSTANTS.STARTING_HP); // Player shouldn't lose HP
    expect(result.current.state.streak).toBe(1);
    expect(result.current.state.isCorrect).toBe(true);
    expect(result.current.state.score).toBeGreaterThan(0);
  });

  it('should process an incorrect answer', () => {
    const { result } = renderHook(() => useBattleEngine('q1', mockQuestions));

    act(() => {
      vi.advanceTimersByTime(2000);
      result.current.actions.selectAnswer('B'); // Incorrect answer for Q1
      result.current.actions.checkAnswer();
    });

    // Player HP should decrease
    // Fast incorrect answer might have multiplier, wait incorrect doesn't have multiplier.
    // Damage = 34
    expect(result.current.state.playerHP).toBe(BATTLE_CONSTANTS.STARTING_HP - 34);
    expect(result.current.state.enemyHP).toBe(BATTLE_CONSTANTS.STARTING_HP); 
    expect(result.current.state.streak).toBe(0);
    expect(result.current.state.isCorrect).toBe(false);
  });

  it('should move to next question correctly', () => {
    const { result } = renderHook(() => useBattleEngine('q1', mockQuestions));

    act(() => {
      result.current.actions.selectAnswer('A');
      result.current.actions.checkAnswer();
      result.current.actions.nextQuestion();
    });

    expect(result.current.state.currentQuestionIdx).toBe(1);
    expect(result.current.currentQuestion.id).toBe('2');
    expect(result.current.state.selectedAnswer).toBeNull();
    expect(result.current.state.isChecked).toBe(false);
  });

  it('should finish battle when no more questions exist', () => {
    const { result } = renderHook(() => useBattleEngine('q1', [mockQuestions[0]]));

    act(() => {
      result.current.actions.selectAnswer('A');
      result.current.actions.checkAnswer();
      result.current.actions.nextQuestion(); // Only 1 question, so next finishes it
    });

    expect(result.current.state.isFinished).toBe(true);
  });
});
