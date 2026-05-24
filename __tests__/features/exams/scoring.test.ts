import { describe, it, expect } from 'vitest';
import { calculateDamageAmount, ScoringConfig } from '@/features/exams/core/engine/scoring';

describe('Scoring Logic - calculateDamageAmount', () => {
  it('should deal baseline damage for correct answer', () => {
    const config: ScoringConfig = { baseDamage: 25, isCorrect: true, streak: 0, timeTakenMs: 10000 };
    const damage = calculateDamageAmount(config);
    expect(damage).toBe(25);
  });

  it('should deal baseline damage for incorrect answer', () => {
    const config: ScoringConfig = { baseDamage: 25, isCorrect: false, streak: 0, timeTakenMs: 10000 };
    const damage = calculateDamageAmount(config);
    expect(damage).toBe(25);
  });

  it('should apply combo multiplier for streaks >= 3', () => {
    const config: ScoringConfig = { baseDamage: 20, isCorrect: true, streak: 3, timeTakenMs: 10000 };
    const damage = calculateDamageAmount(config);
    expect(damage).toBe(30); // 20 * 1.5
  });

  it('should apply maximum combo multiplier for streaks >= 5', () => {
    const config: ScoringConfig = { baseDamage: 20, isCorrect: true, streak: 6, timeTakenMs: 10000 };
    const damage = calculateDamageAmount(config);
    expect(damage).toBe(40); // 20 * 2.0
  });

  it('should apply time multiplier for fast answers', () => {
    const config: ScoringConfig = { baseDamage: 100, isCorrect: true, streak: 0, timeTakenMs: 4000 };
    const damage = calculateDamageAmount(config);
    expect(damage).toBe(120); // 100 * 1.2
  });

  it('should combine streak and time multipliers correctly', () => {
    const config: ScoringConfig = { baseDamage: 100, isCorrect: true, streak: 3, timeTakenMs: 4000 };
    const damage = calculateDamageAmount(config);
    expect(damage).toBe(170); // 100 * 1.7
  });

  it('should not apply positive multipliers on incorrect answers', () => {
    const config: ScoringConfig = { baseDamage: 30, isCorrect: false, streak: 5, timeTakenMs: 2000 };
    const damage = calculateDamageAmount(config);
    expect(damage).toBe(30); 
  });
});
