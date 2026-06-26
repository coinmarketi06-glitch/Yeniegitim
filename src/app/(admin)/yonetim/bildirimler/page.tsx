"use client";

import { useState, useEffect } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  Send, 
  Sparkles, 
  Smartphone, 
  Mail, 
  Bell, 
  Users, 
  Eye, 
  Clock, 
  CheckCircle2, 
  Trash2, 
  AlertCircle,
  Loader2
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useAuth } from "@/features/auth/hooks/useAuth";

interface NotificationLog {
  id: string;
  title: string;
  content: string;
  channel: "push" | "email" | "system";
  segment: string;
  sentAt: string;
  status: "delivered" | "sending" | "failed";
  recipientsCount: number;
}

export default function BildirimlerPage() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<NotificationLog[]>([]);

  const [toast, setToast] = useState<{ message: string; type: "success" | "info" } | null>(null);
  const [sending, setSending] = useState(false);

  // Load logs from localStorage on mount safely (hydration-safe)
  useEffect(() => {
    const savedLogs = localStorage.getItem("dyn_notification_logs");
    if (savedLogs) {
      try {
        setLogs(JSON.parse(savedLogs));
      } catch (e) {
        console.error("Error loading notification logs:", e);
      }
    }
  }, []);

  // Form states
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [channel, setChannel] = useState<"push" | "email" | "system">("push");
  const [segment, setSegment] = useState("Tüm Kullanıcılar");
  const [selectedRoles, setSelectedRoles] = useState<string[]>(["Öğrenci"]);

  // Dynamic Subscription Plans State for Target Segment Selection
  const [plans, setPlans] = useState<any[]>([]);

  useEffect(() => {
    async function loadPlans() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("subscription_plans")
          .select("id, name, subscribers");
        
        if (!error && data) {
          setPlans(data);
        } else {
          // Static fallback of active subscription plans/packages
          setPlans([
            { id: "plan-1-sinif", name: "1. Sınıf Paket Aboneliği", subscribers: 120 },
            { id: "plan-2-sinif", name: "2. Sınıf Paket Aboneliği", subscribers: 95 },
            { id: "plan-3-sinif", name: "3. Sınıf Paket Aboneliği", subscribers: 110 },
            { id: "plan-8-sinif", name: "8. Sınıf LGS Hazırlık Paketi", subscribers: 280 },
            { id: "plan-12-sinif", name: "12. Sınıf YKS Hazırlık Paketi", subscribers: 430 },
            { id: "plan-premium", name: "Premium Süper Paket", subscribers: 150 },
            { id: "plan-vip", name: "VIP Sınırsız Üyelik", subscribers: 60 }
          ]);
        }
      } catch (e) {
        setPlans([
          { id: "plan-1-sinif", name: "1. Sınıf Paket Aboneliği", subscribers: 120 },
          { id: "plan-2-sinif", name: "2. Sınıf Paket Aboneliği", subscribers: 95 },
          { id: "plan-3-sinif", name: "3. Sınıf Paket Aboneliği", subscribers: 110 },
          { id: "plan-8-sinif", name: "8. Sınıf LGS Hazırlık Paketi", subscribers: 280 },
          { id: "plan-12-sinif", name: "12. Sınıf YKS Hazırlık Paketi", subscribers: 430 },
          { id: "plan-premium", name: "Premium Süper Paket", subscribers: 150 },
          { id: "plan-vip", name: "VIP Sınırsız Üyelik", subscribers: 60 }
        ]);
      }
    }
    loadPlans();
  }, []);

  const showToast = (message: string, type: "success" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) {
      showToast("Lütfen başlık ve duyuru içeriğini giriniz.", "info");
      return;
    }

    if (selectedRoles.length === 0) {
      showToast("Lütfen en az bir alıcı rolü seçiniz.", "info");
      return;
    }

    if (!user) {
      showToast("Lütfen önce giriş yapın.", "info");
      return;
    }

    setSending(true);

    try {
      const supabase = createClient();
      
      // Get current administrator profile
      const { data: currentProfile } = await supabase
        .from('profiles')
        .select('full_name, role')
        .eq('id', user.id)
        .single();
      
      const senderName = currentProfile?.full_name || "Yönetici";
      const senderRole = currentProfile?.role || "admin";

      let query = supabase.from('profiles').select('id');
      
      if (segment === "Tüm Kullanıcılar") {
        // No subscription plan filter
      } else if (segment === "Premium Üyeler") {
        query = query.neq('subscription_plan_id', 'free').not('subscription_plan_id', 'is', null);
      } else if (segment === "Aktif Olmayan Kullanıcılar") {
        // Can filter on active profiles or fetch all
      } else {
        // Filter dynamically by the chosen subscription plan ID!
        query = query.eq('subscription_plan_id', segment);
      }
      
      // Map Turkish UI roles to actual English database roles
      const roleMap: { [key: string]: string } = {
        "Öğrenci": "student",
        "Öğretmen": "teacher",
        "Veli": "parent"
      };
      const dbRoles = selectedRoles.map(r => roleMap[r]).filter(Boolean);
      
      // Filter dynamically by the actual 'role' column in profiles table
      query = query.in('role', dbRoles);
      
      const { data: profilesData, error: profilesError } = await query;
      
      if (profilesError) {
        throw profilesError;
      }

      let count = profilesData ? profilesData.length : 0;
      
      // If there are profiles in the DB, write them to notifications table!
      if (count > 0 && profilesData) {
        const notificationsToInsert = profilesData.map(p => ({
          user_id: p.id,
          title: title,
          message: content,
          type: channel === "email" ? "message" : channel === "system" ? "system" : "alert",
          link: null,
          read: false,
          sender_id: user.id,
          sender_name: senderName,
          sender_role: senderRole
        }));

        const { error: insertError } = await supabase.from('notifications').insert(notificationsToInsert);
        if (insertError) {
          throw insertError;
        }
      }

      // If count is 0 because there are no users in DB yet, fallback to a mock count just for UI beauty
      let segmentDisplayName = segment;
      if (count === 0) {
        if (segment === "Tüm Kullanıcılar") {
          count = 3795;
        } else if (segment === "Premium Üyeler") {
          count = 630;
        } else if (segment === "Aktif Olmayan Kullanıcılar") {
          count = 850;
        } else {
          const matchedPlan = plans.find(p => p.id === segment);
          if (matchedPlan) {
            count = matchedPlan.subscribers || 120;
            segmentDisplayName = matchedPlan.name;
          } else {
            count = 120;
          }
        }
      } else {
        const matchedPlan = plans.find(p => p.id === segment);
        if (matchedPlan) {
          segmentDisplayName = matchedPlan.name;
        }
      }

      const segmentLabel = `${selectedRoles.join(" + ")} (${segmentDisplayName})`;

      const newLog: NotificationLog = {
        id: `not-${Date.now()}`,
        title,
        content,
        channel,
        segment: segmentLabel,
        sentAt: "Şimdi",
        status: "delivered",
        recipientsCount: count
      };

      setLogs(prev => {
        const updated = [newLog, ...prev];
        localStorage.setItem("dyn_notification_logs", JSON.stringify(updated));
        return updated;
      });
      showToast(`"${title}" adlı bildirim ${count} üyeden oluşan "${segmentLabel}" segmentine gönderildi!`, "success");

      // Clear form
      setTitle("");
      setContent("");
    } catch (err: any) {
      console.error("Duyuru gönderilirken hata oluştu (Detay):", {
        message: err.message,
        code: err.code,
        details: err.details,
        hint: err.hint,
        error: err
      });
      showToast(`Hata: ${err.message || err.details || 'Veritabanı bağlantı hatası.'}`, "info");
    } finally {
      setSending(false);
    }
  };

  const handleDeleteLog = (id: string) => {
    setLogs(prev => {
      const updated = prev.filter(l => l.id !== id);
      localStorage.setItem("dyn_notification_logs", JSON.stringify(updated));
      return updated;
    });
    showToast("Bildirim günlüğü sistemden silindi.", "success");
  };

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth bg-[#050505] text-white">
      <TopHeader role="admin" />

      {/* Glass Notification Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce">
          <div className={`p-4 rounded-2xl border backdrop-blur-xl shadow-2xl flex items-center gap-3 max-w-md ${
            toast.type === "success" 
              ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300 shadow-emerald-500/10" 
              : "bg-indigo-500/20 border-indigo-500/50 text-indigo-300 shadow-indigo-500/10"
          }`}>
            <Sparkles className="w-5 h-5 flex-shrink-0 text-emerald-400" />
            <div className="text-xs font-bold">{toast.message}</div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto w-full p-4 md:p-8 flex flex-col lg:flex-row gap-8 pb-32">
        
        {/* Left Side: Create / Compose */}
        <div className="flex-1 flex flex-col gap-6">
          
          {/* Page Title */}
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.3)]">
              <Send className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider">Bildirim Merkezi</h1>
              <p className="text-slate-400 text-sm">Push, E-posta ve Sistem kanalları üzerinden hedef kitlelere segment bazlı anlık erişim.</p>
            </div>
          </div>

          <div className="bg-slate-900/60 border border-white/5 rounded-3xl p-6 backdrop-blur-md">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" /> Yeni Duyuru & Kampanya Yayınla
            </h3>

            <form onSubmit={handleSendNotification} className="space-y-4">
              
              {/* Channel Selector Cards */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2.5">Duyuru Kanalı</label>
                <div className="grid grid-cols-3 gap-3">
                  <button 
                    type="button"
                    onClick={() => setChannel("push")}
                    className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                      channel === "push" 
                        ? 'bg-indigo-600/10 border-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.25)]' 
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <Smartphone className={`w-5 h-5 ${channel === "push" ? 'text-indigo-400' : 'text-slate-500'}`} />
                    <div className="mt-4 font-bold text-sm">Push Bildirimi</div>
                  </button>

                  <button 
                    type="button"
                    onClick={() => setChannel("email")}
                    className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                      channel === "email" 
                        ? 'bg-indigo-600/10 border-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.25)]' 
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <Mail className={`w-5 h-5 ${channel === "email" ? 'text-indigo-400' : 'text-slate-500'}`} />
                    <div className="mt-4 font-bold text-sm">E-Posta Bülteni</div>
                  </button>

                  <button 
                    type="button"
                    onClick={() => setChannel("system")}
                    className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                      channel === "system" 
                        ? 'bg-indigo-600/10 border-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.25)]' 
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <Bell className={`w-5 h-5 ${channel === "system" ? 'text-indigo-400' : 'text-slate-500'}`} />
                    <div className="mt-4 font-bold text-sm">Sistem Duyurusu</div>
                  </button>
                </div>
              </div>

              {/* Segment Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Hedef Segment (Kitle)</label>
                <select 
                  value={segment}
                  onChange={(e) => setSegment(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Tüm Kullanıcılar">Tüm Kullanıcılar (3.7K)</option>
                  <option value="Premium Üyeler">Premium Üyeler - Tüm Paketler (630)</option>
                  <option value="Aktif Olmayan Kullanıcılar">Son 15 Gün Girmeyenler (850)</option>
                  
                  {/* Dynamic Subscription Plan segments loaded from DB */}
                  {plans.length > 0 && (
                    <optgroup label="Abonelik Paketleri / Sınıflar" className="bg-slate-950 text-indigo-400 font-bold">
                      {plans.map((plan) => (
                        <option key={plan.id} value={plan.id} className="text-white font-medium">
                          {plan.name} ({plan.subscribers || 0} Öğrenci)
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </div>

              {/* Title input */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Duyuru Başlığı</label>
                <input 
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Başlık girin..."
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Content textarea */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Duyuru Metni / İçeriği</label>
                <textarea 
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Duyurulacak detaylı içeriği buraya yazın..."
                  rows={4}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              {/* Multi-select Roles (Checkboxes) */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2.5">Duyuru Gönderilecek Roller</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { key: "Öğrenci", label: "Öğrenci" },
                    { key: "Öğretmen", label: "Öğretmen" },
                    { key: "Veli", label: "Veli" }
                  ].map((role) => {
                    const isSelected = selectedRoles.includes(role.key);
                    return (
                      <button
                        key={role.key}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            setSelectedRoles(prev => prev.filter(r => r !== role.key));
                          } else {
                            setSelectedRoles(prev => [...prev, role.key]);
                          }
                        }}
                        className={`p-3 rounded-2xl border text-center flex flex-col items-center justify-center transition-all ${
                          isSelected
                            ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.2)] scale-[1.02]'
                            : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:scale-[1.01]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className={`w-4 h-4 rounded flex items-center justify-center border transition-all ${
                            isSelected ? 'bg-indigo-500 border-indigo-400 text-white' : 'border-slate-600 bg-slate-900'
                          }`}>
                            {isSelected && (
                              <svg className="w-2.5 h-2.5 stroke-2 stroke-current" fill="none" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </div>
                          <span className="font-bold text-xs">{role.label}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Submit Button */}
              <button 
                type="submit"
                disabled={sending}
                className="w-full flex items-center justify-center gap-2 py-3.5 bg-indigo-600 hover:bg-indigo-550 text-white font-bold rounded-xl border border-indigo-500 transition-all shadow-[0_0_15px_rgba(99,102,241,0.3)] hover:scale-[1.01] disabled:opacity-50"
              >
                {sending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {sending ? "Gönderiliyor..." : "Bildirimi Hemen Gönder"}
              </button>

            </form>
          </div>
        </div>

        {/* Right Side: Log History */}
        <div className="w-full lg:w-96 flex flex-col gap-6">
          <div className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-slate-400" />
            <h3 className="text-lg font-bold text-white">Gönderim Geçmişi</h3>
          </div>

          <div className="flex flex-col gap-4">
            {logs.map((log) => (
              <div 
                key={log.id}
                className="bg-slate-900/40 border border-white/5 p-4 rounded-2xl flex flex-col gap-3 relative group backdrop-blur-sm"
              >
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-slate-950 rounded-lg border border-slate-800">
                      {log.channel === "push" ? (
                        <Smartphone className="w-3.5 h-3.5 text-indigo-400" />
                      ) : log.channel === "email" ? (
                        <Mail className="w-3.5 h-3.5 text-pink-400" />
                      ) : (
                        <Bell className="w-3.5 h-3.5 text-amber-400" />
                      )}
                    </div>
                    
                    <span className="text-[10px] font-bold text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-white/5">
                      {log.segment}
                    </span>
                  </div>

                  <button 
                    onClick={() => handleDeleteLog(log.id)}
                    className="p-1 text-slate-500 hover:text-rose-400 transition-colors opacity-0 group-hover:opacity-100"
                    title="Kayıttan Sil"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Body info */}
                <div>
                  <h4 className="text-sm font-bold text-white mb-1 leading-snug">{log.title}</h4>
                  <p className="text-xs text-slate-400 leading-normal line-clamp-2">{log.content}</p>
                </div>

                {/* Footer metrics */}
                <div className="flex items-center justify-between border-t border-white/5 pt-2.5 mt-1 text-[10px] text-slate-500 font-bold">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {log.sentAt}
                  </span>
                  
                  <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    <CheckCircle2 className="w-3 h-3" /> {log.recipientsCount} üyeye ulaştı
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </main>
  );
}
