export const BATTLE_CONSTANTS = {
  STARTING_HP: 100,
  DAMAGE_PER_ERROR: 34,
  DAMAGE_TO_ENEMY: 34,
  BASE_XP_PER_CORRECT: 50,
};

export interface ScoringConfig {
  baseDamage: number;
  isCorrect: boolean;
  streak: number;
  timeTakenMs: number;
}

export function calculateDamageAmount(config: ScoringConfig): number {
  if (!config.isCorrect) {
    return config.baseDamage;
  }

  let multiplier = 1.0;
  
  if (config.streak >= 5) {
    multiplier += 1.0; // +100%
  } else if (config.streak >= 3) {
    multiplier += 0.5; // +50%
  }

  if (config.timeTakenMs < 5000) {
    multiplier += 0.2; // +20% fast answer bonus
  }

  return Math.round(config.baseDamage * multiplier);
}

export function calculateScore(baseReward: number, timeTakenSeconds: number, isStreak: boolean = false): number {
  let multiplier = 1.0;
  
  if (timeTakenSeconds < 5) multiplier += 0.2;
  if (isStreak) multiplier += 0.3;
  
  return Math.round(baseReward * multiplier);
}

export function calculateDamage(currentHP: number, damage: number): number {
  return Math.max(0, currentHP - damage);
}
