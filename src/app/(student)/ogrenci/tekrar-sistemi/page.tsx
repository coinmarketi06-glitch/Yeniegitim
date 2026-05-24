"use client";

import { useState } from "react";
import { 
  Target, Clock, Award, Shield, CheckCircle, XCircle, ArrowLeft, 
  RotateCcw, Sparkles, BrainCircuit, Play, AlertCircle, Bookmark, ChevronRight, HelpCircle
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TopHeader } from "@/components/layout/TopHeader";
import { useProgressionStore } from "@/features/progression";
import { AccessGate } from "@/components/subscription/AccessGate";


// Mock Repetitions Queue
const REPETITION_ITEMS = [
  { id: "rep1", subject: "Matematik", topic: "Fonksiyon Grafikleri", intervalDays: 1, dueTime: "Bugün", question: "f(x) = x^2 - 4x + 3 parabolünün tepe noktasının koordinatları nedir?", options: ["(2, -1)", "(1, 0)", "(2, 1)", "(-2, 1)"], correct: "(2, -1)", solution: "r = -b/2a = -(-4)/2 = 2. k = f(r) = f(2) = 4 - 8 + 3 = -1. Tepe noktası (2, -1)'dir." },
  { id: "rep2", subject: "Tarih", topic: "II. Meşrutiyet Dönemi", intervalDays: 3, dueTime: "Bugün", question: "İkinci Meşrutiyet'in ilan edilmesinde etkili olan gizli cemiyet aşağıdakilerden hangisidir?", options: ["İttihat ve Terakki", "Hürriyet ve İtilaf", "Karakol Cemiyeti", "Vatan ve Hürriyet"], correct: "İttihat ve Terakki", solution: "II. Meşrutiyet'in 1908'de ilan edilmesinde en önemli rolü Selanik merkezli gizli İttihat ve Terakki Cemiyeti oynamıştır." },
  { id: "rep3", subject: "Fizik", topic: "Kondansatörler", intervalDays: 7, dueTime: "Yarın", question: "Sığası C olan bir kondansatörün levhaları arasındaki uzaklık yarıya indirilirse yeni sığası kaç C olur?", options: ["2C", "C/2", "4C", "C"], correct: "2C", solution: "C = ε * A / d formülüne göre uzaklık (d) yarıya inerse sığa (C) iki katına çıkar (2C)." },
  { id: "rep4", subject: "Coğrafya", topic: "Türkiye'nin İklim Tipleri", intervalDays: 21, dueTime: "3 Gün Sonra", question: "Türkiye'de kış yağışlarının en fazla cephesel kökenli olduğu iklim tipi aşağıdakilerden hangisidir?", options: ["Akdeniz İklimi", "Karadeniz İklimi", "Karasal İklim", "Sert Karasal İklim"], correct: "Akdeniz İklimi", solution: "Akdeniz iklim bölgesinde kış yağışları, gezici alçak basınç merkezlerine bağlı oluşan cephesel kökenli (frontaly) yağışlardır." }
];

