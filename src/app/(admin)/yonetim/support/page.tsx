"use client";

import { useState } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  MessageSquare, 
  Sparkles, 
  Search, 
  AlertCircle, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  ChevronRight, 
  User, 
  Send,
  X,
  ShieldAlert
} from "lucide-react";

interface Ticket {
  id: string;
  user: string;
  role: "student" | "parent" | "teacher";
  title: string;
  description: string;
  priority: "low" | "medium" | "high" | "critical";
  status: "open" | "answered" | "closed";
  createdAt: string;
  replies: { sender: "user" | "admin"; message: string; date: string }[];
}

export default function SupportPage() {
  const [tickets, setTickets] = useState<Ticket[]>([
    {
      id: "TCK-4819",
      user: "Mert Yılmaz",
      role: "student",
      title: "TYT Denemesinde Soru Hatalı",
      description: "TYT Deneme-4 Matematik 12. sorunun doğru şıkkı C olmalı ama sistem B diyor. Lütfen kontrol edebilir misiniz?",
      priority: "high",
      status: "open",
      createdAt: "Bugün, 10:15",
      replies: [
        { sender: "user", message: "TYT Deneme-4 Matematik 12. sorunun doğru şıkkı C olmalı ama sistem B diyor. Lütfen kontrol edebilir misiniz?", date: "Bugün, 10:15" }
      ]
    },
    {
      id: "TCK-4818",
      user: "Ayşe Çelik (Veli)",
      role: "parent",
      title: "Ödeme Sonrası Premium Aktif Olmadı",
      description: "iyzico üzerinden 599 TL ödedim ancak oğlumun hesabı hala ücretsiz görünüyor. Dekont ekte.",
      priority: "critical",
      status: "open",
      createdAt: "Bugün, 09:30",
      replies: [
        { sender: "user", message: "iyzico üzerinden 599 TL ödedim ancak oğlumun hesabı hala ücretsiz görünüyor. Dekont ekte.", date: "Bugün, 09:30" }
      ]
    },
    {
      id: "TCK-4790",
      user: "Kemal Koç (Eğitmen)",
      role: "teacher",
      title: "Canlı Ders Kamerasında Gecikme Var",
      description: "Canlı ders stüdyosunda kamera yayını yaparken öğrenciler 5-6 saniye ses-görüntü kayması olduğunu iletiyor.",
      priority: "medium",
      status: "answered",
      createdAt: "Dün, 16:45",
      replies: [
        { sender: "user", message: "Canlı ders stüdyosunda kamera yayını yaparken öğrenciler 5-6 saniye ses-görüntü kayması olduğunu iletiyor.", date: "Dün, 16:45" },
        { sender: "admin", message: "Merhaba Kemal Bey, yayın gecikmesi tarayıcı önbelleğinden kaynaklanabilir. Lütfen yayın öncesi çerezleri temizleyin ve RTMP bağlantı kalitesini kontrol edin.", date: "Dün, 17:10" }
      ]
    },
    {
      id: "TCK-4650",
      user: "Buse Demir",
      role: "student",
      title: "Kupon Kodunu Kullanamıyorum",
      description: "FETIH2026 kodunu yazınca kullanım limiti doldu uyarısı veriyor.",
      priority: "low",
      status: "closed",
      createdAt: "18 Mayıs, 14:00",
      replies: [
        { sender: "user", message: "FETIH2026 kodunu yazınca kullanım limiti doldu uyarısı veriyor.", date: "18 Mayıs, 14:00" },
        { sender: "admin", message: "Merhaba Buse, ilgili kuponun limiti dolmuştu ancak senin için özel +10 kullanım tanımladık. Şimdi deneyebilirsin.", date: "18 Mayıs, 14:30" }
      ]
    }
  ]);

  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [replyText, setReplyText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterPriority, setFilterPriority] = useState<"all" | "critical" | "high" | "open">("all");
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" } | null>(null);

  const showToast = (message: string, type: "success" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText || !selectedTicket) return;

    const newReply = {
      sender: "admin" as const,
      message: replyText,
      date: "Şimdi"
    };

    setTickets(prev => prev.map(t => {
      if (t.id === selectedTicket.id) {
        const updatedReplies = [...t.replies, newReply];
        const nextTicketState = { ...t, status: "answered" as const, replies: updatedReplies };
        // Update selection sync
        setSelectedTicket(nextTicketState);
        return nextTicketState;
      }
      return t;
    }));

    showToast(`Cevabınız "${selectedTicket.user}" kullanıcısına başarıyla iletildi.`, "success");
    setReplyText("");
  };

  const handleCloseTicket = (id: string) => {
    setTickets(prev => prev.map(t => {
      if (t.id === id) {
        const nextTicketState = { ...t, status: "closed" as const };
        if (selectedTicket?.id === id) {
          setSelectedTicket(nextTicketState);
        }
        return nextTicketState;
      }
      return t;
    }));
    showToast(`Destek talebi #${id} çözüldü ve kapatıldı.`, "info");
  };

  const handleChangePriority = (id: string, nextPriority: "low" | "medium" | "high" | "critical") => {
    setTickets(prev => prev.map(t => {
      if (t.id === id) {
        const nextTicketState = { ...t, priority: nextPriority };
        if (selectedTicket?.id === id) {
          setSelectedTicket(nextTicketState);
        }
        return nextTicketState;
      }
      return t;
    }));
    showToast(`Talebin önceliği "${nextPriority.toUpperCase()}" olarak güncellendi.`, "info");
  };

  // Filters logic
  const filteredTickets = tickets.filter(t => {
    const matchesSearch = 
      t.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.id.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filterPriority === "open") return t.status === "open";
    if (filterPriority === "critical") return t.priority === "critical";
    if (filterPriority === "high") return t.priority === "high";

    return true;
  });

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
        
        {/* Left Side: Ticket List & Filters */}
        <div className="flex-1 flex flex-col gap-6">
          
          {/* Header */}
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.3)]">
              <MessageSquare className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider">Destek Hub</h1>
              <p className="text-slate-400 text-sm">Öğrenci, veli ve öğretmenlerden gelen yardım biletlerinin, şikayetlerin ve soru düzeltme taleplerinin takibi.</p>
            </div>
          </div>

          {/* Filtering */}
          <div className="bg-slate-900/60 border border-white/5 p-4 rounded-2xl flex flex-col md:flex-row gap-4 justify-between items-center backdrop-blur-sm">
            <div className="relative w-full md:w-80">
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Talep ID veya Gönderen ara..." 
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
              <button 
                onClick={() => setFilterPriority("all")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  filterPriority === "all" ? "bg-indigo-600 text-white shadow-md" : "bg-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                Tümü
              </button>
              <button 
                onClick={() => setFilterPriority("open")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  filterPriority === "open" ? "bg-rose-500/20 text-rose-400 border border-rose-500/40" : "bg-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                Cevaplanmamış
              </button>
              <button 
                onClick={() => setFilterPriority("critical")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  filterPriority === "critical" ? "bg-red-600/20 text-red-400 border border-red-500/40 animate-pulse" : "bg-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                Kritik (Acil)
              </button>
            </div>
          </div>

          {/* Tickets Cards Stack */}
          <div className="flex flex-col gap-4">
            {filteredTickets.map((ticket) => (
              <div 
                key={ticket.id}
                onClick={() => setSelectedTicket(ticket)}
                className={`bg-slate-900/50 border rounded-3xl p-5 backdrop-blur-md cursor-pointer transition-all duration-300 hover:shadow-xl ${
                  selectedTicket?.id === ticket.id ? "border-indigo-500/40 bg-slate-900" : "border-white/5 hover:border-slate-800"
                }`}
              >
                {/* Upper line */}
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <span className="font-mono text-xs font-bold text-indigo-400 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-850">
                      #{ticket.id}
                    </span>
                    <span className="text-xs text-slate-500 font-bold ml-2">{ticket.createdAt}</span>
                  </div>
                  
                  {/* Status Badge */}
                  <span className={`text-[10px] uppercase font-black tracking-widest px-2.5 py-0.5 rounded-full border ${
                    ticket.status === "open" ? "bg-rose-500/10 text-rose-400 border-rose-500/20" :
                    ticket.status === "answered" ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" :
                    "bg-slate-800 text-slate-400 border-white/5"
                  }`}>
                    {ticket.status === "open" ? "Açık" : ticket.status === "answered" ? "Cevaplandı" : "Kapatıldı"}
                  </span>
                </div>

                <h3 className="text-base font-bold text-white mb-1.5 leading-snug">{ticket.title}</h3>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">{ticket.description}</p>

                {/* Footer metrics */}
                <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-1.5">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-slate-950 flex items-center justify-center border border-slate-850 text-[9px] font-black text-slate-400">
                      {ticket.user.substring(0,2).toUpperCase()}
                    </div>
                    <span className="text-xs font-semibold text-slate-300">{ticket.user}</span>
                    <span className="text-[10px] text-slate-500 font-bold">({ticket.role === "student" ? "Öğrenci" : ticket.role === "parent" ? "Veli" : "Öğretmen"})</span>
                  </div>

                  {/* Priority indicator */}
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    ticket.priority === "critical" ? "bg-red-500/15 text-red-400 border border-red-500/20" :
                    ticket.priority === "high" ? "bg-rose-500/15 text-rose-400 border border-rose-500/20" :
                    ticket.priority === "medium" ? "bg-amber-500/15 text-amber-400 border border-amber-500/20" :
                    "bg-slate-850 text-slate-400"
                  }`}>
                    Öncelik: {ticket.priority.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Right Side: Conversation Chat Room Drawer */}
        <div className="w-full lg:w-[480px] flex flex-col gap-6">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg font-bold text-white">Detaylı Görüşme Paneli</h3>
          </div>

          {selectedTicket ? (
            <div className="bg-slate-900/60 border border-white/5 rounded-3xl p-6 flex flex-col justify-between h-[600px] backdrop-blur-md relative">
              
              {/* Header Info */}
              <div className="border-b border-white/5 pb-4 mb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-base font-bold text-white">{selectedTicket.title}</h4>
                    <span className="text-[10px] font-mono text-slate-500">Kullanıcı: {selectedTicket.user}</span>
                  </div>
                  <button 
                    onClick={() => handleCloseTicket(selectedTicket.id)}
                    disabled={selectedTicket.status === "closed"}
                    className="px-3 py-1 bg-rose-500/10 hover:bg-rose-500/25 disabled:opacity-50 text-rose-400 font-bold border border-rose-500/20 rounded-xl text-xs transition-colors"
                  >
                    Bileti Kapat
                  </button>
                </div>

                {/* Change priority block */}
                <div className="flex items-center gap-3 mt-3">
                  <span className="text-[10px] text-slate-500 font-bold">Öncelik Seviyesi:</span>
                  <select 
                    value={selectedTicket.priority}
                    onChange={(e: any) => handleChangePriority(selectedTicket.id, e.target.value)}
                    className="bg-slate-950 border border-slate-800 text-[10px] text-slate-300 font-bold rounded-lg px-2.5 py-1 focus:outline-none"
                  >
                    <option value="low">Düşük</option>
                    <option value="medium">Orta</option>
                    <option value="high">Yüksek</option>
                    <option value="critical">Acil (Critical)</option>
                  </select>
                </div>
              </div>

              {/* Chat messages stream */}
              <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4">
                {selectedTicket.replies.map((reply, idx) => (
                  <div 
                    key={idx}
                    className={`flex flex-col max-w-[85%] ${
                      reply.sender === "admin" ? "ml-auto items-end" : "mr-auto items-start"
                    }`}
                  >
                    <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                      reply.sender === "admin" 
                        ? "bg-indigo-600 text-white rounded-tr-none" 
                        : "bg-slate-950 text-slate-300 border border-white/5 rounded-tl-none"
                    }`}>
                      {reply.message}
                    </div>
                    <span className="text-[9px] text-slate-500 font-bold mt-1 px-1">{reply.date}</span>
                  </div>
                ))}
              </div>

              {/* Chat Input panel */}
              <form onSubmit={handleSendReply} className="border-t border-white/5 pt-4 mt-auto">
                {selectedTicket.status === "closed" ? (
                  <div className="bg-slate-950 p-3 rounded-2xl border border-white/5 text-center text-xs font-bold text-slate-500 flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Bu yardım biletine ait görüşme çözülerek kapatılmıştır.
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Cevabınızı buraya yazın..."
                      required
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                    <button 
                      type="submit"
                      className="p-3 bg-indigo-600 hover:bg-indigo-550 text-white rounded-xl transition-all shadow-md shadow-indigo-500/20"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </form>

            </div>
          ) : (
            <div className="bg-slate-900/20 border border-dashed border-white/5 rounded-3xl p-8 text-center text-slate-500 flex flex-col items-center justify-center h-[400px]">
              <MessageSquare className="w-8 h-8 text-slate-600 mb-3" />
              <p className="text-xs font-bold">Detayları incelemek, öncelik atamak veya cevap yazmak için soldan bir destek biletine tıklayın.</p>
            </div>
          )}
        </div>

      </div>
    </main>
  );
}
