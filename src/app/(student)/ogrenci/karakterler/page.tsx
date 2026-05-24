"use client";

import { useState } from "react";
import { Shield, Map, Trophy, Settings, User, Lock, Star, ChevronRight, Swords, Sparkles, Flame } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { useProgressionStore } from "@/features/progression";

// Mock Data
const characters = [
  { 
    id: "mete", 
    name: "Mete Han", 
    title: "Büyük Hun İmparatoru",
    rarity: "Destansı", 
    unlocked: true, 
    level: 12, 
    xp: 8500, 
    maxXp: 10000,
    power: 1850,
    description: "Hızlı taarruz ve süvari komutanı. Düşmanı şaşırtarak ekstra tur kazandırır.",
    skills: [
      { id: "s1", name: "Islıklı Ok", unlocked: true, type: "Aktif" },
      { id: "s2", name: "Turan Taktiği", unlocked: true, type: "Pasif" },
      { id: "s3", name: "Kurtların Yürüyüşü", unlocked: false, type: "Ulti" },
    ],
    color: "from-indigo-600 to-purple-800",
    shadow: "shadow-purple-500/50",
    borderColor: "border-purple-400/50"
  },
  { 
    id: "alparslan", 
    name: "Sultan Alparslan", 
    title: "Selçuklu Aslanı",
    rarity: "Destansı", 
    unlocked: true, 
    level: 8, 
    xp: 3200, 
    maxXp: 5000,
    power: 2100,
    description: "Meydan muharebelerinin ustası. Birebir savaşlarda kritik vuruş şansı sağlar.",
    skills: [
      { id: "s1", name: "Malazgirt Ruhu", unlocked: true, type: "Aktif" },
      { id: "s2", name: "Hilal Taktiği", unlocked: false, type: "Pasif" },
    ],
    color: "from-blue-600 to-cyan-800",
    shadow: "shadow-cyan-500/50",
    borderColor: "border-cyan-400/50"
  },
  { 
    id: "fatih", 
    name: "Fatih Sultan Mehmet", 
    title: "İstanbul'un Fatihi",
    rarity: "Efsanevi", 
    unlocked: false, 
    level: 1, 
    xp: 0, 
    maxXp: 1000,
    power: 2450,
    description: "Kuşatma ve teknoloji ustası. Savaşlarda topların gücünü ikiye katlar.",
    skills: [
      { id: "s1", name: "Şahi Topu", unlocked: false, type: "Aktif" },
      { id: "s2", name: "Stratejik Deha", unlocked: false, type: "Pasif" },
      { id: "s3", name: "Gemileri Karadan Yürüt", unlocked: false, type: "Ulti" },
    ],
    color: "from-amber-500 to-red-700",
    shadow: "shadow-amber-500/50",
    borderColor: "border-amber-400/50"
  },
  { 
    id: "yavuz", 
    name: "Yavuz Sultan Selim", 
    title: "Çöl Aslanı",
    rarity: "Efsanevi", 
    unlocked: false, 
    level: 1, 
    xp: 0, 
    maxXp: 1000,
    power: 3000,
    description: "Korkusuz ve sert komutan. Saldırı gücünü devasa oranda artırır.",
    skills: [
      { id: "s1", name: "Çöl Fırtınası", unlocked: false, type: "Aktif" },
      { id: "s2", name: "Korku Salan", unlocked: false, type: "Pasif" },
      { id: "s3", name: "Sina Geçişi", unlocked: false, type: "Ulti" },
    ],
    color: "from-orange-600 to-red-900",
    shadow: "shadow-orange-500/50",
    borderColor: "border-orange-400/50"
  },
  { 
    id: "kanuni", 
    name: "Kanuni Sultan Süleyman", 
    title: "Muhteşem Süleyman",
    rarity: "Efsanevi", 
    unlocked: false, 
    level: 1, 
    xp: 0, 
    maxXp: 1000,
    power: 2800,
    description: "Adalet ve ihtişam sembolü. Savunmayı güçlendirir ve ganimeti artırır.",
    skills: [
      { id: "s1", name: "Adalet Kılıcı", unlocked: false, type: "Aktif" },
      { id: "s2", name: "Muhteşem Çağ", unlocked: false, type: "Pasif" },
      { id: "s3", name: "Viyana Kapıları", unlocked: false, type: "Ulti" },
    ],
    color: "from-emerald-600 to-teal-900",
    shadow: "shadow-emerald-500/50",
    borderColor: "border-emerald-400/50"
  }
];

