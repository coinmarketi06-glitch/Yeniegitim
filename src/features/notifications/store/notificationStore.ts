import { create } from 'zustand';

export interface NotificationRow {
  id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  link: string | null;
  created_at: string;
  sender_id?: string | null;
  sender_name?: string | null;
  sender_role?: string | null;
}

interface NotificationState {
  notifications: NotificationRow[];
  unreadCount: number;
  setNotifications: (notifications: NotificationRow[]) => void;
  addNotification: (notification: NotificationRow) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [],
  unreadCount: 0,
  
  setNotifications: (notifications) => set({ 
    notifications,
    unreadCount: notifications.filter(n => !n.read).length
  }),
  
  addNotification: (notification) => set((state) => {
    const newNotifications = [notification, ...state.notifications].slice(0, 10);
    return {
      notifications: newNotifications,
      unreadCount: newNotifications.filter(n => !n.read).length
    };
  }),

  markAsRead: (id) => set((state) => {
    const newNotifications = state.notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    );
    return {
      notifications: newNotifications,
      unreadCount: newNotifications.filter(n => !n.read).length
    };
  }),

  markAllAsRead: () => set((state) => ({
    notifications: state.notifications.map(n => ({ ...n, read: true })),
    unreadCount: 0
  })),

  deleteNotification: (id) => set((state) => {
    const newNotifications = state.notifications.filter(n => n.id !== id);
    return {
      notifications: newNotifications,
      unreadCount: newNotifications.filter(n => !n.read).length
    };
  })
}));

