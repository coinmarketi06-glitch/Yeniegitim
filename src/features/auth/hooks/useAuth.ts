import { useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';
import { useAuthStore } from '../store/useAuthStore';

export function useAuth() {
  const supabase = createClient();
  const { user, session, isInitialized, setUser, setSession, setInitialized } = useAuthStore();

  useEffect(() => {
    let mounted = true;

    function getCookie(name: string) {
      if (typeof document === 'undefined') return undefined;
      const value = `; ${document.cookie}`;
      const parts = value.split(`; ${name}=`);
      if (parts.length === 2) return parts.pop()?.split(';').shift();
      return undefined;
    }

    async function getInitialSession() {
      let activeUser: any = null;
      let activeSession: any = null;
      try {
        const { data: { session } } = await supabase.auth.getSession();
        activeUser = session?.user ?? null;
        activeSession = session;
      } catch (e) {
        console.warn("useAuth: getSession failed, trying local fallback.");
      }

      if (!activeUser && typeof document !== 'undefined') {
        const mockSessionVal = getCookie("mock_session");
        if (mockSessionVal) {
          try {
            const parsedUser = JSON.parse(decodeURIComponent(mockSessionVal));
            activeUser = parsedUser;
            activeSession = { user: parsedUser } as any;
          } catch (e) {}
        }
      }

      if (mounted) {
        setSession(activeSession);
        setUser(activeUser);
        setInitialized(true);
      }
    }

    if (!isInitialized) {
      getInitialSession();
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        let activeUser = session?.user ?? null;
        let activeSession = session;

        if (!activeUser && typeof document !== 'undefined') {
          const mockSessionVal = getCookie("mock_session");
          if (mockSessionVal) {
            try {
              const parsedUser = JSON.parse(decodeURIComponent(mockSessionVal));
              activeUser = parsedUser;
              activeSession = { user: parsedUser } as any;
            } catch (e) {}
          }
        }

        if (mounted) {
          setSession(activeSession);
          setUser(activeUser);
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
    role: user?.app_metadata?.role || user?.user_metadata?.role || user?.user_metadata?.rol || 'student', // Fallback role
  };
}