export default function CharactersPage() {
  const level = useProgressionStore((state) => state.level);
  
  // Scale characters based on user level
  const scaledCharacters = characters.map(char => ({
    ...char,
    power: char.unlocked ? char.power + (level * 50) : char.power
  }));

  const [selectedChar, setSelectedChar] = useState(scaledCharacters[0]);

  return (
    <>
      {/* Main Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <div className="absolute top-0 right-0 w-full h-96 bg-gradient-to-b from-amber-500/5 to-transparent pointer-events-none" />
        
        <header className="h-24 border-b border-white/5 bg-[#0a0f1c]/60 backdrop-blur-xl flex items-center px-8 z-10 shrink-0">
          <h1 className="text-2xl md:text-3xl font-black tracking-widest text-white uppercase flex items-center gap-3">
            <Swords className="w-8 h-8 text-amber-500" /> Kışla & Kahramanlar
          </h1>
        </header>

        <div className="flex-1 flex flex-col xl:flex-row overflow-hidden">
          
          {/* Left: Character Roster (Scrollable) */}
          <div className="w-full xl:w-5/12 border-r border-white/5 p-6 overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-slate-300 uppercase tracking-widest">Kahramanların</h2>
              <span className="text-xs font-bold bg-amber-500/20 text-amber-400 px-3 py-1 rounded-full border border-amber-500/30">
                2 / 5 AÇIK
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-4">
              {scaledCharacters.map(char => (
                <button
                  key={char.id}
                  onClick={() => setSelectedChar(char)}
                  className={`relative overflow-hidden rounded-2xl border transition-all text-left group ${
                    selectedChar.id === char.id 
                      ? `border-amber-400 bg-slate-800/80 shadow-[0_0_20px_rgba(251,191,36,0.15)] scale-[1.02]` 
                      : 'border-white/10 bg-slate-900/50 hover:border-white/30 hover:bg-slate-800/50'
                  } ${!char.unlocked && 'grayscale opacity-70 hover:grayscale-0 hover:opacity-100'}`}
                >
                  <div className={`absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b ${char.color}`} />
                  
                  <div className="p-4 pl-6 flex items-center gap-4">
                    <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${char.color} flex items-center justify-center shadow-lg ${char.shadow} shrink-0 border border-white/20`}>
                      <span className="text-2xl font-black text-white">{char.name.charAt(0)}</span>
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-white text-lg">{char.name}</h3>
                        {!char.unlocked && <Lock className="w-4 h-4 text-slate-500" />}
                      </div>
                      <p className="text-xs text-amber-400 font-semibold uppercase tracking-widest mb-2">{char.title}</p>
                      
                      {char.unlocked ? (
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-white/5">SV. {char.level}</span>
                          <span className="text-xs font-bold text-slate-400 flex items-center gap-1"><Flame className="w-3 h-3 text-orange-500" /> {char.power} GÜÇ</span>
                        </div>
                      ) : (
                        <span className="text-xs font-bold text-slate-500">Sınavlarla Kilidini Aç</span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Right: Character Detail & Skill Tree */}
          <div className="flex-1 overflow-y-auto bg-slate-900/20 p-6 md:p-10 relative">
            {/* Epic Background Blob */}
            <div className={`absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[150px] opacity-20 pointer-events-none bg-gradient-to-br ${selectedChar.color}`} />
            
            <div className="max-w-3xl mx-auto relative z-10">
              
              {/* Top Detail Card */}
              <div className="flex flex-col md:flex-row gap-8 items-start bg-slate-800/40 border border-white/10 p-8 rounded-3xl backdrop-blur-xl mb-10 shadow-2xl">
                {/* Big Epic Portrait Placeholder */}
                <div className={`w-40 h-40 md:w-56 md:h-56 rounded-2xl bg-gradient-to-br ${selectedChar.color} p-1 shrink-0 shadow-2xl ${selectedChar.shadow} relative group`}>
                  <div className="w-full h-full bg-[#0a0f1c] rounded-xl flex items-center justify-center overflow-hidden relative">
                    {/* Inner glowing core */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${selectedChar.color} opacity-40 group-hover:opacity-60 transition-opacity duration-500`} />
                    <span className="text-6xl font-black text-white mix-blend-overlay z-10">{selectedChar.name.charAt(0)}</span>
                  </div>
                  
                  {/* Rarity Tag */}
                  <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-[#0a0f1c] border border-amber-500/50 rounded-full flex items-center gap-2 shadow-[0_0_15px_rgba(251,191,36,0.3)]">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">{selectedChar.rarity}</span>
                  </div>
                </div>

                <div className="flex-1 flex flex-col justify-center">
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-3xl md:text-4xl font-black text-white uppercase">{selectedChar.name}</h2>
                    {!selectedChar.unlocked && <Lock className="w-6 h-6 text-slate-500" />}
                  </div>
                  <h3 className="text-amber-400 font-bold uppercase tracking-widest mb-4">{selectedChar.title}</h3>
                  <p className="text-slate-400 leading-relaxed mb-6">{selectedChar.description}</p>
                  
                  {selectedChar.unlocked ? (
                    <div className="space-y-4 bg-slate-900/50 p-4 rounded-2xl border border-white/5">
                      <div className="flex justify-between items-end mb-1">
                        <span className="text-sm font-bold text-slate-300 uppercase tracking-widest">Seviye {selectedChar.level}</span>
                        <span className="text-xs text-slate-500">{selectedChar.xp} / {selectedChar.maxXp} XP</span>
                      </div>
                      <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden border border-white/5">
                        <div className={`h-full bg-gradient-to-r ${selectedChar.color}`} style={{ width: `${(selectedChar.xp / selectedChar.maxXp) * 100}%` }} />
                      </div>
                      <div className="flex items-center gap-2 pt-2">
                        <Flame className="w-5 h-5 text-orange-500" />
                        <span className="text-sm font-bold text-white">Toplam Fetih Gücü: {selectedChar.power}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5 text-center flex flex-col items-center">
                      <Lock className="w-8 h-8 text-slate-500 mb-3" />
                      <h4 className="font-bold text-slate-300 mb-2">Bu Kahraman Henüz Kilitli</h4>
                      <p className="text-xs text-slate-500 mb-4">Soru çözerek ve yeni haritaları fethederek kilidini açabilirsin.</p>
                      <Button variant="secondary" size="sm">Gereksinimleri Gör</Button>
                    </div>
                  )}
                </div>
              </div>

              {/* Skill Tree */}
              <div>
                <h3 className="text-xl font-bold uppercase tracking-widest mb-6 flex items-center gap-3 text-white">
                  <Star className="w-6 h-6 text-amber-500" /> Yetenek Ağacı
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
                  {/* Connecting lines for desktop */}
                  <div className="hidden md:block absolute top-1/2 left-0 w-full h-1 bg-slate-800 -translate-y-1/2 z-0" />
                  
                  {selectedChar.skills.map((skill, index) => (
                    <div key={skill.id} className="relative z-10 flex flex-col items-center">
                      <div className={`w-20 h-20 rounded-full border-4 flex items-center justify-center mb-4 transition-all shadow-xl ${
                        skill.unlocked 
                          ? `bg-slate-800 ${selectedChar.borderColor} ${selectedChar.shadow}` 
                          : 'bg-slate-900 border-slate-800 opacity-50 grayscale'
                      }`}>
                        {skill.type === 'Aktif' && <Swords className={`w-8 h-8 ${skill.unlocked ? 'text-amber-400' : 'text-slate-500'}`} />}
                        {skill.type === 'Pasif' && <Shield className={`w-8 h-8 ${skill.unlocked ? 'text-amber-400' : 'text-slate-500'}`} />}
                        {skill.type === 'Ulti' && <Flame className={`w-8 h-8 ${skill.unlocked ? 'text-amber-400' : 'text-slate-500'}`} />}
                      </div>
                      <h4 className={`font-bold text-center mb-1 ${skill.unlocked ? 'text-white' : 'text-slate-500'}`}>{skill.name}</h4>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-slate-900 px-2 py-1 rounded-full">
                        {skill.type}
                      </span>
                      {!skill.unlocked && (
                        <span className="text-xs text-amber-500/70 mt-2 font-semibold">SV. {index * 5 + 5}'de Açılır</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      </main>
    </>
  );
}
