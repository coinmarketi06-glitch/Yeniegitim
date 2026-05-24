"use client";

import { useState, useEffect, useRef } from "react";
import { Bell, Check, Trash2, Zap, Info, ShieldAlert, GraduationCap, CreditCard, MessageSquare } from "lucide-react";
import { useNotifications } from "../hooks/useNotifications";

// Supabase row structure
interface NotificationRow {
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

export function NotificationCenter({ userId }: { userId?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications(userId);

  // Dışarı tıklandığında menüyü kapatma
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getIconForType = (type: string) => {
    switch (type) {
      case 'achievement': return <Zap className="w-4 h-4 text-amber-400" />;
      case 'alert': return <ShieldAlert className="w-4 h-4 text-red-400" />;
      case 'course': return <GraduationCap className="w-4 h-4 text-cyan-400" />;
      case 'payment': return <CreditCard className="w-4 h-4 text-emerald-400" />;
      case 'message': return <MessageSquare className="w-4 h-4 text-purple-400" />;
      default: return <Info className="w-4 h-4 text-blue-400" />;
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Çan Butonu */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-xl bg-slate-800/50 hover:bg-slate-700/80 border border-slate-700/50 text-slate-300 transition-all focus:outline-none focus:ring-2 focus:ring-purple-500/50"
      >
        <Bell className="w-5 h-5" />
        {/* Okunmamış Rozeti */}
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 flex items-center justify-center w-5 h-5 -mt-1 -mr-1 text-[10px] font-bold text-white bg-rose-500 rounded-full shadow-[0_0_10px_rgba(244,63,94,0.5)]">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Açılır Menü (Glassmorphism) */}
      {isOpen && (
        <div className="absolute right-0 z-50 w-80 sm:w-96 mt-3 origin-top-right backdrop-blur-2xl bg-slate-900/90 border border-slate-700/60 rounded-2xl shadow-2xl overflow-hidden ring-1 ring-black/5 animate-in fade-in slide-in-from-top-2">
          
          {/* Menü Başlığı */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/60 bg-slate-800/30">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              Bildirimler
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 text-xs font-medium bg-purple-500/20 text-purple-300 rounded-full">
                  {unreadCount} Yeni
                </span>
              )}
            </h3>
            {unreadCount > 0 && (
              <button 
                onClick={markAllAsRead}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
              >
                <Check className="w-3 h-3" /> Hepsini Oku
              </button>
            )}
          </div>

          {/* Bildirim Listesi */}
          <div className="max-h-[400px] overflow-y-auto overscroll-contain custom-scrollbar">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center px-4">
                <div className="w-12 h-12 bg-slate-800/50 rounded-full flex items-center justify-center mb-3">
                  <Bell className="w-6 h-6 text-slate-500" />
                </div>
                <p className="text-sm text-slate-400">Şimdilik yeni bir bildirim yok.</p>
                <p className="text-xs text-slate-500 mt-1">Harika iş çıkarıyorsun!</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-800/50">
                {notifications.map((notif) => (
                  <div 
                    key={notif.id} 
                    onClick={() => {
                      if (!notif.read) markAsRead(notif.id);
                      if (notif.link) window.location.href = notif.link;
                    }}
                    className={`flex items-start gap-3 p-4 transition-colors cursor-pointer hover:bg-slate-800/40 ${!notif.read ? 'bg-slate-800/20' : ''}`}
                  >
                    <div className={`p-2 rounded-full flex-shrink-0 ${!notif.read ? 'bg-slate-700/80 shadow-[0_0_15px_rgba(0,0,0,0.2)]' : 'bg-slate-800/50'} border border-slate-700/50`}>
                      {getIconForType(notif.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h4 className={`text-sm truncate ${!notif.read ? 'font-semibold text-white' : 'font-medium text-slate-300'}`}>
                          {notif.title}
                        </h4>
                        <span className="text-[10px] text-slate-500 whitespace-nowrap">
                          {new Date(notif.created_at).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className={`text-xs line-clamp-2 ${!notif.read ? 'text-slate-300' : 'text-slate-500'}`}>
                        {notif.message}
                      </p>
                      {notif.sender_name && (
                        <div className="mt-1.5 flex items-center">
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800/80 text-slate-400 border border-slate-700/30 flex items-center gap-1">
                            <span>Gönderen:</span>
                            <span className="text-purple-300 font-medium">{notif.sender_name}</span>
                            <span className="text-slate-600">|</span>
                            <span className="text-cyan-300 font-semibold">{
                              notif.sender_role === 'teacher' ? 'Öğretmen' :
                              notif.sender_role === 'admin' ? 'Yönetici' :
                              notif.sender_role === 'parent' ? 'Veli' :
                              notif.sender_role === 'student' ? 'Öğrenci' : notif.sender_role
                            }</span>
                          </span>
                        </div>
                      )}
                    </div>
                    {!notif.read && (
                      <div className="w-2 h-2 mt-2 flex-shrink-0 bg-purple-500 rounded-full shadow-[0_0_8px_rgba(168,85,247,0.8)]" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Menü Altbilgisi */}
          <div className="p-2 border-t border-slate-800/60 bg-slate-900/90 text-center">
            <button className="text-xs text-purple-400 hover:text-purple-300 transition-colors py-1.5 w-full">
              Tümünü Görüntüle
            </button>
          </div>
          
        </div>
      )}
      
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #475569; }
      `}} />
    </div>
  );
}
