"use client";

import { useState, useEffect } from "react";
import { 
  FileText, Clock, Award, Shield, CheckCircle, XCircle, ChevronLeft, 
  ChevronRight, Bookmark, ArrowLeft, RefreshCw, BarChart3, AlertCircle, BookOpen
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TopHeader } from "@/components/layout/TopHeader";
import { useProgressionStore } from "@/features/progression";

const MOCK_QUESTIONS = [
  {
    id: "q1",
    subject: "Tarih",
    content: "Osmanlı Devleti'nde tımar sahiplerinin beslemek zorunda olduğu atlı askerlere ne ad verilirdi?",
    options: ["Cebelü", "Yeniçeri", "Sipahi", "Lağımcı"],
    correctAnswer: "Cebelü",
    solution: "Tımar sahiplerinin gelirlerinin her 3000 akçesi için yetiştirmek zorunda oldukları tam teçhizatlı atlı askere Cebelü denir."
  },
  {
    id: "q2",
    subject: "Coğrafya",
    content: "Aşağıdakilerden hangisi Türkiye'nin genç oluşumlu bir jeolojik yapıya sahip olduğunun kanıtı değildir?",
    options: [
      "Sık sık depremlerin yaşanması",
      "Linyit ve jeotermal kaynakların bulunması",
      "Kalıcı kar sınırının yüksek olması",
      "Ortalama yükseltinin fazla olması"
    ],
    correctAnswer: "Kalıcı kar sınırının yüksek olması",
    solution: "Kalıcı kar sınırının yüksek olması enlem ve sıcaklık dereceleri ile ilgilidir, ülkenin jeolojik yaşı ile bir bağı yoktur."
  },
  {
    id: "q3",
    subject: "Matematik",
    content: "f(x) = 2x + 3 fonksiyonu veriliyor. f(x+1) fonksiyonunun f(x) cinsinden eşiti nedir?",
    options: ["f(x) + 2", "2f(x)", "f(x) - 1", "2f(x) + 1"],
    correctAnswer: "f(x) + 2",
    solution: "f(x+1) = 2(x+1) + 3 = 2x + 5 olur. f(x) = 2x + 3 olduğuna göre f(x+1) = f(x) + 2'dir."
  },
  {
    id: "q4",
    subject: "Matematik",
    content: "İki basamaklı en büyük asal sayı ile iki basamaklı en küçük asal sayının toplamı kaçtır?",
    options: ["108", "104", "110", "106"],
    correctAnswer: "108",
    solution: "İki basamaklı en büyük asal sayı 97, iki basamaklı en küçük asal sayı ise 11'dir. Toplamı: 97 + 11 = 108'dir."
  }
];

const AVAILABLE_EXAMS = [
  { id: "ex1", title: "YKS Genel Tarama Sınavı - 1", duration: 15, questionsCount: 4, points: 100, difficulty: "Orta" },
  { id: "ex2", title: "AYT Matematik Mini Denemesi - A", duration: 30, questionsCount: 10, points: 250, difficulty: "Zor" }
];

