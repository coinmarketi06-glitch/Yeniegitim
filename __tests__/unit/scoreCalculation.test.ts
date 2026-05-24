import { describe, it, expect } from 'vitest';
import { calculateScore, calculateDamage } from '@/utils/gameLogic';

describe('Game Logic - Score Calculation', () => {
  it('should return 0 score if answer is incorrect', () => {
    const score = calculateScore(50, false, 5);
    expect(score).toBe(0);
  });

  it('should add time bonus if answered quickly', () => {
    // 5 seconds out of 30 max time = 25 seconds remaining (25/30 * 20 = 16.66 -> 16 bonus)
    // 50 base + 16 = 66
    const score = calculateScore(50, true, 5, 30);
    expect(score).toBe(66);
  });

  it('should not add bonus if time taken exceeds max time', () => {
    const score = calculateScore(50, true, 35, 30);
    expect(score).toBe(50);
  });
});

describe('Game Logic - Damage Calculation', () => {
  it('should calculate standard damage', () => {
    const damage = calculateDamage(34, false);
    expect(damage).toBe(34);
  });

  it('should apply 1.5x multiplier for critical hits', () => {
    const damage = calculateDamage(34, true);
    expect(damage).toBe(51);
  });
});
