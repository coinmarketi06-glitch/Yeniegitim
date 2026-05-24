"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { 
  Bell, Trophy, AlertCircle, BookOpen, CheckCircle2, Search, Calendar, Loader2
} from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";

export default function ParentNotificationsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, isInitialized } = useAuth();

  const supabase = createClient();

  useEffect(() => {
    if (!isInitialized) return;
    
    async function fetchNotifications() {
      setLoading(true);
      
      let query = supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(30);

      // If user is logged in, only fetch their notifications
      if (user?.id) {
        query = query.eq('user_id', user.id);
      } else {
        // If not logged in, don't return any notification logs
        setNotifications([]);
        setLoading(false);
        return;
      }

      const { data: notifData, error: notifError } = await query;

      if (!notifError && notifData && notifData.length > 0) {
        const mapped = notifData.map(n => {
          const date = new Date(n.created_at);
          return {
            id: n.id,
            type: n.type,
            title: n.title,
            message: n.message,
            sender_name: n.sender_name,
            sender_role: n.sender_role,
            time: date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
            date: date.toDateString() === new Date().toDateString() ? "Bugün" : date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })
          };
        });
        setNotifications(mapped);
        setLoading(false);
        return;
      }

      // 2. Fallback: Eğer tablo yoksa (migration yapılmadıysa) veya boşsa events tablosundan mock çek.
      const { data, error } = await supabase
        .from('events')
        .select('*, classes(name)')
        .order('event_date', { ascending: true });
        
      if (data) {
        const mappedNotifs = data.map(event => {
          let nType = "info";
          if (event.type === "exam") nType = "warning";
          if (event.type === "deadline") nType = "achievement";

          const eventDate = new Date(event.event_date);
          const isToday = eventDate.toDateString() === new Date().toDateString();

          return {
            id: event.id,
            type: nType,
            title: event.title,
            message: `${event.classes?.name || "Okul"} için ${event.type === 'exam' ? 'Sınav' : 'Etkinlik'} planlandı. Lokasyon: ${event.location || 'Belirtilmedi'}`,
            time: eventDate.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
            date: isToday ? "Bugün" : eventDate.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })
          };
        });
        setNotifications(mappedNotifs);
      }
      setLoading(false);
    }
    fetchNotifications();
  }, [isInitialized, user?.id]);

  const filteredNotifs = notifications.filter(n => 
    n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    n.message.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getNotifStyle = (type: string) => {
    switch (type) {
      case "achievement": return { bg: "bg-amber-500/10", border: "border-amber-500/30", text: "text-amber-400", icon: <Trophy className="w-5 h-5" /> };
      case "warning": return { bg: "bg-red-500/10", border: "border-red-500/20", text: "text-red-400", icon: <AlertCircle className="w-5 h-5" /> };
      case "success": return { bg: "bg-emerald-500/10", border: "border-emerald-500/20", text: "text-emerald-400", icon: <CheckCircle2 className="w-5 h-5" /> };
      default: return { bg: "bg-cyan-500/10", border: "border-cyan-500/20", text: "text-cyan-400", icon: <Calendar className="w-5 h-5" /> };
    }
  };

  return (
    <div className="flex-1 p-6 md:p-8 min-h-screen overflow-y-auto pt-24 md:pt-8 bg-[#0a0f1c]">
      <div className="max-w-4xl mx-auto flex flex-col gap-6">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white mb-1">Bildirimler</h1>
            <p className="text-sm text-slate-400">Akademik uyarılar, yaklaşan sınavlar ve etkinlikler.</p>
          </div>
          
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input 
              type="text" 
              placeholder="Bildirimlerde ara..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900/50 border border-slate-800 rounded-xl py-2 pl-10 pr-4 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/50"
            />
          </div>
        </div>

        {/* Notifications Timeline */}
        <div className="bg-slate-900/30 border border-slate-800 rounded-2xl p-2 md:p-6 shadow-xl relative mt-4 min-h-[400px]">
          
          <div className="absolute left-[39px] md:left-[51px] top-8 bottom-8 w-px bg-slate-800 z-0 hidden md:block" />

          {loading ? (
             <div className="flex flex-col items-center justify-center py-20 relative z-10">
                <Loader2 className="w-8 h-8 text-cyan-500 animate-spin mb-4" />
                <span className="text-slate-500 text-sm">Veritabanından yaklaşan etkinlikler çekiliyor...</span>
             </div>
          ) : (
            <div className="flex flex-col gap-4 relative z-10">
              {filteredNotifs.map((notif) => {
                const style = getNotifStyle(notif.type);
                
                return (
                  <div key={notif.id} className="flex gap-4 group cursor-pointer">
                    
                    {/* Timeline Date & Icon (Desktop) */}
                    <div className="hidden md:flex flex-col items-center gap-2 w-16 shrink-0 pt-1">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{notif.date}</span>
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 bg-[#0a0f1c] z-10 group-hover:scale-110 transition-transform ${style.border} ${style.text}`}>
                        {style.icon}
                      </div>
                    </div>

                    {/* Notification Card */}
                    <div className={`flex-1 rounded-2xl p-5 border transition-all duration-300 hover:-translate-y-0.5 ${style.bg} ${style.border}`}>
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                          <div className={`md:hidden ${style.text}`}>{style.icon}</div>
                          <h3 className="text-base font-bold text-white">{notif.title}</h3>
                        </div>
                        <span className="text-[11px] font-medium text-slate-500 whitespace-nowrap bg-black/20 px-2 py-1 rounded-lg">
                          {notif.time}
                        </span>
                      </div>
                      <p className="text-sm text-slate-300 leading-relaxed">
                        {notif.message}
                      </p>

                      {notif.sender_name && (
                        <div className="mt-3 flex items-center">
                          <span className="text-[10px] px-2.5 py-1 rounded-xl bg-slate-950/80 text-slate-400 border border-white/5 flex items-center gap-1.5">
                            <span className="text-slate-500 font-medium">Gönderen:</span>
                            <span className="text-indigo-400 font-bold">{notif.sender_name}</span>
                            <span className="text-slate-700">|</span>
                            <span className="text-cyan-400 font-black tracking-wide uppercase">{
                              notif.sender_role === 'teacher' || notif.sender_role === 'Öğretmen' ? 'Öğretmen' :
                              notif.sender_role === 'admin' || notif.sender_role === 'Admin' ? 'Yönetici' :
                              notif.sender_role === 'parent' || notif.sender_role === 'Veli' ? 'Veli' :
                              notif.sender_role === 'student' || notif.sender_role === 'Öğrenci' ? 'Öğrenci' : notif.sender_role
                            }</span>
                          </span>
                        </div>
                      )}
                    </div>
                    
                  </div>
                );
              })}

              {filteredNotifs.length === 0 && (
                <div className="p-8 text-center text-slate-500 text-sm">
                  Yaklaşan herhangi bir etkinlik veya bildirim bulunamadı.
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
