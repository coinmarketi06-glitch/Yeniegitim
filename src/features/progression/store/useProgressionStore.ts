import { create } from 'zustand';

export interface Quest {
  id: number;
  title: string;
  progress: number;
  total: number;
  rewardXP: number;
  completed: boolean;
}

export interface ProgressionState {
  fullName: string;
  xp: number;
  level: number;
  leaguePoints: number;
  streak: number;
  quests: Quest[];
  unlockedRegions: string[];
  subscriptionPlanId: string;
  subscriptionPlanName: string;
  grade: string;
  subscriptionApprovedAt: string | null;
  subscriptionExpiresAt: string | null;
  isLoading: boolean;
}

export interface ProgressionActions {
  setInitialData: (data: Partial<ProgressionState>) => void;
  addXP: (amount: number) => void;
  addLeaguePoints: (amount: number) => void;
  winBattle: (stars: number, baseXP: number, newStreak?: number) => void;
  setLoading: (loading: boolean) => void;
}

const defaultState: ProgressionState = {
  fullName: "Öğrenci Oyuncu",
  xp: 0,
  level: 1,
  leaguePoints: 0,
  streak: 0,
  quests: [
    { id: 1, title: "1 Savaş Kazan", progress: 0, total: 1, rewardXP: 200, completed: false },
    { id: 2, title: "5 Soru Doğru Bil", progress: 0, total: 5, rewardXP: 50, completed: false },
    { id: 3, title: "Tarih Modülünü Oku", progress: 0, total: 1, rewardXP: 100, completed: false },
  ],
  unlockedRegions: ["r1", "r2"],
  subscriptionPlanId: "plan-1-sinif",
  subscriptionPlanName: "1. Sınıf Paket Aboneliği",
  grade: "İlkokul 1. Sınıf",
  subscriptionApprovedAt: null,
  subscriptionExpiresAt: null,
  isLoading: true,
};

export const useProgressionStore = create<ProgressionState & ProgressionActions>((set) => ({
  ...defaultState,

  setInitialData: (data) => set((state) => {
    const newXp = data.xp !== undefined ? data.xp : state.xp;
    const newLevel = Math.floor(newXp / 1000) + 1;
    let newUnlocked = [...state.unlockedRegions];
    if (newXp >= 15000 && !newUnlocked.includes("r3")) {
      newUnlocked.push("r3");
    }
    return { ...state, ...data, level: newLevel, unlockedRegions: newUnlocked, isLoading: false };
  }),

  setLoading: (loading) => set({ isLoading: loading }),

  addXP: (amount) => set((state) => {
    const newXp = state.xp + amount;
    const newLevel = Math.floor(newXp / 1000) + 1;
    let newUnlocked = [...state.unlockedRegions];
    if (newXp >= 15000 && !newUnlocked.includes("r3")) {
      newUnlocked.push("r3");
    }
    return { xp: newXp, level: newLevel, unlockedRegions: newUnlocked };
  }),

  addLeaguePoints: (amount) => set((state) => ({ leaguePoints: state.leaguePoints + amount })),

  winBattle: (stars, baseXP, newStreak) => set((state) => {
    const totalXP = baseXP * stars;
    const newXp = state.xp + totalXP;
    const newLp = state.leaguePoints + (stars * 10);
    const appliedStreak = newStreak !== undefined ? newStreak : state.streak;
    
    const newLevel = Math.floor(newXp / 1000) + 1;
    let newUnlocked = [...state.unlockedRegions];
    if (newXp >= 15000 && !newUnlocked.includes("r3")) {
      newUnlocked.push("r3");
    }

    const newQuests = state.quests.map((q) => {
      if (q.id === 1 && !q.completed) {
        const newProgress = Math.min(q.progress + 1, q.total);
        return { ...q, progress: newProgress, completed: newProgress === q.total };
      }
      return q;
    });

    return { 
      xp: newXp, 
      leaguePoints: newLp, 
      streak: appliedStreak,
      level: newLevel,
      unlockedRegions: newUnlocked,
      quests: newQuests
    };
  }),
}));
