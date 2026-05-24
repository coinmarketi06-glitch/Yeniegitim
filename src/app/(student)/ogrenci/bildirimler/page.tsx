"use client";

import { useState } from "react";
import { 
  Bell, CheckCircle2, MessageSquare, Play, CalendarDays, Shield, Sparkles, 
  Trash2, Filter, AlertCircle, Eye, ShieldAlert, Zap, GraduationCap, CreditCard, Info
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TopHeader } from "@/components/layout/TopHeader";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useNotifications } from "@/features/notifications/hooks/useNotifications";

export default function StudentBildirimlerPage() {
  const { user } = useAuth();
  const { 
    notifications, 
    unreadCount, 
    markAsRead, 
    markAllAsRead, 
    deleteNotification 
  } = useNotifications(user?.id);

  const [filter, setFilter] = useState("all"); // all, unread, live, system

  const handleMarkAllRead = () => {
    markAllAsRead();
  };

  const handleMarkAsRead = (id: string) => {
    markAsRead(id);
  };

  const handleDelete = (id: string) => {
    deleteNotification(id);
  };

  const getFilteredNotifications = () => {
    return notifications.filter(not => {
      if (filter === "unread") return !not.read;
      if (filter === "live") return not.type === "live" || not.type === "course";
      if (filter === "system") return not.type === "system" || not.type === "alert" || not.type === "message";
      return true;
    });
  };

  const filteredNotifs = getFilteredNotifications();

  const getIcon = (type: string) => {
    switch (type) {
      case "live":
      case "course":
        return <Play className="w-5 h-5 text-rose-400" />;
      case "homework":
        return <CalendarDays className="w-5 h-5 text-orange-400" />;
      case "achievement":
      case "zap":
        return <Sparkles className="w-5 h-5 text-amber-400" />;
      case "alert":
        return <ShieldAlert className="w-5 h-5 text-red-400" />;
      default:
        return <Shield className="w-5 h-5 text-indigo-400" />;
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const isToday = date.toDateString() === new Date().toDateString();
      return isToday 
        ? `Bugün, ${date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}` 
        : date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return "Bilinmeyen tarih";
    }
  };

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth bg-[#050814]">
      {/* Background Glows */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full blur-[150px] opacity-10 pointer-events-none bg-blue-500" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full blur-[150px] opacity-10 pointer-events-none bg-indigo-500" />

      <TopHeader role="student" />

      <div className="max-w-4xl mx-auto w-full p-4 md:p-12 flex flex-col gap-8 pb-32 relative z-10">
        
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/20 flex items-center justify-center border border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.3)]">
              <Bell className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider">Bildirim Merkezi</h1>
              <p className="text-slate-400 text-sm">Canlı dersler, yeni ödevler ve başarıların ile ilgili anlık duyurular.</p>
            </div>
          </div>

          {unreadCount > 0 && (
            <Button
              onClick={handleMarkAllRead}
              className="bg-[#0b0f24] hover:bg-slate-900 border border-white/5 text-xs font-black uppercase tracking-widest py-3 px-5 rounded-2xl cursor-pointer"
            >
              Hepsini Okundu Yap
            </Button>
          )}
        </div>

        {/* Filters and Search */}
        <div className="flex flex-wrap gap-3 border-b border-white/5 pb-4">
          <button
            onClick={() => setFilter("all")}
            className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all border outline-none ${
              filter === "all" 
                ? "bg-blue-500/10 border-blue-500 text-blue-400" 
                : "bg-[#0b0f24] border-white/5 text-slate-400 hover:border-white/10"
            }`}
          >
            Tüm Bildirimler ({notifications.length})
          </button>
          <button
            onClick={() => setFilter("unread")}
            className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all border outline-none ${
              filter === "unread" 
                ? "bg-blue-500/10 border-blue-500 text-blue-400" 
                : "bg-[#0b0f24] border-white/5 text-slate-400 hover:border-white/10"
            }`}
          >
            Okunmamış ({unreadCount})
          </button>
          <button
            onClick={() => setFilter("live")}
            className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all border outline-none ${
              filter === "live" 
                ? "bg-blue-500/10 border-blue-500 text-blue-400" 
                : "bg-[#0b0f24] border-white/5 text-slate-400 hover:border-white/10"
            }`}
          >
            Canlı Dersler
          </button>
          <button
            onClick={() => setFilter("system")}
            className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all border outline-none ${
              filter === "system" 
                ? "bg-blue-500/10 border-blue-500 text-blue-400" 
                : "bg-[#0b0f24] border-white/5 text-slate-400 hover:border-white/10"
            }`}
          >
            Duyurular
          </button>
        </div>

        {/* Notifications Stack */}
        <div className="space-y-4">
          {filteredNotifs.length > 0 ? (
            filteredNotifs.map((not) => (
              <div 
                key={not.id}
                className={`bg-[#0b0f24] border ${not.read ? "border-white/5" : "border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.05)]"} rounded-3xl p-6 flex items-start gap-4 hover:border-blue-500/20 transition-all`}
              >
                {/* Icon wrapper */}
                <div className={`w-12 h-12 rounded-2xl bg-slate-900 border border-white/5 flex items-center justify-center shrink-0`}>
                  {getIcon(not.type)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap justify-between items-start gap-2 mb-1.5">
                    <h3 className={`font-extrabold text-sm uppercase tracking-wide truncate ${not.read ? "text-slate-300" : "text-white"}`}>
                      {not.title}
                    </h3>
                    <span className="text-[10px] font-bold text-slate-500 tracking-wider shrink-0">{formatDate(not.created_at)}</span>
                  </div>
                  <p className="text-xs font-medium text-slate-400 leading-relaxed">
                    {not.message}
                  </p>

                  {not.sender_name && (
                    <div className="mt-3 flex items-center">
                      <span className="text-[10px] px-2.5 py-1 rounded-xl bg-slate-950 text-slate-400 border border-white/5 flex items-center gap-1.5">
                        <span className="text-slate-500 font-medium">Gönderen:</span>
                        <span className="text-indigo-400 font-bold">{not.sender_name}</span>
                        <span className="text-slate-700">|</span>
                        <span className="text-cyan-400 font-black tracking-wide uppercase">{
                          not.sender_role === 'teacher' || not.sender_role === 'Öğretmen' ? 'Öğretmen' :
                          not.sender_role === 'admin' || not.sender_role === 'Admin' ? 'Yönetici' :
                          not.sender_role === 'parent' || not.sender_role === 'Veli' ? 'Veli' :
                          not.sender_role === 'student' || not.sender_role === 'Öğrenci' ? 'Öğrenci' : not.sender_role
                        }</span>
                      </span>
                    </div>
                  )}

                  {/* Actions buttons inside card */}
                  <div className="flex gap-4 mt-4 pt-3 border-t border-white/5">
                    {!not.read && (
                      <button
                        onClick={() => handleMarkAsRead(not.id)}
                        className="text-[10px] font-black uppercase tracking-widest text-blue-400 hover:text-blue-300 flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> Okundu İşaretle
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(not.id)}
                      className="text-[10px] font-black uppercase tracking-widest text-red-400 hover:text-red-300 flex items-center gap-1 ml-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Sil
                    </button>
                  </div>
                </div>

              </div>
            ))
          ) : (
            <div className="bg-[#0b0f24]/50 border border-white/5 rounded-3xl p-12 text-center flex flex-col items-center justify-center gap-4">
              <AlertCircle className="w-12 h-12 text-slate-600" />
              <p className="text-sm font-extrabold text-slate-500 uppercase tracking-widest">Hiç bildiriminiz bulunmuyor.</p>
            </div>
          )}
        </div>

      </div>
    </main>
  );
}