export default function StudentExamsPage() {
  const addXP = useProgressionStore((state) => state.addXP);

  // States
  const [activeExam, setActiveExam] = useState<any>(null);
  const [examStarted, setExamStarted] = useState(false);
  const [examFinished, setExamFinished] = useState(false);
  
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(0); // seconds

  // Exam Score States
  const [result, setResult] = useState<any>(null);

  // Timer Effect
  useEffect(() => {
    if (!examStarted || examFinished) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleFinishExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [examStarted, examFinished]);

  const handleStartExam = (exam: any) => {
    setActiveExam(exam);
    setExamStarted(true);
    setExamFinished(false);
    setCurrentIdx(0);
    setAnswers({});
    setFlagged([]);
    setTimeLeft(exam.duration * 60);
  };

  const toggleFlag = (id: string) => {
    setFlagged(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSelectOption = (option: string) => {
    setAnswers(prev => ({ ...prev, [MOCK_QUESTIONS[currentIdx].id]: option }));
  };

  const handleFinishExam = () => {
    setExamFinished(true);
    // Score computation
    let correct = 0;
    let wrong = 0;
    let blank = 0;

    MOCK_QUESTIONS.forEach(q => {
      const ans = answers[q.id];
      if (!ans) blank++;
      else if (ans === q.correctAnswer) correct++;
      else wrong++;
    });

    const successRate = Math.round((correct / MOCK_QUESTIONS.length) * 100);
    const xpEarned = correct * 25;
    addXP(xpEarned);

    setResult({
      correct,
      wrong,
      blank,
      successRate,
      xpEarned,
      pointsEarned: correct * 10
    });
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth bg-[#050814]">
      {/* Background Gradients */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[180px] opacity-15 pointer-events-none bg-indigo-500" />

      {/* Show regular layout if exam hasn't started */}
      {!examStarted && <TopHeader role="student" />}

      <div className="max-w-7xl mx-auto w-full p-4 md:p-12 flex flex-col gap-10 pb-32 relative z-10">
        
        {/* VIEW 1: Available Exams Selection */}
        {!examStarted && (
          <>
            {/* Page Header */}
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.3)]">
                <FileText className="w-6 h-6 text-indigo-400" />
              </div>
              <div>
                <h1 className="text-3xl font-black text-white uppercase tracking-wider">Sınav Merkezi</h1>
                <p className="text-slate-400 text-sm">Süre limitli resmi deneme sınavlarına katıl, hedeflerini yakala.</p>
              </div>
            </div>

            {/* Warning / Recommendations Card */}
            <div className="bg-indigo-500/10 border border-indigo-500/25 p-6 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <AlertCircle className="w-6 h-6 text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-extrabold text-white text-sm uppercase tracking-wider">Önemli Sınav Kuralları</h4>
                  <p className="text-xs text-slate-400 leading-relaxed mt-1 font-semibold">
                    Süre başladığı andan itibaren duraklatılamaz. Sınav esnasında sekme değiştirmek veya kapatmak sınavınızı iptal edebilir. Lütfen hazırlıklı bir şekilde başlayın.
                  </p>
                </div>
              </div>
            </div>

            {/* Exam Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {AVAILABLE_EXAMS.map(exam => (
                <div key={exam.id} className="bg-[#0b0f24] border border-white/5 rounded-3xl p-6 md:p-8 flex flex-col justify-between group hover:border-indigo-500/30 transition-all shadow-xl">
                  <div>
                    <div className="flex justify-between items-center mb-6">
                      <span className="text-[10px] font-black bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 px-3 py-1.5 rounded-full tracking-widest uppercase">
                        {exam.difficulty} DERECELİ
                      </span>
                      <span className="text-xs text-slate-500 font-bold flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" /> {exam.duration} Dakika
                      </span>
                    </div>

                    <h3 className="text-lg md:text-xl font-extrabold text-white uppercase tracking-wide leading-tight group-hover:text-indigo-400 transition-colors mb-2">
                      {exam.title}
                    </h3>
                    
                    <div className="flex items-center gap-4 text-xs font-bold text-slate-400 mb-8 mt-4">
                      <span>{exam.questionsCount} Soru</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-700" />
                      <span>{exam.points} XP Max</span>
                    </div>
                  </div>

                  <Button 
                    onClick={() => handleStartExam(exam)}
                    className="w-full py-4 text-xs font-black uppercase tracking-widest bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl cursor-pointer"
                  >
                    Sınavı Başlat
                  </Button>
                </div>
              ))}
            </div>
          </>
        )}

        {/* VIEW 2: Active Timed Testing HUD */}
        {examStarted && !examFinished && (
          <div className="flex flex-col gap-6 -mt-8">
            
            {/* Exam Header HUD */}
            <div className="bg-[#0a0f24]/90 backdrop-blur-xl border border-white/10 p-5 rounded-3xl flex justify-between items-center shadow-2xl relative z-20">
              <div>
                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block mb-1">Aktif Deneme</span>
                <h3 className="font-extrabold text-white text-base md:text-lg leading-tight">{activeExam.title}</h3>
              </div>

              {/* Countdown counter */}
              <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/25 px-5 py-3 rounded-2xl">
                <Clock className="w-5 h-5 text-red-500 animate-pulse" />
                <span className="text-lg font-black font-mono text-white glow-cyan-text">{formatTime(timeLeft)}</span>
              </div>
            </div>

            {/* Test Layout Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              
              {/* Left Column: Solved Question Area (Span 3) */}
              <div className="lg:col-span-3 flex flex-col gap-6">
                <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 md:p-8 flex flex-col justify-between min-h-[360px]">
                  
                  {/* Subject and bookmark */}
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-3 py-1.5 rounded-full border border-indigo-500/20">
                      Konu: {MOCK_QUESTIONS[currentIdx].subject}
                    </span>
                    <button 
                      onClick={() => toggleFlag(MOCK_QUESTIONS[currentIdx].id)}
                      className={`flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl border transition-all ${
                        flagged.includes(MOCK_QUESTIONS[currentIdx].id) 
                          ? 'bg-amber-500/20 border-amber-500/30 text-amber-400' 
                          : 'bg-slate-950/80 border-white/5 text-slate-500'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" /> İşaretle / Kaldır
                    </button>
                  </div>

                  {/* Question Content */}
                  <div className="flex-1 mb-8">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest font-mono">Soru {currentIdx + 1} / {MOCK_QUESTIONS.length}</span>
                    <h2 className="text-lg md:text-xl font-bold text-white mt-4 leading-relaxed">
                      {MOCK_QUESTIONS[currentIdx].content}
                    </h2>
                  </div>

                  {/* Option Buttons */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {MOCK_QUESTIONS[currentIdx].options.map((option, idx) => {
                      const isSelected = answers[MOCK_QUESTIONS[currentIdx].id] === option;
                      return (
                        <button
                          key={idx}
                          onClick={() => handleSelectOption(option)}
                          className={`w-full p-5 rounded-2xl border-2 text-left font-bold text-sm transition-all duration-200 flex items-center justify-between ${
                            isSelected 
                              ? 'bg-indigo-500/10 border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.2)] text-indigo-400 scale-[1.01]' 
                              : 'bg-slate-950 border-white/5 text-slate-300 hover:border-white/20'
                          }`}
                        >
                          <span>{option}</span>
                          <span className="w-5 h-5 rounded-full bg-slate-900 border border-white/10 shrink-0 flex items-center justify-center text-[10px] font-bold text-slate-500">
                            {String.fromCharCode(65 + idx)}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                </div>

                {/* Question Nav Buttons */}
                <div className="flex justify-between items-center">
                  <Button 
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx(prev => prev - 1)}
                    className="border-slate-800 text-slate-400"
                  >
                    <ChevronLeft className="w-4 h-4 mr-2" /> Önceki Soru
                  </Button>
                  
                  {currentIdx === MOCK_QUESTIONS.length - 1 ? (
                    <Button 
                      onClick={handleFinishExam}
                      className="bg-red-600 hover:bg-red-700 shadow-xl shadow-red-600/10"
                    >
                      Sınavı Bitir
                    </Button>
                  ) : (
                    <Button 
                      onClick={() => setCurrentIdx(prev => prev + 1)}
                    >
                      Sonraki Soru <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  )}
                </div>
              </div>

              {/* Right Column: Question Navigator Matrix (Span 1) */}
              <Card padding="md" className="bg-[#0b0f24] border-white/5 shadow-2xl flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6">Sınav Navigasyonu</h3>
                  
                  {/* Grid layout */}
                  <div className="grid grid-cols-4 gap-3">
                    {MOCK_QUESTIONS.map((q, idx) => {
                      const isAnswered = !!answers[q.id];
                      const isFlagged = flagged.includes(q.id);
                      const isCurrent = currentIdx === idx;
                      
                      let btnBg = "bg-slate-950 border-white/5 text-slate-500";
                      if (isCurrent) btnBg = "bg-indigo-500/20 border-indigo-500 text-indigo-400";
                      else if (isFlagged) btnBg = "bg-amber-500/20 border-amber-500/30 text-amber-400";
                      else if (isAnswered) btnBg = "bg-emerald-500/20 border-emerald-500/30 text-emerald-400";

                      return (
                        <button
                          key={q.id}
                          onClick={() => setCurrentIdx(idx)}
                          className={`aspect-square rounded-xl font-mono font-black text-xs border flex items-center justify-center transition-all ${btnBg}`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-white/5 pt-6 mt-8 space-y-3 text-[10px] font-black uppercase tracking-wider text-slate-500">
                  <div className="flex items-center gap-2">
                    <div className="w-3.5 h-3.5 rounded bg-emerald-500/20 border border-emerald-500/30" />
                    <span>Çözüldü</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3.5 h-3.5 rounded bg-amber-500/20 border border-amber-500/30" />
                    <span>İşaretlendi</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3.5 h-3.5 rounded bg-slate-950 border border-white/5" />
                    <span>Boş</span>
                  </div>
                </div>
              </Card>

            </div>

          </div>
        )}

        {/* VIEW 3: Final Results Analysis Dashboard */}
        {examStarted && examFinished && result && (
          <div className="flex flex-col gap-10">
            
            {/* Header Result Card */}
            <div className="bg-slate-900/60 border border-white/5 p-8 rounded-3xl text-center relative overflow-hidden shadow-2xl flex flex-col items-center">
              <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[200px] opacity-20 bg-emerald-500 pointer-events-none" />
              
              <Award className="w-20 h-20 text-emerald-400 mb-6 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
              <h1 className="text-3xl md:text-4xl font-black text-white uppercase tracking-widest mb-2">SINAV TAMAMLANDI!</h1>
              <p className="text-slate-400 text-sm font-semibold max-w-lg mb-8">
                Performans raporunuz yapay zeka tarafından işlendi. Kazanılan puanlar profilinize yansıtıldı.
              </p>

              {/* Stats Block */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-3xl mb-8">
                <div className="bg-slate-950 p-4 rounded-2xl border border-white/5">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Başarı Oranı</span>
                  <span className="text-xl font-black text-emerald-400">% {result.successRate}</span>
                </div>
                <div className="bg-slate-950 p-4 rounded-2xl border border-white/5">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Kazanılan XP</span>
                  <span className="text-xl font-black text-cyan-400">+{result.xpEarned} XP</span>
                </div>
                <div className="bg-slate-950 p-4 rounded-2xl border border-white/5">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Doğru / Yanlış</span>
                  <span className="text-xl font-black text-white">{result.correct} D / {result.wrong} Y</span>
                </div>
                <div className="bg-slate-950 p-4 rounded-2xl border border-white/5">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Boş Soru</span>
                  <span className="text-xl font-black text-amber-400">{result.blank} Boş</span>
                </div>
              </div>

              <div className="flex gap-4">
                <Button 
                  onClick={() => setExamStarted(false)} 
                  variant="outline" 
                  className="border-slate-800 text-slate-400"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" /> Sınav Merkezine Dön
                </Button>
                
                <Button 
                  onClick={() => handleStartExam(activeExam)}
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  <RefreshCw className="w-4 h-4 mr-2" /> Tekrar Çöz
                </Button>
              </div>
            </div>

            {/* Wrong Answers Analysis / Question Solution Explanations */}
            <div>
              <h3 className="text-xl font-black uppercase tracking-wider text-white mb-6 flex items-center gap-2.5">
                <BookOpen className="w-5 h-5 text-indigo-400" /> Sınav Soruları Çözüm Analizleri
              </h3>
              
              <div className="space-y-6">
                {MOCK_QUESTIONS.map((q, idx) => {
                  const studentAns = answers[q.id];
                  const isCorrect = studentAns === q.correctAnswer;
                  
                  return (
                    <div key={q.id} className="bg-slate-900/30 border border-white/5 rounded-3xl p-6 md:p-8">
                      <div className="flex justify-between items-start gap-4 mb-4">
                        <div>
                          <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block mb-1">SORU {idx + 1} - {q.subject}</span>
                          <h4 className="font-bold text-white text-base md:text-lg leading-relaxed">{q.content}</h4>
                        </div>
                        {isCorrect ? (
                          <span className="text-[10px] font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-3 py-1.5 rounded-full shrink-0 flex items-center gap-1 uppercase tracking-widest">
                            <CheckCircle className="w-3.5 h-3.5" /> DOĞRU
                          </span>
                        ) : (
                          <span className="text-[10px] font-black bg-red-500/10 text-red-400 border border-red-500/30 px-3 py-1.5 rounded-full shrink-0 flex items-center gap-1 uppercase tracking-widest">
                            <XCircle className="w-3.5 h-3.5" /> YANLIŞ / BOŞ
                          </span>
                        )}
                      </div>

                      {/* User's choice and correct choice info */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        <div className="p-4 bg-slate-950/60 rounded-2xl border border-white/5 text-xs font-bold">
                          <span className="text-slate-500 block mb-1 uppercase tracking-wider text-[10px]">Cevabınız</span>
                          <span className={isCorrect ? 'text-emerald-400' : 'text-red-400'}>{studentAns || "Boş Bırakıldı"}</span>
                        </div>
                        <div className="p-4 bg-slate-950/60 rounded-2xl border border-white/5 text-xs font-bold">
                          <span className="text-slate-500 block mb-1 uppercase tracking-wider text-[10px]">Doğru Cevap</span>
                          <span className="text-emerald-400">{q.correctAnswer}</span>
                        </div>
                      </div>

                      {/* Solution Description Box */}
                      <div className="bg-indigo-500/5 border border-indigo-500/15 p-5 rounded-2xl text-xs font-semibold leading-relaxed">
                        <span className="text-indigo-400 font-black uppercase tracking-wider text-[10px] block mb-2">Çözüm Açıklaması</span>
                        <p className="text-slate-300">{q.solution}</p>
                      </div>

                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

      </div>
    </main>
  );
}
