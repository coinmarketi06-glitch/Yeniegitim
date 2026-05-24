"use client";

import { useState, useEffect, useRef } from "react";
import { 
  Play, Users, MessageSquare, Send, CheckCircle, Clock, Video, 
  Sparkles, Star, Award, AlertCircle, ArrowLeft, Volume2, Maximize, UserCheck
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TopHeader } from "@/components/layout/TopHeader";
import { useProgressionStore } from "@/features/progression";
import { AccessGate } from "@/components/subscription/AccessGate";


const PAST_REPLAYS = [
  { id: "rp1", title: "Coğrafya - Türkiye'nin Yerşekilleri Replay", instructor: "Hatice Çetin", duration: "1s 12dk", date: "Dün", xp: 100 },
  { id: "rp2", title: "Matematik - Trigonometri Giriş Replay", instructor: "Selin Yılmaz", duration: "58dk", date: "3 gün önce", xp: 80 },
  { id: "rp3", title: "Fizik - Newton Hareket Yasaları Replay", instructor: "Bülent Hoca", duration: "1s 05dk", date: "1 hafta önce", xp: 120 }
];

const MOCK_CHAT_POOL = [
  "Hocam oradaki formülü tekrar yazabilir misiniz?",
  "Harika bir taktik, çok teşekkürler!",
  "Bu soru tipi YKS'de kesin çıkar arkadaşlar.",
  "İkinci örnek çok açıklayıcı oldu.",
  "Balkanlar politikası gerçekten de çok stratejikmiş.",
  "Hocam yoklama ne zaman açılacak?",
  "Netler uçuşa geçti resmen 😂",
  "Tarih dersini ilk defa bu kadar çok sevdim!"
];

const MOCK_NAMES = [
  "Ayşe", "Mehmet", "Zeynep", "Burak", "Selin", "Mustafa", "Elif", "Kaan", "Gökhan", "Derya"
];

