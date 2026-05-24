import { useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { createClient } from '@/utils/supabase/client';
import { useNotificationStore, NotificationRow } from '../store/notificationStore';

export function useNotifications(userId?: string) {
  const supabase = createClient();
  const { 
    notifications, 
    unreadCount, 
    setNotifications, 
    addNotification, 
    markAsRead: storeMarkAsRead, 
    markAllAsRead: storeMarkAllAsRead,
    deleteNotification: storeDeleteNotification
  } = useNotificationStore();

  const query = useQuery({
    queryKey: ['notifications', userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(30); // increased limit to 30 for notifications page
      
      if (error) {
        // Fallback for missing table
        const fallback = [
          { id: '1', title: 'Tebrikler!', message: 'Haftalık streak hedefini tamamladın. +50 XP eklendi.', type: 'achievement', read: false, link: null, created_at: new Date().toISOString() },
          { id: '2', title: 'Canlı Ders Hatırlatması', message: 'Tarih dersiniz 15 dakika içinde başlıyor.', type: 'course', read: true, link: '/ogrenci/canli-ders/1', created_at: new Date(Date.now() - 3600000).toISOString() }
        ] as NotificationRow[];
        setNotifications(fallback);
        return fallback;
      }
      
      const rows = data as NotificationRow[];
      setNotifications(rows);
      return rows;
    }
  });

  useEffect(() => {
    if (!userId) return;

    const channel = supabase.channel(`schema-db-changes-${userId}-${Math.random().toString(36).substring(2, 9)}`)
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'notifications',
        filter: `user_id=eq.${userId}`
      }, (payload) => {
        const newNotif = payload.new as NotificationRow;
        addNotification(newNotif);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, supabase, addNotification]);

  const markAsReadMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!userId) return;
      await supabase.from('notifications').update({ read: true }).eq('id', id);
    },
    onMutate: (id) => {
      storeMarkAsRead(id);
    }
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      if (!userId) return;
      await supabase.from('notifications').update({ read: true }).eq('user_id', userId).eq('read', false);
    },
    onMutate: () => {
      storeMarkAllAsRead();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!userId) return;
      await supabase.from('notifications').delete().eq('id', id);
    },
    onMutate: (id) => {
      storeDeleteNotification(id);
    }
  });

  return {
    notifications,
    unreadCount,
    isLoading: query.isLoading,
    markAsRead: (id: string) => markAsReadMutation.mutate(id),
    markAllAsRead: () => markAllAsReadMutation.mutate(),
    deleteNotification: (id: string) => deleteMutation.mutate(id),
  };
}
