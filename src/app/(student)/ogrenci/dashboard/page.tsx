"use client";

import { useEffect, useState } from "react";
import { 
  Target, Clock, Zap, CheckCircle2, Play, Trophy, Star, Shield, 
  ArrowRight, Flame, BarChart3, BookOpen, AlertCircle, Sparkles, BrainCircuit, Bell
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TopHeader } from "@/components/layout/TopHeader";
import { useProgressionStore } from "@/features/progression";

export default function StudentDashboardPage() {
  const level = useProgressionStore((state) => state.level);
  const xp = useProgressionStore((state) => state.xp);
  const streak = useProgressionStore((state) => state.streak);
  const fullName = useProgressionStore((state) => state.fullName);
  const quests = useProgressionStore((state) => state.quests);

  const [studyTime, setStudyTime] = useState(75); // Minutes
  const [questionsSolved, setQuestionsSolved] = useState(48);
  const [videoWatched, setVideoWatched] = useState(90); // Minutes

  // Dynamic Live Lesson countdown
  const [timeLeft, setTimeLeft] = useState(450); // seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const nextLiveLesson = {
    title: "YKS Tarih - Osmanlı Kültür ve Uygarlığı",
    teacher: "Kemal Hoca",
    time: "20:30",
    isLive: timeLeft === 0
  };

  const weakTopics = [
    { name: "Problemler", rate: 42, count: 24, reason: "Oran-Orantı ve İşçi problemleri hataları" },
    { name: "Elektrik ve Manyetizma", rate: 55, count: 18, reason: "Manyetik akı formül karıştırma" }
  ];

  const dueRepetitions = [
    { id: 1, subject: "Matematik", topic: "Fonksiyon Grafikleri", dueTime: "Bugün", badge: "Kritik" },
    { id: 2, subject: "Tarih", topic: "II. Meşrutiyet Dönemi", dueTime: "Bugün", badge: "Normal" }
  ];

  // SVG Chart Mock Data
  const weeklyActivity = [
    { day: "Pzt", questions: 30, study: 40 },
    { day: "Sal", questions: 45, study: 60 },
    { day: "Çar", questions: 60, study: 90 },
    { day: "Per", questions: 25, study: 45 },
    { day: "Cum", questions: 50, study: 75 },
    { day: "Cmt", questions: 80, study: 120 },
    { day: "Paz", questions: 48, study: 75 }
  ];

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth scrollbar-hide bg-[#050814]">
      {/* Background Gradients */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full blur-[200px] opacity-15 pointer-events-none bg-gradient-to-br from-indigo-500 to-purple-600" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] rounded-full blur-[200px] opacity-15 pointer-events-none bg-gradient-to-br from-cyan-500 to-emerald-600" />

      <TopHeader role="student" />

      <div className="max-w-7xl mx-auto w-full p-4 md:p-12 flex flex-col gap-10 pb-32 z-10">
        
        {/* Welcome and Streak Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-slate-900/40 backdrop-blur-xl border border-white/5 p-6 rounded-3xl relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-32 h-full bg-gradient-to-l from-indigo-500/10 to-transparent pointer-events-none" />
          
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-indigo-500 p-[2px] shadow-lg shadow-indigo-500/20">
              <div className="w-full h-full bg-slate-950 rounded-2xl flex items-center justify-center">
                <span className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400">
                  {fullName ? fullName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'ST'}
                </span>
              </div>
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-wide">
                Selam, {fullName}! 👋
              </h1>
              <p className="text-sm text-slate-400 mt-1 flex items-center gap-1.5 font-medium">
                <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" /> Bugün harika bir gün. Hedeflerine odaklanmaya hazır mısın?
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="flex-1 md:flex-none flex items-center gap-3 bg-orange-500/10 border border-orange-500/20 px-5 py-3 rounded-2xl">
              <Flame className="w-6 h-6 text-orange-500 animate-bounce" />
              <div>
                <div className="text-xs text-orange-400 font-extrabold uppercase tracking-widest">Çalışma Serisi</div>
                <div className="text-lg font-black text-white">{streak} GÜN</div>
              </div>
            </div>
            <div className="flex-1 md:flex-none flex items-center gap-3 bg-cyan-500/10 border border-cyan-500/20 px-5 py-3 rounded-2xl">
              <Star className="w-6 h-6 text-cyan-400" />
              <div>
                <div className="text-xs text-cyan-400 font-extrabold uppercase tracking-widest">SEVİYE {level}</div>
                <div className="text-lg font-black text-white">{xp} XP</div>
              </div>
            </div>
          </div>
        </div>

        {/* Daily Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Stat 1: Study Time */}
          <div className="bg-[#0a0f24]/60 border border-white/5 p-6 rounded-3xl relative overflow-hidden group hover:border-cyan-500/30 transition-all">
            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-20 h-20 bg-cyan-500/10 rounded-full blur-xl group-hover:bg-cyan-500/20 transition-all" />
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shadow-lg shadow-cyan-500/5">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Günlük Süre</span>
                <span className="text-2xl font-black text-white">{studyTime} dk <span className="text-xs font-semibold text-slate-500">/ 120 dk</span></span>
              </div>
            </div>
            <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-white/5">
              <div className="h-full bg-cyan-500 rounded-full transition-all duration-1000" style={{ width: `${(studyTime/120)*100}%` }} />
            </div>
          </div>

          {/* Stat 2: Solved Questions */}
          <div className="bg-[#0a0f24]/60 border border-white/5 p-6 rounded-3xl relative overflow-hidden group hover:border-amber-500/30 transition-all">
            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-20 h-20 bg-amber-500/10 rounded-full blur-xl group-hover:bg-amber-500/20 transition-all" />
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shadow-lg shadow-amber-500/5">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Çözülen Soru</span>
                <span className="text-2xl font-black text-white">{questionsSolved} <span className="text-xs font-semibold text-slate-500">/ 100 Soru</span></span>
              </div>
            </div>
            <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-white/5">
              <div className="h-full bg-amber-500 rounded-full transition-all duration-1000" style={{ width: `${(questionsSolved/100)*100}%` }} />
            </div>
          </div>

          {/* Stat 3: Video Watch Time */}
          <div className="bg-[#0a0f24]/60 border border-white/5 p-6 rounded-3xl relative overflow-hidden group hover:border-indigo-500/30 transition-all">
            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-20 h-20 bg-indigo-500/10 rounded-full blur-xl group-hover:bg-indigo-500/20 transition-all" />
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shadow-lg shadow-indigo-500/5">
                <Play className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Video İzleme</span>
                <span className="text-2xl font-black text-white">{videoWatched} dk <span className="text-xs font-semibold text-slate-500">/ 180 dk</span></span>
              </div>
            </div>
            <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-white/5">
              <div className="h-full bg-indigo-500 rounded-full transition-all duration-1000" style={{ width: `${(videoWatched/180)*100}%` }} />
            </div>
          </div>

        </div>

        {/* Double Column Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* Left/Main Section */}
          <div className="lg:col-span-2 flex flex-col gap-10">
            
            {/* Daily Quests / Missions */}
            <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-8 relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl" />
              <div className="flex justify-between items-center mb-8 relative z-10">
                <div>
                  <h3 className="text-xl font-black uppercase tracking-wider flex items-center gap-3 text-white">
                    <Target className="w-6 h-6 text-emerald-400" /> Günlük Hedefler
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Bugün serini uzatmak ve ekstra XP kazanmak için bu görevleri tamamla!</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 relative z-10">
                {quests.map(quest => {
                  const percent = (quest.progress / quest.total) * 100;
                  return (
                    <div key={quest.id} className={`bg-[#060814] border ${quest.completed ? 'border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.1)]' : 'border-white/5'} rounded-2xl p-5 flex flex-col justify-between transition-all group hover:scale-[1.02]`}>
                      <div className="flex justify-between items-start mb-6">
                        <span className={`font-bold text-sm leading-tight ${quest.completed ? 'text-emerald-400' : 'text-slate-200'}`}>{quest.title}</span>
                        <div className="w-10 h-10 rounded-full bg-slate-900/80 flex items-center justify-center border border-white/5 shrink-0">
                          {quest.completed ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : <Zap className="w-5 h-5 text-amber-400" />}
                        </div>
                      </div>
                      
                      <div className="mt-auto">
                        <div className="flex justify-between items-end mb-2">
                           <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">İlerleme: {quest.progress}/{quest.total}</span>
                           <span className="text-xs font-black text-cyan-400">+{quest.rewardXP} XP</span>
                        </div>
                        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full transition-all duration-1000 ${quest.completed ? 'bg-emerald-500' : 'bg-gradient-to-r from-cyan-500 to-indigo-500'}`} style={{ width: `${percent}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Performance Graphic (Custom SVG Chart) */}
            <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-8 shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black uppercase tracking-wider flex items-center gap-3 text-white">
                  <BarChart3 className="w-6 h-6 text-indigo-400" /> Haftalık Çalışma Analizi
                </h3>
                <span className="text-xs text-slate-400 font-bold bg-slate-950 border border-white/5 px-3 py-1.5 rounded-xl">Son 7 Gün</span>
              </div>

              {/* Responsive SVG Chart */}
              <div className="w-full h-64 mt-4 relative">
                <svg className="w-full h-full" viewBox="0 0 500 220" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  <line x1="40" y1="20" x2="480" y2="20" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                  <line x1="40" y1="70" x2="480" y2="70" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                  <line x1="40" y1="120" x2="480" y2="120" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                  <line x1="40" y1="170" x2="480" y2="170" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />

                  {/* Chart Path: Study Time */}
                  <path
                    d={`M 40 ${170 - (weeklyActivity[0].study / 130) * 150} 
                       L 113 ${170 - (weeklyActivity[1].study / 130) * 150} 
                       L 186 ${170 - (weeklyActivity[2].study / 130) * 150} 
                       L 259 ${170 - (weeklyActivity[3].study / 130) * 150} 
                       L 332 ${170 - (weeklyActivity[4].study / 130) * 150} 
                       L 405 ${170 - (weeklyActivity[5].study / 130) * 150} 
                       L 478 ${170 - (weeklyActivity[6].study / 130) * 150}`}
                    fill="none"
                    stroke="url(#cyanGradient)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Chart Path: Questions */}
                  <path
                    d={`M 40 ${170 - (weeklyActivity[0].questions / 130) * 150} 
                       L 113 ${170 - (weeklyActivity[1].questions / 130) * 150} 
                       L 186 ${170 - (weeklyActivity[2].questions / 130) * 150} 
                       L 259 ${170 - (weeklyActivity[3].questions / 130) * 150} 
                       L 332 ${170 - (weeklyActivity[4].questions / 130) * 150} 
                       L 405 ${170 - (weeklyActivity[5].questions / 130) * 150} 
                       L 478 ${170 - (weeklyActivity[6].questions / 130) * 150}`}
                    fill="none"
                    stroke="url(#purpleGradient)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="4 4"
                  />

                  {/* Gradients */}
                  <defs>
                    <linearGradient id="cyanGradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#06b6d4" />
                      <stop offset="100%" stopColor="#10b981" />
                    </linearGradient>
                    <linearGradient id="purpleGradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#d946ef" />
                    </linearGradient>
                  </defs>
                </svg>

                {/* X Axis Labels */}
                <div className="flex justify-between px-6 pt-4 text-xs font-bold text-slate-500 uppercase tracking-widest">
                  {weeklyActivity.map((act, i) => <span key={i}>{act.day}</span>)}
                </div>
              </div>

              {/* Legends */}
              <div className="flex items-center gap-6 mt-6 justify-center">
                <div className="flex items-center gap-2">
                  <div className="w-3.5 h-3.5 rounded bg-cyan-500" />
                  <span className="text-xs font-bold text-slate-300">Çalışma Süresi (dk)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3.5 h-3.5 rounded border border-indigo-500 border-dashed" />
                  <span className="text-xs font-bold text-slate-300">Çözülen Soru</span>
                </div>
              </div>
            </div>

          </div>

          {/* Right Widgets Section */}
          <div className="flex flex-col gap-8">
            
            {/* Countdown / Live Lesson Module */}
            <div className="bg-[#0b0f24] border border-white/5 rounded-3xl p-6 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 -mr-10 -mt-10 w-32 h-32 bg-rose-500/10 rounded-full blur-2xl group-hover:bg-rose-500/20 transition-all" />
              
              <div className="flex justify-between items-center mb-6">
                <span className="text-xs font-black bg-rose-500/20 text-rose-400 px-3 py-1 rounded-full border border-rose-500/30 uppercase tracking-widest flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" /> CANLI YAYIN
                </span>
                <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {nextLiveLesson.time}
                </span>
              </div>
              
              <h4 className="font-extrabold text-white text-lg leading-tight uppercase mb-2">
                {nextLiveLesson.title}
              </h4>
              <p className="text-xs text-slate-400 mb-6 font-bold">{nextLiveLesson.teacher}</p>

              {/* Countdown Counter */}
              <div className="bg-slate-950 border border-white/5 rounded-2xl p-4 flex items-center justify-between mb-6">
                <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Başlamasına</span>
                <span className="text-xl font-black text-rose-400 glow-cyan-text font-mono">
                  {timeLeft > 0 ? formatTime(timeLeft) : "YAYINDA!"}
                </span>
              </div>

              <Link href="/ogrenci/canli-dersler" className="w-full">
                <Button size="lg" className="w-full py-4 text-xs font-black uppercase tracking-widest bg-rose-600 hover:bg-rose-700 text-white rounded-2xl shadow-lg shadow-rose-600/10 group-hover:scale-[1.02] transition-transform">
                  Canlı Derse Katıl <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>

            {/* Repetitions Queue Widget */}
            <Card padding="md" className="bg-[#0b0f24] border-white/5 flex flex-col shadow-2xl">
              <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6 flex items-center gap-2">
                <Target className="w-5 h-5 text-purple-400" /> Tekrar Edilecekler
              </h3>
              
              <div className="space-y-4 flex-1">
                {dueRepetitions.map(rep => (
                  <div key={rep.id} className="p-4 rounded-2xl bg-slate-950 border border-white/5 hover:border-purple-500/30 transition-all flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest block mb-1">
                        {rep.subject}
                      </span>
                      <span className="block font-bold text-slate-200 text-sm">{rep.topic}</span>
                    </div>
                    <span className={`text-[10px] font-extrabold px-2 py-1 rounded-md uppercase tracking-wider ${
                      rep.badge === 'Kritik' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                    }`}>
                      {rep.badge}
                    </span>
                  </div>
                ))}
              </div>

              <Link href="/ogrenci/tekrar-sistemi" className="mt-6 block text-center">
                <span className="text-xs font-black text-cyan-400 hover:text-cyan-300 uppercase tracking-widest flex items-center justify-center gap-1.5 cursor-pointer group">
                  Tüm Tekrarları Gör <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>
            </Card>

            {/* AI Focus Topics Suggestions */}
            <Card padding="md" className="bg-gradient-to-br from-indigo-500/10 to-purple-500/5 border border-indigo-500/20 relative overflow-hidden group">
              <div className="absolute top-0 right-0 -mr-6 -mt-6 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl" />
              <div className="flex items-center gap-2.5 mb-4 relative z-10">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
                  <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
                </div>
                <h3 className="font-extrabold text-indigo-400 uppercase tracking-widest text-xs">Yapay Zeka Analizi</h3>
              </div>
              
              <div className="space-y-4 relative z-10 mb-6">
                {weakTopics.map((topic, i) => (
                  <div key={i} className="border-l-2 border-indigo-500/50 pl-3">
                    <span className="block font-bold text-slate-200 text-xs uppercase tracking-wider mb-0.5">{topic.name}</span>
                    <span className="block text-[10px] text-slate-500 leading-relaxed font-bold">{topic.reason}</span>
                    <span className="inline-block mt-1 text-[10px] font-black text-indigo-400 uppercase tracking-widest">Başarı: %{topic.rate}</span>
                  </div>
                ))}
              </div>
              
              <Link href="/ogrenci/tekrar-sistemi" className="w-full relative z-10">
                <Button size="sm" className="w-full py-3.5 text-[10px] font-black uppercase tracking-widest bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-600/10">
                  AI Antrenmanı Başlat
                </Button>
              </Link>
            </Card>

          </div>

        </div>

      </div>
    </main>
  );
}