export default function StudentLiveLessonsPage() {
  const addXP = useProgressionStore((state) => state.addXP);
  
  // App States
  const [inLiveRoom, setInLiveRoom] = useState(false);
  const [attendanceTaken, setAttendanceTaken] = useState(false);
  const [showAttendancePrompt, setShowAttendancePrompt] = useState(true);
  const [chatMessages, setChatMessages] = useState<any[]>([
    { user: "Moderator Canan", text: "Canlı sınıfa hoş geldiniz arkadaşlar. Ders birazdan başlıyor!", isMod: true },
    { user: "Fatih", text: "Selamlar hocam iyi dersler.", isMod: false }
  ]);
  const [myMessage, setMyMessage] = useState("");
  const [newQuestion, setNewQuestion] = useState("");
  const [askedQuestions, setAskedQuestions] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"chat" | "question">("chat");

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto Scroll Chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Simulated live chat message stream
  useEffect(() => {
    if (!inLiveRoom) return;

    const interval = setInterval(() => {
      const randomText = MOCK_CHAT_POOL[Math.floor(Math.random() * MOCK_CHAT_POOL.length)];
      const randomName = MOCK_NAMES[Math.floor(Math.random() * MOCK_NAMES.length)];
      setChatMessages(prev => [
        ...prev,
        { user: `${randomName} (Öğrenci)`, text: randomText, isMod: false }
      ]);
    }, 4000);

    return () => clearInterval(interval);
  }, [inLiveRoom]);

  const handleSendMessage = () => {
    if (!myMessage.trim()) return;
    setChatMessages(prev => [
      ...prev,
      { user: "Sen (Akıncı)", text: myMessage, isMe: true }
    ]);
    setMyMessage("");
  };

  const handleAskQuestion = () => {
    if (!newQuestion.trim()) return;
    setAskedQuestions(prev => [...prev, newQuestion]);
    setNewQuestion("");
    alert("Sorunuz öğretmenin soru sırasına eklendi!");
  };

  const handleJoinAttendance = () => {
    setAttendanceTaken(true);
    setShowAttendancePrompt(false);
    addXP(100);
    alert("Yoklamaya başarıyla katıldınız! Tebrikler +100 XP kazandınız!");
  };

  return (
    <AccessGate requiredEntitlement="live_lesson">
      <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth bg-[#050814]">
        {/* Background radial glow */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[180px] opacity-15 pointer-events-none bg-rose-500" />
        
        <TopHeader role="student" />

        {/* Main Container */}
        <div className="max-w-7xl mx-auto w-full p-4 md:p-12 flex flex-col gap-10 pb-32 relative z-10">
          
          {/* NORMAL VIEW: Live Lessons List */}
          {!inLiveRoom ? (
            <>
              {/* Header */}
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-rose-500/20 flex items-center justify-center border border-rose-500/50 shadow-[0_0_15px_rgba(244,63,94,0.3)]">
                  <Video className="w-6 h-6 text-rose-400" />
                </div>
                <div>
                  <h1 className="text-3xl font-black text-white uppercase tracking-wider">Canlı Dersler</h1>
                  <p className="text-slate-400 text-sm">Etkin sınıflara katıl, chat üzerinden hocana soru sor ve yoklama XP'lerini topla.</p>
                </div>
              </div>

              {/* Active Live Lesson Prominent Card */}
              <div className="bg-gradient-to-br from-slate-900/90 to-slate-950/90 border border-rose-500/30 rounded-3xl p-8 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-rose-500/20 transition-all duration-500" />
                
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 relative z-10">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-[10px] font-black bg-rose-500/20 text-rose-400 border border-rose-500/30 px-3.5 py-1.5 rounded-full tracking-widest uppercase flex items-center gap-1.5 animate-pulse">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" /> ŞU AN YAYINDA
                      </span>
                      <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                        <Users className="w-4 h-4 text-rose-400" /> 142 Öğrenci İzliyor
                      </span>
                    </div>

                    <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-wide leading-tight mb-2">
                      YKS Tarih - Osmanlı Kültür ve Uygarlığı (Hızlı Tekrar)
                    </h2>
                    <p className="text-slate-400 text-sm font-semibold max-w-2xl leading-relaxed mb-6">
                      Osmanlı İmparatorluğu'nda ordu sistemi, toprak yönetimi (tımar) ve saray teşkilatı üzerine çıkması kesin soru çözümlü canlı yayın.
                    </p>

                    <div className="flex items-center gap-4 bg-slate-950/60 p-4 rounded-2xl border border-white/5 max-w-sm">
                      <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center border border-white/5 text-slate-400">
                        👨‍🏫
                      </div>
                      <div>
                        <span className="block font-bold text-slate-300 text-xs">Yayıncı Eğitmen</span>
                        <span className="block font-black text-white text-sm">Kemal Gözcü Hoca</span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 w-full md:w-auto">
                    <Button 
                      onClick={() => setInLiveRoom(true)}
                      size="lg" 
                      className="w-full md:w-auto px-12 py-6 text-base font-black uppercase tracking-widest bg-rose-600 hover:bg-rose-700 text-white rounded-2xl shadow-xl shadow-rose-600/25 active:scale-95 transition-transform"
                    >
                      Yayına Katıl <Play className="w-5 h-5 ml-2 fill-current" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Attendance Rewards Alert */}
              <div className="bg-emerald-500/10 border border-emerald-500/20 p-5 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4 text-left">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30 text-emerald-400 shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-emerald-400 text-sm uppercase tracking-wider">Yoklama Ödüllendirmesi</h4>
                    <p className="text-xs text-slate-400 mt-0.5 font-semibold">Canlı yayına katılarak yoklama butonuna tıkla, anında +100 XP ödülünü kap!</p>
                  </div>
                </div>
                <span className="text-xs font-black text-emerald-400 uppercase tracking-widest bg-emerald-500/5 px-3 py-1.5 rounded-lg border border-emerald-500/10">Aktif Durumda</span>
              </div>

              {/* Replay Videos Grid */}
              <div>
                <h3 className="text-xl font-black uppercase tracking-wider text-white mb-6 flex items-center gap-2">
                  <Video className="w-5 h-5 text-slate-400" /> Canlı Yayın Tekrarları (Replays)
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {PAST_REPLAYS.map(rep => (
                    <div key={rep.id} className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 hover:border-white/10 transition-all flex flex-col justify-between group">
                      <div>
                        <div className="flex justify-between items-center mb-4">
                          <span className="text-[10px] font-black text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded uppercase tracking-wider">REPLAY</span>
                          <span className="text-[10px] font-bold text-slate-500 font-mono">{rep.date}</span>
                        </div>
                        <h4 className="font-bold text-slate-200 text-sm leading-snug group-hover:text-white mb-2">{rep.title}</h4>
                        <span className="text-[10px] text-slate-500 font-bold block mb-6">{rep.instructor}</span>
                      </div>

                      <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-auto">
                        <div className="flex items-center gap-1 text-[10px] text-slate-500 font-mono">
                          <Clock className="w-3.5 h-3.5" /> {rep.duration}
                        </div>
                        <button 
                          onClick={() => alert(`${rep.title} kaydı oynatılıyor...`)}
                          className="text-xs font-black text-cyan-400 group-hover:text-cyan-300 uppercase tracking-widest flex items-center gap-1 cursor-pointer"
                        >
                          İzle <Play className="w-3 h-3 fill-current" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            /* ROOM VIEW: Dynamic Interactive Live Classroom */
            <div className="flex flex-col gap-6">
              
              {/* Room Navigation Header */}
              <div className="flex justify-between items-center bg-slate-950/60 p-4 border border-white/5 rounded-2xl">
                <button 
                  onClick={() => setInLiveRoom(false)}
                  className="flex items-center gap-2 text-xs font-black text-slate-400 hover:text-white uppercase tracking-widest transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Sınıftan Ayrıl
                </button>
                
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider">CANLI SINIF - KEMAL GÖZCÜ HOCA</span>
                </div>
              </div>

              {/* Attendance Action Bar if available */}
              {showAttendancePrompt && (
                <div className="bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 p-5 rounded-3xl flex items-center justify-between shadow-lg shadow-emerald-500/5">
                  <div className="flex items-center gap-3.5">
                    <UserCheck className="w-6 h-6 text-emerald-400 animate-bounce" />
                    <div>
                      <h4 className="font-extrabold text-emerald-400 text-sm uppercase tracking-wider">Yoklama Açıldı!</h4>
                      <p className="text-xs text-slate-400 mt-0.5">Yoklamaya katılarak yayında aktif olduğunu doğrula ve 100 XP topla!</p>
                    </div>
                  </div>
                  <Button 
                    onClick={handleJoinAttendance}
                    className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black px-6 py-2.5 text-xs rounded-xl"
                  >
                    Yoklamaya Katıl (+100 XP)
                  </Button>
                </div>
              )}

              {/* Classroom Interface Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Video Stream Container */}
                <div className="lg:col-span-2 relative aspect-video bg-black rounded-3xl border border-white/10 overflow-hidden shadow-2xl flex flex-col justify-between">
                  
                  {/* Streaming Placeholder Layout */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-slate-950 to-slate-900 z-0">
                    <span className="w-16 h-16 rounded-full bg-rose-500/10 border-2 border-rose-500 border-dashed animate-spin mb-4 flex items-center justify-center text-rose-500">
                      <Video className="w-6 h-6 animate-pulse" />
                    </span>
                    <span className="text-sm font-black text-white uppercase tracking-widest">Canlı Görüntü Akışı</span>
                    <span className="text-xs text-slate-500 font-semibold mt-1 font-mono">1080p Ultra-Low Latency RTMP</span>
                  </div>

                  {/* Stream Top overlay HUD */}
                  <div className="relative p-4 bg-gradient-to-b from-black/80 to-transparent flex justify-between items-center z-10">
                    <span className="text-[10px] font-black bg-rose-500/20 text-rose-400 border border-rose-500/30 px-3 py-1 rounded-full tracking-widest">KEMAL GÖZCÜ HOCA</span>
                    <span className="text-xs font-bold text-slate-300 font-mono">Ders Süresi: 34:12</span>
                  </div>

                  {/* Stream Bottom Controls */}
                  <div className="relative p-4 bg-gradient-to-t from-black/80 to-transparent flex justify-between items-center z-10">
                    <div className="flex gap-4">
                      <button className="text-slate-400 hover:text-white transition-colors"><Volume2 className="w-5 h-5" /></button>
                    </div>
                    <button className="text-slate-400 hover:text-white transition-colors"><Maximize className="w-5 h-5" /></button>
                  </div>

                </div>

                {/* Chat & Question QA Container */}
                <div className="bg-[#0b0f24] border border-white/5 rounded-3xl overflow-hidden shadow-2xl h-[420px] flex flex-col">
                  
                  {/* Room Tabs */}
                  <div className="grid grid-cols-2 border-b border-white/5 text-center text-xs font-bold shrink-0">
                    <button 
                      onClick={() => setActiveTab("chat")}
                      className={`py-4 cursor-pointer transition-all uppercase tracking-wider ${
                        activeTab === 'chat' ? 'bg-rose-500/10 border-b-2 border-rose-500 text-rose-400' : 'text-slate-500 hover:bg-white/5'
                      }`}
                    >
                      Canlı Sohbet
                    </button>
                    <button 
                      onClick={() => setActiveTab("question")}
                      className={`py-4 cursor-pointer transition-all uppercase tracking-wider ${
                        activeTab === 'question' ? 'bg-rose-500/10 border-b-2 border-rose-500 text-rose-400' : 'text-slate-500 hover:bg-white/5'
                      }`}
                    >
                      Hocaya Sor ({askedQuestions.length})
                    </button>
                  </div>

                  {/* Tab 1: Live Chat Logs */}
                  {activeTab === 'chat' ? (
                    <>
                      <div className="flex-1 p-5 overflow-y-auto space-y-4">
                        {chatMessages.map((msg, i) => (
                          <div key={i} className="text-xs font-semibold leading-relaxed">
                            <span className={`font-black uppercase tracking-wider block mb-0.5 ${
                              msg.isMe ? 'text-cyan-400' : msg.isMod ? 'text-rose-400' : 'text-slate-400'
                            }`}>
                              {msg.user}
                            </span>
                            <span className="text-slate-300 font-medium">{msg.text}</span>
                          </div>
                        ))}
                        <div ref={chatEndRef} />
                      </div>

                      <div className="p-4 border-t border-white/5 flex gap-2 shrink-0 bg-slate-950/40">
                        <input 
                          type="text"
                          placeholder="Sohbete katılın..."
                          value={myMessage}
                          onChange={(e) => setMyMessage(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                          className="flex-1 bg-slate-950 border border-white/5 px-4 py-2.5 rounded-xl text-xs focus:outline-none"
                        />
                        <Button size="sm" onClick={handleSendMessage} className="bg-rose-600 hover:bg-rose-700">
                          <Send className="w-4 h-4" />
                        </Button>
                      </div>
                    </>
                  ) : (
                    /* Tab 2: Question Submission Queue */
                    <>
                      <div className="flex-1 p-5 overflow-y-auto space-y-4">
                        <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-start gap-2.5 text-[11px] leading-relaxed text-indigo-400">
                          <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                          <span>Buraya yazdığınız sorular ders esnasında doğrudan hocanın ekranına soru havuzu olarak aktarılır.</span>
                        </div>

                        {askedQuestions.length > 0 && (
                          <div className="space-y-2">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Soru Kuyruğum</span>
                            {askedQuestions.map((q, idx) => (
                              <div key={idx} className="p-3 bg-slate-950 border border-white/5 rounded-xl text-xs font-medium text-slate-300">
                                {q}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="p-4 border-t border-white/5 flex gap-2 shrink-0 bg-slate-950/40">
                        <input 
                          type="text"
                          placeholder="Hocaya doğrudan bir soru iletin..."
                          value={newQuestion}
                          onChange={(e) => setNewQuestion(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleAskQuestion()}
                          className="flex-1 bg-slate-950 border border-white/5 px-4 py-2.5 rounded-xl text-xs focus:outline-none"
                        />
                        <Button size="sm" onClick={handleAskQuestion} className="bg-rose-600 hover:bg-rose-700">
                          Sor
                        </Button>
                      </div>
                    </>
                  )}

                </div>

              </div>

            </div>
          )}

        </div>
      </main>
    </AccessGate>
  );

}
