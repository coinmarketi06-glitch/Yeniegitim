export function calculateScore(baseScore: number, isCorrect: boolean, timeTakenSeconds: number, maxTime: number = 30): number {
  if (!isCorrect) return 0;
  
  // Base XP is 50. Faster answers get up to 20 bonus XP.
  let bonus = 0;
  if (timeTakenSeconds < maxTime) {
    const timeRatio = (maxTime - timeTakenSeconds) / maxTime;
    bonus = Math.floor(20 * timeRatio);
  }
  
  return baseScore + bonus;
}

export function calculateDamage(baseDamage: number, isCritical: boolean = false): number {
  return isCritical ? Math.floor(baseDamage * 1.5) : baseDamage;
}
