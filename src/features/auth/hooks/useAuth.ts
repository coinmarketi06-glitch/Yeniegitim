import { useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';
import { useAuthStore } from '../store/useAuthStore';

export function useAuth() {
  const supabase = createClient();
  const { user, session, isInitialized, setUser, setSession, setInitialized } = useAuthStore();

  useEffect(() => {
    let mounted = true;

    async function getInitialSession() {
      const { data: { session } } = await supabase.auth.getSession();
      if (mounted) {
        setSession(session);
        setUser(session?.user ?? null);
        setInitialized(true);
      }
    }

    if (!isInitialized) {
      getInitialSession();
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (mounted) {
          setSession(session);
          setUser(session?.user ?? null);
          setInitialized(true);
        }
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase.auth, setSession, setUser, setInitialized, isInitialized]);

  return {
    user,
    session,
    isInitialized,
    role: user?.app_metadata?.role || 'student', // Fallback role
  };
}
