"use client";

import { Target, Clock, Zap, CheckCircle2, Play, Medal, ShieldCheck, Sparkles, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TopHeader } from "@/components/layout/TopHeader";
import { useProgressionStore } from "@/features/progression";
import { useLeaderboard, useRegions, MapSection, Leaderboard } from "@/features/dashboard";

export default function StudentDashboard() {
  const quests = useProgressionStore((state) => state.quests);
  const unlockedRegions = useProgressionStore((state) => state.unlockedRegions);
  const fullName = useProgressionStore((state) => state.fullName);
  const subscriptionPlanName = useProgressionStore((state) => state.subscriptionPlanName);
  const subscriptionExpiresAt = useProgressionStore((state) => state.subscriptionExpiresAt);


  // Data from React Query Hooks
  const { data: dbLeaderboard = [] } = useLeaderboard();
  const { data: dbRegions = [] } = useRegions();

  // Demo Data for Map (Fallback)
  const defaultRegions = [
    {
      id: "r1",
      name: "Söğüt & Domaniç",
      status: unlockedRegions.includes("r1") ? "completed" : "locked",
      nodes: [
        { id: 1, title: "Çadır Kurulumu", type: "battle", status: "completed", stars: 3 },
        { id: 2, title: "Tekfur Baskını", type: "quiz", status: "completed", stars: 3 },
        { id: 3, title: "Kayı Boyu", type: "boss", status: "completed", stars: 3 },
      ]
    },
    {
      id: "r2",
      name: "Anadolu'nun Fethi",
      status: unlockedRegions.includes("r2") ? "active" : "locked",
      nodes: [
        { id: 4, title: "Bursa Kuşatması", type: "battle", status: "completed", stars: 2 },
        { id: 5, title: "İznik'in Alınması", type: "event", status: "current", stars: 0 },
        { id: 6, title: "Edirne'nin Fethi", type: "boss", status: "locked", stars: 0 },
      ]
    },
    {
      id: "r3",
      name: "İstanbul'un Fethi",
      status: unlockedRegions.includes("r3") ? "active" : "locked",
      unlockXp: 15000,
      nodes: [
        { id: 7, title: "Rumeli Hisarı", type: "battle", status: "locked", stars: 0 },
        { id: 8, title: "Şahi Topları", type: "quiz", status: "locked", stars: 0 },
        { id: 9, title: "Konstantiniyye", type: "boss", status: "locked", stars: 0 },
      ]
    }
  ];

  const defaultLeaderboard = [
    { rank: 1, name: "Alparslan", xp: 12450, isMe: false },
    { rank: 2, name: "Metehan", xp: 11200, isMe: false },
    { rank: 3, name: "Sen (Akıncı)", xp: 10840, isMe: true },
    { rank: 4, name: "Fatih", xp: 9500, isMe: false },
  ];

  const regions = dbRegions.length > 0 ? dbRegions : defaultRegions;
  const leaderboard = dbLeaderboard.length > 0 ? dbLeaderboard : defaultLeaderboard;

  const badges = [
    { id: 1, name: "İlk Kan", icon: "🩸", unlocked: true },
    { id: 2, name: "Bilgin", icon: "📜", unlocked: true },
    { id: 3, name: "Yenilmez", icon: "🛡️", unlocked: false },
  ];

  const isExpired = subscriptionExpiresAt ? new Date(subscriptionExpiresAt) < new Date() : false;

  return (
    <>
      <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth scrollbar-hide">
        <TopHeader role="student" />

        <div className="max-w-7xl mx-auto w-full p-4 md:p-12 flex flex-col gap-8 pb-32">
          
          {isExpired && (
            <div className="w-full relative overflow-hidden rounded-3xl border border-red-500/30 bg-gradient-to-r from-red-950/60 via-red-900/40 to-red-950/60 p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-[0_0_30px_rgba(239,68,68,0.2)] animate-pulse">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-red-500/10 via-transparent to-transparent pointer-events-none" />
              
              <div className="flex items-center gap-4 relative z-10">
                <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-450 shrink-0 shadow-[0_0_20px_rgba(239,68,68,0.25)]">
                  <ShieldAlert className="w-8 h-8 text-red-500" />
                </div>
                <div>
                  <h2 className="text-lg md:text-xl font-black text-white uppercase tracking-wider">
                    ABONELİK PAKETİNİZİN SÜRESİ DOLDU! ⚠️
                  </h2>
                  <p className="text-sm text-slate-400 mt-1 max-w-xl">
                    1 yıllık <span className="text-red-400 font-bold">{subscriptionPlanName}</span> paketinizin süresi sona ermiştir. Premium eğitim içeriklerine, canlı derslere ve yapay zeka gelişim analizlerine erişiminiz dondurulmuştur.
                  </p>
                </div>
              </div>

              <Link href="/ogrenci/abonelik" className="relative z-10 shrink-0 w-full md:w-auto">
                <button className="w-full bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-black uppercase tracking-widest text-xs px-6 py-4 rounded-xl shadow-[0_0_20px_rgba(239,68,68,0.3)] transition-all cursor-pointer">
                  Aboneliğini Yenile
                </button>
              </Link>
            </div>
          )}

          <div className="flex flex-col xl:flex-row gap-10">
            
            {/* LEFT/MAIN COLUMN */}
            <div className="flex-1 flex flex-col gap-10">
              
              {/* Hero Welcome & Subscription Banner */}
              <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-slate-950 via-slate-900/60 to-slate-950 p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-500/10 via-transparent to-transparent pointer-events-none" />
                
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0 shadow-[0_0_20px_rgba(99,102,241,0.2)]">
                    <ShieldCheck className="w-8 h-8" />
                  </div>
                  <div>
                    <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-wider flex items-center gap-2">
                      Hoş Geldin, {fullName}! <span className="animate-bounce">⚔️</span>
                    </h2>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-xs text-slate-500 font-bold">Aktif Kahraman Paketi:</span>
                      <span className="flex items-center gap-1 text-xs font-black text-indigo-300 bg-indigo-500/10 border border-indigo-500/30 px-3 py-1 rounded-full uppercase tracking-wider shadow-[0_0_15px_rgba(99,102,241,0.15)]">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-300" /> {subscriptionPlanName}
                      </span>
                    </div>
                  </div>
                </div>

                <Link href="/ogrenci/abonelik" className="relative z-10 shrink-0 w-full md:w-auto">
                  <Button variant="outline" className="w-full border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/10 text-xs font-black uppercase tracking-widest px-6 py-3 rounded-xl">
                    Abonelik Detayları
                  </Button>
                </Link>
              </div>

              {/* Daily Quests Module */}
              <div className="bg-slate-900/40 backdrop-blur-md border border-white/5 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl" />
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 relative z-10">
                  <div>
                    <h3 className="text-xl md:text-2xl font-black uppercase tracking-wider flex items-center gap-3 text-white">
                      <Target className="w-6 h-6 text-emerald-400" /> Günün Görevleri
                    </h3>
                    <p className="text-sm text-slate-400 mt-1">Serini (Streak) uzatmak ve ekstra XP kazanmak için bu görevleri bugün tamamla!</p>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-950 px-4 py-2 rounded-xl border border-white/5">
                    <Clock className="w-4 h-4 text-slate-500" />
                    <span className="text-sm font-bold text-slate-300">Yenilenmeye: <span className="text-emerald-400">23:45</span></span>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 relative z-10">
                  {quests.map(quest => {
                    const percent = (quest.progress / quest.total) * 100;
                    return (
                      <div key={quest.id} className={`bg-[#0a0f1c] border ${quest.completed ? 'border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.15)]' : 'border-white/5'} rounded-2xl p-5 flex flex-col justify-between transition-all group hover:scale-[1.02]`}>
                        <div className="flex justify-between items-start mb-6">
                          <span className={`font-bold text-sm leading-tight ${quest.completed ? 'text-emerald-400' : 'text-slate-200'}`}>{quest.title}</span>
                          <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center border border-white/5 shrink-0">
                            {quest.completed ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : <Zap className="w-5 h-5 text-amber-400" />}
                          </div>
                        </div>
                        
                        <div className="mt-auto">
                          <div className="flex justify-between items-end mb-2">
                             <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">İlerleme: {quest.progress}/{quest.total}</span>
                             <span className="text-xs font-black text-cyan-400">+{quest.rewardXP} XP</span>
                          </div>
                          <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full transition-all duration-1000 ${quest.completed ? 'bg-emerald-500' : 'bg-gradient-to-r from-cyan-500 to-indigo-500'}`} style={{ width: `${percent}%` }} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Hero: Continue Card */}
              <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-slate-800/80 to-slate-900/90 shadow-2xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6 group">
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl" />
                
                <div className="z-10 flex flex-col items-start gap-2">
                  <span className="text-cyan-400 font-bold tracking-widest uppercase text-xs">Sıradaki Görev</span>
                  <h2 className="text-3xl font-black text-white uppercase tracking-wider">Edirne'nin Alınması</h2>
                  <p className="text-slate-400 max-w-md mt-2">Balkanlara açılan kapı! Osmanlı'nın yeni başkentini fethetmek için taktiksel bilginizi sınayın.</p>
                </div>
                
                <Link href="/ogrenci/savas" className="z-10 shrink-0 w-full sm:w-auto">
                  <Button size="lg" className="w-full px-10 py-5 text-lg rounded-2xl group-hover:scale-105 transition-transform shadow-cyan-500/20">
                    <Play className="w-6 h-6 mr-2 fill-current" /> SAVAŞA GİR
                  </Button>
                </Link>
              </div>

              {/* Saga Campaign Map component */}
              <MapSection regions={regions} />
            </div>
            
            {/* RIGHT COLUMN: Widgets */}
            <div className="w-full xl:w-96 flex flex-col gap-6">
              
              {/* Leaderboard component */}
              <Leaderboard leaderboard={leaderboard} />

              {/* Badges component */}
              <Card padding="md">
                <h3 className="text-lg font-bold uppercase tracking-wider flex items-center gap-2 mb-6 text-white">
                  <Medal className="w-5 h-5 text-indigo-400" /> Başarımlar
                </h3>
                
                <div className="grid grid-cols-3 gap-4">
                  {badges.map(badge => (
                    <div key={badge.id} className={`flex flex-col items-center justify-center p-3 rounded-2xl border ${badge.unlocked ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-slate-900/50 border-white/5 opacity-50 grayscale'}`}>
                      <span className="text-3xl mb-2 drop-shadow-lg">{badge.icon}</span>
                      <span className="text-[10px] font-bold text-center text-slate-300 uppercase">{badge.name}</span>
                    </div>
                  ))}
                </div>
              </Card>

            </div>
          </div>
        </div>
      </main>
    </>
  );
}