export default function StudentTekrarSistemiPage() {
  const addXP = useProgressionStore((state) => state.addXP);

  // States
  const [activeQueue, setActiveQueue] = useState<any[]>(REPETITION_ITEMS.filter(item => item.dueTime === "Bugün"));
  const [trainingStarted, setTrainingStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAns, setSelectedAns] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [trainingFinished, setTrainingFinished] = useState(false);

  // Stats
  const totalRepetitions = REPETITION_ITEMS.length;
  const completedRepetitions = REPETITION_ITEMS.length - activeQueue.length;

  const handleStartTraining = () => {
    if (activeQueue.length === 0) return;
    setTrainingStarted(true);
    setCurrentIdx(0);
    setSelectedAns(null);
    setAnswered(false);
    setScore(0);
    setTrainingFinished(false);
  };

  const handleOptionClick = (option: string) => {
    if (answered) return;
    setSelectedAns(option);
    setAnswered(true);

    const isCorrect = option === activeQueue[currentIdx].correct;
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx < activeQueue.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setSelectedAns(null);
      setAnswered(false);
    } else {
      setTrainingFinished(true);
      // Award XP
      const earnedXP = score * 40 + 100; // High XP for repetition to promote retention!
      addXP(earnedXP);
      // Empty the queue for active session (mock repeat cleared)
      setActiveQueue([]);
    }
  };

  return (
    <AccessGate requiredEntitlement="coaching">
      <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth bg-[#050814]">
        {/* Background Gradients */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[180px] opacity-15 pointer-events-none bg-purple-500" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full blur-[180px] opacity-15 pointer-events-none bg-cyan-500" />

        {!trainingStarted && <TopHeader role="student" />}

        <div className="max-w-7xl mx-auto w-full p-4 md:p-12 flex flex-col gap-10 pb-32 relative z-10">
          
          {/* VIEW 1: Spaced Repetition Control Center Dashboard */}
          {!trainingStarted && (
            <>
              {/* Page Header */}
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-purple-500/20 flex items-center justify-center border border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.3)]">
                  <Target className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <h1 className="text-3xl font-black text-white uppercase tracking-wider">Tekrar Sistemi</h1>
                  <p className="text-slate-400 text-sm">Hafıza eğrisine (Spaced Repetition) dayalı telafi sistemi. Hatalı çözdüğün soruları 1, 3, 7, 21. günlerde tekrar et.</p>
                </div>
              </div>

              {/* Quick Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                
                {/* Stat 1: Due Today */}
                <div className="bg-[#0a0f24]/60 border border-white/5 p-6 rounded-3xl relative overflow-hidden group hover:border-purple-500/30 transition-all">
                  <div className="absolute top-0 right-0 -mt-4 -mr-4 w-20 h-20 bg-purple-500/10 rounded-full blur-xl" />
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                      <Clock className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Bugün Bekleyen</span>
                      <span className="text-2xl font-black text-white">{activeQueue.length} Konu</span>
                    </div>
                  </div>
                </div>

                {/* Stat 2: Total Monitored */}
                <div className="bg-[#0a0f24]/60 border border-white/5 p-6 rounded-3xl relative overflow-hidden group hover:border-cyan-500/30 transition-all">
                  <div className="absolute top-0 right-0 -mt-4 -mr-4 w-20 h-20 bg-cyan-500/10 rounded-full blur-xl" />
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                      <BrainCircuit className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Takip Edilen Toplam</span>
                      <span className="text-2xl font-black text-white">{totalRepetitions} Hatalı Soru</span>
                    </div>
                  </div>
                </div>

                {/* Stat 3: Completion Rate */}
                <div className="bg-[#0a0f24]/60 border border-white/5 p-6 rounded-3xl relative overflow-hidden group hover:border-emerald-500/30 transition-all">
                  <div className="absolute top-0 right-0 -mt-4 -mr-4 w-20 h-20 bg-emerald-500/10 rounded-full blur-xl" />
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                      <CheckCircle className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Tebrikler Ortalaması</span>
                      <span className="text-2xl font-black text-white">% {Math.round((completedRepetitions / totalRepetitions) * 100) || 75} Başarı</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Main Action Arena */}
              <div className="bg-gradient-to-br from-purple-500/10 to-indigo-500/5 border border-purple-500/25 p-8 rounded-3xl relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
                
                <div className="max-w-xl relative z-10">
                  <span className="text-xs font-black bg-purple-500/20 text-purple-400 px-3.5 py-1.5 rounded-full border border-purple-500/30 uppercase tracking-widest inline-flex items-center gap-1.5 mb-6">
                    <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping" /> ANTRENMAN HAZIR
                  </span>
                  <h2 className="text-2xl font-extrabold text-white uppercase tracking-wide leading-tight mb-2">
                    HAFIZA KUVVETLENDİRİCİ ANTRENMAN MODU
                  </h2>
                  <p className="text-sm font-medium text-slate-400 leading-relaxed mb-8">
                    Bugün tekrar zamanı gelen <strong>{activeQueue.length} adet hatalı sorunuz</strong> bulunuyor. Bu soruları tekrar çözerek formülleri zihninde kalıcı hale getirebilirsin.
                  </p>

                  <Button 
                    onClick={handleStartTraining}
                    disabled={activeQueue.length === 0}
                    className="bg-purple-600 hover:bg-purple-700 font-extrabold text-xs py-4 px-8 rounded-2xl uppercase tracking-widest shadow-lg shadow-purple-600/20 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Bugünkü Tekrarları Başlat <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>

              {/* Repetitions Queue Timeline Grid */}
              <div>
                <h3 className="text-xl font-black uppercase tracking-wider text-white mb-6 flex items-center gap-2.5">
                  <Clock className="w-5 h-5 text-purple-400" /> Tekrar Zaman Tüneli
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {REPETITION_ITEMS.map((item) => (
                    <div key={item.id} className="bg-[#0b0f24] border border-white/5 rounded-3xl p-6 flex flex-col justify-between hover:border-purple-500/20 transition-all shadow-xl">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest block mb-1">{item.subject}</span>
                          <h4 className="font-extrabold text-slate-200 text-base leading-tight uppercase">{item.topic}</h4>
                        </div>
                        <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md ${
                          item.dueTime === "Bugün" 
                            ? "bg-red-500/20 text-red-400 border border-red-500/30" 
                            : "bg-slate-900 text-slate-500 border border-white/5"
                        }`}>
                          {item.dueTime}
                        </span>
                      </div>

                      <div className="border-t border-white/5 pt-4 mt-6 flex justify-between items-center text-xs font-bold text-slate-500">
                        <span>{item.intervalDays} Günlük Periyot</span>
                        <span className="text-purple-400 font-extrabold flex items-center gap-1">
                          <Target className="w-3.5 h-3.5" /> Antrenman Bekliyor
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* VIEW 2: Training Solve HUD */}
          {trainingStarted && !trainingFinished && (
            <div className="max-w-3xl mx-auto w-full flex flex-col gap-6 -mt-8 animate-fade-in">
              {/* Header HUD */}
              <div className="bg-[#0a0f24] border border-white/5 p-5 rounded-3xl flex justify-between items-center shadow-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                    <RotateCcw className="w-5 h-5 animate-spin-slow" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest block mb-0.5">Tekrar Antrenmanı</span>
                    <h3 className="font-extrabold text-white text-base leading-none uppercase">Hafıza Geliştirme</h3>
                  </div>
                </div>
                <span className="text-xs font-black text-slate-500 font-mono tracking-widest">
                  TELAFİ {currentIdx + 1} / {activeQueue.length}
                </span>
              </div>

              {/* Question card */}
              <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 md:p-8 flex flex-col min-h-[380px] justify-between shadow-2xl relative">
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest bg-purple-500/10 px-3 py-1.5 rounded-full border border-purple-500/20">
                      Konu: {activeQueue[currentIdx].topic}
                    </span>
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                      {activeQueue[currentIdx].intervalDays} GÜNLÜK FİLTRE
                    </span>
                  </div>

                  <h2 className="text-lg md:text-xl font-bold text-white leading-relaxed mb-8">
                    {activeQueue[currentIdx].question}
                  </h2>

                  {/* Options List */}
                  <div className="space-y-4">
                    {activeQueue[currentIdx].options.map((opt: string, idx: number) => {
                      const isSelected = selectedAns === opt;
                      const isCorrectOption = opt === activeQueue[currentIdx].correct;
                      const isWrongSelection = isSelected && !isCorrectOption;

                      let btnStyles = "bg-slate-950 border-white/5 text-slate-300 hover:border-white/20";
                      
                      if (answered) {
                        if (isCorrectOption) {
                          btnStyles = "bg-emerald-500/10 border-emerald-500 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]";
                        } else if (isWrongSelection) {
                          btnStyles = "bg-red-500/10 border-red-500 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.2)]";
                        } else {
                          btnStyles = "bg-slate-950 border-white/5 opacity-40 text-slate-500";
                        }
                      } else if (isSelected) {
                        btnStyles = "bg-purple-500/10 border-purple-500 text-purple-400";
                      }

                      return (
                        <button
                          key={idx}
                          disabled={answered}
                          onClick={() => handleOptionClick(opt)}
                          className={`w-full p-5 rounded-2xl border-2 text-left font-bold text-sm transition-all duration-200 flex items-center justify-between group outline-none ${btnStyles}`}
                        >
                          <span>{opt}</span>
                          <div className="flex items-center gap-2">
                            {answered && isCorrectOption && <CheckCircle className="w-5 h-5 text-emerald-400" />}
                            {answered && isWrongSelection && <XCircle className="w-5 h-5 text-red-400" />}
                            <span className="w-5 h-5 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center text-[10px] font-bold text-slate-500 shrink-0">
                              {String.fromCharCode(65 + idx)}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Solution box if answered */}
                {answered && (
                  <div className="mt-8 bg-purple-500/5 border border-purple-500/10 p-5 rounded-2xl text-xs font-semibold leading-relaxed">
                    <span className="text-purple-400 font-black uppercase tracking-wider text-[10px] block mb-2 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> Hatayı Öğren & Hatırla
                    </span>
                    <p className="text-slate-300">{activeQueue[currentIdx].solution}</p>
                  </div>
                )}

                {/* Action Button */}
                {answered && (
                  <div className="mt-6 flex justify-end">
                    <Button 
                      onClick={handleNext}
                      className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3.5 text-xs font-black uppercase tracking-widest rounded-2xl cursor-pointer"
                    >
                      {currentIdx === activeQueue.length - 1 ? "Antrenmanı Bitir" : "Sıradaki Tekrar"}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VIEW 3: Final Results Summary */}
          {trainingStarted && trainingFinished && (
            <div className="max-w-2xl mx-auto w-full flex flex-col gap-10 animate-fade-in">
              <div className="bg-[#0b0f24] border border-white/5 rounded-3xl p-8 text-center relative overflow-hidden shadow-2xl flex flex-col items-center">
                <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl" />
                
                <Award className="w-20 h-20 text-purple-400 mb-6 drop-shadow-[0_0_15px_rgba(168,85,247,0.5)] animate-bounce" />
                
                <h1 className="text-2xl md:text-3xl font-black text-white uppercase tracking-widest mb-2">BÜGÜNKÜ TEKRARLARIN TAMAMLANDI!</h1>
                <p className="text-slate-400 text-sm font-semibold max-w-sm mb-8 leading-relaxed">
                  Harika iş çıkardın! Hafıza eğrisi üzerinden bu soruları başarıyla pekiştirdin. Kazandığın büyük XP ödülü profil seviyene yansıdı.
                </p>

                {/* Points Card */}
                <div className="grid grid-cols-2 gap-4 w-full max-w-sm mb-8">
                  <div className="bg-slate-950 p-4 rounded-2xl border border-white/5">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Pekiştirilen Konu</span>
                    <span className="text-lg font-black text-white">{activeQueue.length} Adet</span>
                  </div>
                  <div className="bg-slate-950 p-4 rounded-2xl border border-white/5">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Kazanılan XP</span>
                    <span className="text-lg font-black text-purple-400">+{score * 40 + 100} XP</span>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button
                    onClick={() => setTrainingStarted(false)}
                    className="bg-purple-600 hover:bg-purple-700 text-white font-black uppercase tracking-wider text-xs py-4 px-6 rounded-2xl cursor-pointer"
                  >
                    Tekrar Kontrol Merkezine Dön
                  </Button>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </AccessGate>
  );
}
