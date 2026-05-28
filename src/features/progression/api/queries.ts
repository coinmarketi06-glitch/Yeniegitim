import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/utils/supabase/client';
import { useProgressionStore } from '../store/useProgressionStore';
import { useEffect } from 'react';

const supabase = createClient();

// Queries
export function useProgressionData(enabled: boolean = true) {
  const setInitialData = useProgressionStore((state) => state.setInitialData);
  const setLoading = useProgressionStore((state) => state.setLoading);

  const query = useQuery({
    queryKey: ['progression'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return null; // Fallback to default state
      }

      const { data: profile, error } = await supabase
        .from('profiles')
        .select('full_name, xp, level, league_points, streak, subscription_plan_id, subscription_plan_name, grade, subscription_approved_at, subscription_expires_at')
        .eq('id', user.id)
        .single();

      if (error) throw error;
      return profile;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes cache
    enabled: enabled,
  });

  // Sync with Zustand store
  useEffect(() => {
    if (!enabled) return;
    if (query.data) {
      setInitialData({
        fullName: query.data.full_name,
        xp: query.data.xp,
        level: query.data.level,
        leaguePoints: query.data.league_points,
        streak: query.data.streak,
        subscriptionPlanId: query.data.subscription_plan_id || "plan-1-sinif",
        subscriptionPlanName: query.data.subscription_plan_name || "1. Sınıf Paket Aboneliği",
        grade: query.data.grade || "İlkokul 1. Sınıf",
        subscriptionApprovedAt: query.data.subscription_approved_at || null,
        subscriptionExpiresAt: query.data.subscription_expires_at || null,
      });
    }
    if (!query.isLoading) {
      setLoading(false);
    }
  }, [query.data, query.isLoading, setInitialData, setLoading, enabled]);

  return query;
}

// Mutations
export function useSyncProgression() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updates: Partial<{ xp: number; league_points: number; level: number; streak: number; full_name: string; grade: string }>) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not logged in");

      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      // Invalidate the cache to ensure everything is in sync after mutation
      queryClient.invalidateQueries({ queryKey: ['progression'] });
    }
  });
}
