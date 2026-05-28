"use client";

import { TopHeader } from "@/components/layout/TopHeader";
import { Trophy, Clock, ArrowUp, ArrowDown, Minus, ShieldAlert, Sparkles, Medal } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

const defaultLeaderboardData = [
  { id: 1, name: "Sıralama Yükleniyor...", avatar: "...", xp: 0, isMe: false, trend: "same" },
];

export default function LeaguesPage() {
  const [leaderboardData, setLeaderboardData] = useState<any[]>(defaultLeaderboardData);
  const supabase = createClient();

  useEffect(() => {
    async function loadLeaderboard() {
      // 1. Oturum açan kullanıcıyı al
      const { data: { user } } = await supabase.auth.getUser();
      
      // 2. En yüksek XP'ye sahip ilk 15 kişiyi getir
      const { data: users, error } = await supabase
        .from('profiles')
        .select('id, full_name, xp')
        .order('xp', { ascending: false })
        .limit(15);
        
      if (!error && users) {
        const formatted = users.map((u, idx) => {
          const rank = idx + 1;
          const nameStr = u.full_name || 'İsimsiz Oyuncu';
          // Avatar harflerini türet (ilk iki kelimenin baş harfleri)
          const avatarLetters = nameStr.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();
          
          return {
            id: u.id,
            name: nameStr,
            avatar: avatarLetters,
            xp: u.xp || 0,
            isMe: user ? u.id === user.id : false,
            // Rastgele trend oku (gerçek sistemde eski sıralama ile karşılaştırılır)
            trend: rank <= 5 ? 'up' : rank >= 11 ? 'down' : 'same'
          };
        });
        setLeaderboardData(formatted);
      }
    }
    loadLeaderboard();
  }, [supabase]);
  
  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth bg-[#050505]">
      <TopHeader role="student" />

      <div className="max-w-4xl mx-auto w-full p-4 md:p-8 flex flex-col gap-8 pb-32">
        
        {/* League Hero Section */}
        <div className="flex flex-col items-center text-center mt-6">
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-amber-500 rounded-full blur-[50px] opacity-20 pointer-events-none" />
            <div className="w-32 h-32 md:w-40 md:h-40 relative z-10 flex items-center justify-center">
              <Trophy className="w-24 h-24 md:w-32 md:h-32 text-amber-400 drop-shadow-[0_0_30px_rgba(251,191,36,0.6)]" />
              <div className="absolute -bottom-4 bg-slate-900 border border-amber-500/50 text-amber-400 text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-xl">
                3. Hafta
              </div>
            </div>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-wider mb-2">Altın Lig</h1>
          
          <div className="flex items-center gap-2 bg-slate-900/80 backdrop-blur-xl border border-white/5 px-4 py-2 rounded-2xl mt-4">
            <Clock className="w-5 h-5 text-slate-400" />
            <span className="text-slate-300 font-medium">Ligin bitmesine: <span className="font-bold text-amber-400">2 Gün 14 Saat</span></span>
          </div>
        </div>

        {/* Leaderboard */}
        <div className="bg-slate-900/50 border border-white/5 rounded-3xl overflow-hidden mt-4 shadow-2xl relative">
          
          {/* List */}
          <div className="flex flex-col">
            {leaderboardData.map((user, idx) => {
              const rank = idx + 1;
              const isPromotion = rank <= 5;
              const isDemotion = rank >= 11;
              
              return (
                <div 
                  key={user.id} 
                  className={`flex items-center gap-4 p-4 border-b border-white/5 transition-all ${
                    user.isMe ? 'bg-slate-800/80 sticky top-0 bottom-0 z-20 shadow-[0_0_20px_rgba(0,0,0,0.5)]' : 'hover:bg-slate-800/30'
                  }`}
                >
                  <div className="w-8 text-center shrink-0">
                    <span className={`font-black text-lg ${
                      rank === 1 ? 'text-amber-400' : 
                      rank === 2 ? 'text-slate-300' : 
                      rank === 3 ? 'text-amber-700' : 
                      'text-slate-500'
                    }`}>
                      {rank}
                    </span>
                  </div>

                  <div className="shrink-0">
                    <Avatar fallbackInitials={user.avatar} size={user.isMe ? "md" : "sm"} />
                  </div>

                  <div className="flex-1 flex flex-col justify-center">
                    <span className={`font-bold text-base md:text-lg leading-none ${user.isMe ? 'text-white' : 'text-slate-200'}`}>
                      {user.name}
                    </span>
                    {user.isMe && (
                      <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest mt-1">Bu Sensin</span>
                    )}
                  </div>

                  <div className="text-right shrink-0">
                    <span className="font-black text-lg md:text-xl text-white">{user.xp.toLocaleString('tr-TR')}</span>
                    <span className="text-xs font-bold text-slate-500 ml-1">XP</span>
                  </div>

                  {/* Trend Indicator */}
                  <div className="w-8 flex items-center justify-center shrink-0">
                    {user.trend === "up" && <ArrowUp className="w-5 h-5 text-emerald-400" />}
                    {user.trend === "down" && <ArrowDown className="w-5 h-5 text-red-400" />}
                    {user.trend === "same" && <Minus className="w-5 h-5 text-slate-600" />}
                  </div>

                </div>
              );
            })}
          </div>

          {/* Overlays / Zone Indicators */}
          <div className="absolute top-[80px] bottom-0 left-0 w-1 bg-gradient-to-b from-emerald-500 to-emerald-500/0 h-[300px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-1 bg-gradient-to-t from-red-500 to-red-500/0 h-[300px] pointer-events-none" />

        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
            <span className="text-sm font-bold text-slate-400">Yükselme Hattı (İlk 5)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-slate-600" />
            <span className="text-sm font-bold text-slate-400">Güvenli Bölge</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
            <span className="text-sm font-bold text-slate-400">Düşme Hattı (Son 5)</span>
          </div>
        </div>

      </div>
    </main>
  );
}
