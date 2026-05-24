import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/utils/supabase/client';
import { useProgressionStore } from '@/features/progression';

export function useLeaderboard(limit = 4) {
  const queryClient = useQueryClient();
  const supabase = createClient();

  const query = useQuery({
    queryKey: ['leaderboard', limit],
    queryFn: async () => {
      const { data: users, error } = await supabase
        .from('profiles')
        .select('id, full_name, xp')
        .order('xp', { ascending: false })
        .limit(limit);

      if (error) throw error;

      const { data: { user: currentUser } } = await supabase.auth.getUser();
      
      return users?.map((u, idx) => ({
        rank: idx + 1,
        id: u.id,
        name: u.full_name || 'İsimsiz',
        xp: u.xp || 0,
        isMe: currentUser ? u.id === currentUser.id : false
      })) || [];
    }
  });

  // Realtime Sync for Leaderboard
  useEffect(() => {
    const channel = supabase.channel(`leaderboard-changes-${Math.random().toString(36).substring(2, 9)}`)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'profiles',
      }, (payload) => {
        // When any profile's XP updates, invalidate the leaderboard to refresh it
        // This gives the "Realtime Dashboard" feel.
        queryClient.invalidateQueries({ queryKey: ['leaderboard', limit] });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, queryClient, limit]);

  return query;
}

export function useRegions() {
  const unlockedRegions = useProgressionStore(state => state.unlockedRegions);
  
  return useQuery({
    queryKey: ['regions', unlockedRegions],
    queryFn: async () => {
      const supabase = createClient();
      const { data: regionsData, error } = await supabase
        .from('regions')
        .select('*, region_nodes(*)');

      if (error) throw error;

      return regionsData?.sort((a, b) => a.sort_order - b.sort_order).map(r => ({
        id: r.id,
        name: r.name,
        status: unlockedRegions.includes(r.id) ? "active" : "locked",
        unlockXp: r.unlock_xp,
        nodes: (r.region_nodes || []).sort((a:any, b:any) => a.node_order - b.node_order).map((n:any) => ({
          id: n.id,
          title: n.title,
          type: n.type,
          status: "locked", // Can be extended with real user_progress logic
          stars: 0
        }))
      })) || [];
    }
  });
}
