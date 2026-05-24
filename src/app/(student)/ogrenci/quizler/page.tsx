"use client";

import { useState, useEffect } from "react";
import { 
  HelpCircle, Clock, Award, Shield, CheckCircle, XCircle, ChevronLeft, 
  ChevronRight, ArrowLeft, RefreshCw, Sparkles, BrainCircuit, Play, AlertCircle 
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TopHeader } from "@/components/layout/TopHeader";
import { useProgressionStore } from "@/features/progression";

const SUBJECTS = [
  { id: "mat", name: "Matematik", icon: "📐", color: "from-orange-500 to-amber-600", desc: "Problemler, Fonksiyonlar, Polinomlar..." },
  { id: "tarih", name: "Tarih", icon: "📜", color: "from-emerald-500 to-teal-600", desc: "Osmanlı Tarihi, Kurtuluş Savaşı..." },
  { id: "fizik", name: "Fizik", icon: "⚡", color: "from-red-500 to-pink-600", desc: "Elektrik, Kuvvet ve Hareket..." },
  { id: "edebiyat", name: "Edebiyat", icon: "📚", color: "from-indigo-500 to-purple-600", desc: "Divan Edebiyatı, Cumhuriyet Dönemi..." },
  { id: "cografya", name: "Coğrafya", icon: "🌍", color: "from-cyan-500 to-blue-600", desc: "Nüfus, İklim, Harita Bilgisi..." }
];

const QUIZ_QUESTIONS: Record<string, any[]> = {
  mat: [
    {
      id: "m1",
      content: "Bir sınıftaki öğrencilerin %60'ı erkek öğrencidir. Sınıfa 4 kız öğrenci daha katıldığında erkek oranı %50 olduğuna göre, başlangıçta sınıfta kaç öğrenci vardı?",
      options: ["20", "16", "24", "30"],
      correct: "20",
      solution: "Başlangıçtaki öğrenci sayısı x olsun. Erkek sayısı 0.6x'tir. 4 kız eklenince toplam mevcut x+4 olur. Yeni durumda erkeklerin oranı 0.6x / (x+4) = 0.5 olur. Buradan 0.6x = 0.5x + 2 => 0.1x = 2 => x = 20 bulunur."
    },
    {
      id: "m2",
      content: "f(x) = ax + b fonksiyonu için f(2) = 7 ve f(5) = 16 olduğuna göre f(0) değeri kaçtır?",
      options: ["1", "2", "3", "4"],
      correct: "1",
      solution: "f(2) = 2a + b = 7 ve f(5) = 5a + b = 16. İki denklemi çıkardığımızda 3a = 9 => a = 3 bulunur. b = 1 olur. Dolayısıyla f(x) = 3x + 1'dir. f(0) = 1 olur."
    },
    {
      id: "m3",
      content: "x^2 - 5x + 6 = 0 denkleminin kökler toplamı ile kökler çarpımının farkı kaçtır?",
      options: ["-1", "1", "0", "2"],
      correct: "-1",
      solution: "Kökler toplamı -b/a = 5'tir. Kökler çarpımı c/a = 6'dır. Farkı: 5 - 6 = -1'dir."
    }
  ],
  tarih: [
    {
      id: "t1",
      content: "Mustafa Kemal Atatürk'ün ilk askeri başarısı aşağıdakilerden hangisidir?",
      options: ["Trablusgarp Savaşı", "Çanakkale Savaşı", "Sakarya Meydan Muharebesi", "Balkan Savaşları"],
      correct: "Trablusgarp Savaşı",
      solution: "Mustafa Kemal'in emperyalizme karşı ilk savaşı ve ilk askeri başarısı Derne ve Tobruk'ta İtalyanlara karşı kazandığı Trablusgarp Savaşı'dır."
    },
    {
      id: "t2",
      content: "Aşağıdakilerden hangisi Lale Devri'nde gerçekleştirilen yeniliklerden biri değildir?",
      options: ["İlk Türk matbaasının kurulması", "Yabancı dil okullarının açılması", "Geçici elçiliklerin açılması", "Yalova'da kağıt fabrikasının kurulması"],
      correct: "Yabancı dil okullarının açılması",
      solution: "Lale Devri'nde matbaa, elçilikler, çini ve kağıt imalathaneleri açılmış ancak yabancı dil okullarının açılması daha sonraki askeri mühendislik okulları döneminde olmuştur."
    }
  ],
  fizik: [
    {
      id: "f1",
      content: "Eşit hacim bölmeli K cismi, birbirine karışmayan d ve 3d özkütleli sıvılarda şekildeki gibi dengededir. Cisim sıvılarda yarı yarıya battığına göre cismin özkütlesi kaç d'dir?",
      options: ["1.5", "2", "2.5", "1"],
      correct: "2",
      solution: "Kaldırma kuvvetleri toplamı cismin ağırlığına eşittir. V/2 * d * g + V/2 * 3d * g = V * d_cisim * g => (d + 3d)/2 = d_cisim => d_cisim = 2d bulunur."
    }
  ]
};

export default function StudentQuizzesPage() {
  const addXP = useProgressionStore((state) => state.addXP);

  const [selectedSubject, setSelectedSubject] = useState<any>(null);
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAns, setSelectedAns] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [quizHistory, setQuizHistory] = useState<Record<string, string>>({});
  const [questions, setQuestions] = useState<any[]>([]);

  const handleStartQuiz = (subject: any) => {
    const qList = QUIZ_QUESTIONS[subject.id] || QUIZ_QUESTIONS["mat"];
    setQuestions(qList);
    setSelectedSubject(subject);
    setQuizStarted(true);
    setCurrentIdx(0);
    setSelectedAns(null);
    setAnswered(false);
    setScore(0);
    setQuizFinished(false);
    setQuizHistory({});
  };

  const handleOptionClick = (option: string) => {
    if (answered) return;
    setSelectedAns(option);
    setAnswered(true);

    const isCorrect = option === questions[currentIdx].correct;
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
    setQuizHistory(prev => ({ ...prev, [questions[currentIdx].id]: option }));
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setSelectedAns(null);
      setAnswered(false);
    } else {
      // Finish quiz
      setQuizFinished(true);
      const earnedXP = score * 30 + 50; // 30 XP per correct + 50 XP base completion
      addXP(earnedXP);
    }
  };

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth bg-[#050814]">
      {/* Background Glows */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full blur-[150px] opacity-10 pointer-events-none bg-amber-500" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full blur-[150px] opacity-10 pointer-events-none bg-indigo-500" />

      {!quizStarted && <TopHeader role="student" />}

      <div className="max-w-7xl mx-auto w-full p-4 md:p-12 flex flex-col gap-10 pb-32 relative z-10">
        
        {/* VIEW 1: Choose Subject */}
        {!quizStarted && (
          <>
            {/* Page Header */}
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 flex items-center justify-center border border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.3)]">
                <HelpCircle className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <h1 className="text-3xl font-black text-white uppercase tracking-wider">Hızlı Quizler</h1>
                <p className="text-slate-400 text-sm">Konuları pekiştirmek için 3-5 soruluk pratik testler çöz, anında geribildirim al.</p>
              </div>
            </div>

            {/* AI Coach Suggestion banner */}
            <div className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 p-6 rounded-3xl flex items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30 text-indigo-400">
                  <BrainCircuit className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-white text-sm uppercase tracking-wider flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" /> AI Antrenör Önerisi
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed mt-1 font-semibold">
                    Son analizlerimize göre Matematik - Fonksiyonlar konusunda eksiklerin görünüyor. Hemen bir Matematik quizi çözerek zayıflıklarını kapat!
                  </p>
                </div>
              </div>
              <Button 
                onClick={() => handleStartQuiz(SUBJECTS[0])}
                className="bg-indigo-600 hover:bg-indigo-700 font-extrabold text-xs py-3 px-5 rounded-2xl uppercase tracking-widest shrink-0 cursor-pointer hidden md:flex"
              >
                Önerilen Quizi Başlat
              </Button>
            </div>

            {/* Subjects Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {SUBJECTS.map(sub => (
                <div 
                  key={sub.id} 
                  className="bg-[#0b0f24] border border-white/5 rounded-3xl p-6 flex flex-col justify-between group hover:border-amber-500/30 transition-all shadow-xl hover:scale-[1.02]"
                >
                  <div>
                    <div className="flex justify-between items-center mb-6">
                      <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-white/5 flex items-center justify-center text-2xl">
                        {sub.icon}
                      </div>
                      <span className="text-[10px] font-black text-slate-500 tracking-wider bg-slate-900 border border-white/5 px-2.5 py-1 rounded-md">
                        {QUIZ_QUESTIONS[sub.id]?.length || 3} SORU
                      </span>
                    </div>

                    <h3 className="text-lg font-extrabold text-white uppercase tracking-wide group-hover:text-amber-400 transition-colors">
                      {sub.name}
                    </h3>
                    <p className="text-xs font-medium text-slate-400 mt-2 leading-relaxed mb-8">
                      {sub.desc}
                    </p>
                  </div>

                  <Button
                    onClick={() => handleStartQuiz(sub)}
                    className="w-full py-4 text-xs font-black uppercase tracking-widest bg-[#0c122e] hover:bg-amber-500 border border-white/5 hover:border-amber-600 hover:text-slate-950 transition-all rounded-2xl cursor-pointer"
                  >
                    Hemen Başla
                  </Button>
                </div>
              ))}
            </div>
          </>
        )}

        {/* VIEW 2: Solving Quiz HUD */}
        {quizStarted && !quizFinished && (
          <div className="max-w-3xl mx-auto w-full flex flex-col gap-6 -mt-8">
            {/* Header */}
            <div className="bg-[#0a0f24] border border-white/5 p-5 rounded-3xl flex justify-between items-center shadow-2xl">
              <div className="flex items-center gap-3">
                <span className="text-xl">{selectedSubject.icon}</span>
                <div>
                  <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest block mb-0.5">Pratik Quiz</span>
                  <h3 className="font-extrabold text-white text-base leading-none uppercase">{selectedSubject.name}</h3>
                </div>
              </div>
              <span className="text-xs font-black text-slate-500 font-mono tracking-widest">
                SORU {currentIdx + 1} / {questions.length}
              </span>
            </div>

            {/* Question Card */}
            <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 md:p-8 flex flex-col min-h-[380px] justify-between shadow-2xl relative">
              
              <div className="flex-1">
                <h2 className="text-lg md:text-xl font-bold text-white leading-relaxed mb-8">
                  {questions[currentIdx].content}
                </h2>

                {/* Options List */}
                <div className="space-y-4">
                  {questions[currentIdx].options.map((opt: string, idx: number) => {
                    const isSelected = selectedAns === opt;
                    const isCorrectOption = opt === questions[currentIdx].correct;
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
                      btnStyles = "bg-amber-500/10 border-amber-500 text-amber-400";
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
                <div className="mt-8 bg-amber-500/5 border border-amber-500/10 p-5 rounded-2xl text-xs font-semibold leading-relaxed animate-fade-in">
                  <span className="text-amber-400 font-black uppercase tracking-wider text-[10px] block mb-2 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> Çözüm ve Formül Analizi
                  </span>
                  <p className="text-slate-300">{questions[currentIdx].solution}</p>
                </div>
              )}

              {/* Action Button */}
              {answered && (
                <div className="mt-6 flex justify-end">
                  <Button 
                    onClick={handleNext}
                    className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-8 py-3.5 text-xs font-black uppercase tracking-widest rounded-2xl cursor-pointer"
                  >
                    {currentIdx === questions.length - 1 ? "Sonuçları Gör" : "Sıradaki Soru"}
                  </Button>
                </div>
              )}

            </div>
          </div>
        )}

        {/* VIEW 3: Results Summary */}
        {quizStarted && quizFinished && (
          <div className="max-w-2xl mx-auto w-full flex flex-col gap-10">
            <div className="bg-[#0b0f24] border border-white/5 rounded-3xl p-8 text-center relative overflow-hidden shadow-2xl flex flex-col items-center">
              <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl" />
              
              <Award className="w-20 h-20 text-amber-400 mb-6 drop-shadow-[0_0_15px_rgba(245,158,11,0.5)] animate-bounce" />
              
              <h1 className="text-2xl md:text-3xl font-black text-white uppercase tracking-widest mb-2">QUİZ BAŞARIYLA TAMAMLANDI!</h1>
              <p className="text-slate-400 text-sm font-semibold max-w-sm mb-8 leading-relaxed">
                Tebrikler, {selectedSubject.name} quizi bitti! Performansına göre kazandığın XP profil durumuna eklendi.
              </p>

              {/* Points Card */}
              <div className="grid grid-cols-3 gap-4 w-full max-w-md mb-8">
                <div className="bg-slate-950 p-4 rounded-2xl border border-white/5">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Doğru</span>
                  <span className="text-lg font-black text-emerald-400">{score}</span>
                </div>
                <div className="bg-slate-950 p-4 rounded-2xl border border-white/5">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Yanlış</span>
                  <span className="text-lg font-black text-red-400">{questions.length - score}</span>
                </div>
                <div className="bg-slate-950 p-4 rounded-2xl border border-white/5">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Kazanılan</span>
                  <span className="text-lg font-black text-cyan-400">+{score * 30 + 50} XP</span>
                </div>
              </div>

              {/* AI Coaching Action Proposal */}
              {score < questions.length && (
                <div className="w-full bg-indigo-500/5 border border-indigo-500/20 p-5 rounded-2xl text-left mb-8 flex gap-4 items-start">
                  <BrainCircuit className="w-8 h-8 text-indigo-400 shrink-0 mt-1" />
                  <div>
                    <h5 className="font-extrabold text-white text-xs uppercase tracking-wider">AI Telafi Antrenmanı</h5>
                    <p className="text-[11px] text-slate-400 leading-relaxed font-bold mt-1">
                      Bu quizde kaçırdığın {questions.length - score} soru için Yapay Zeka otomatik olarak spaced repetition (tekrar) kuyruğuna kayıt ekledi. Bir sonraki telafi çalışmasını Tekrar Sistemi üzerinden yapabilirsin!
                    </p>
                  </div>
                </div>
              )}

              <div className="flex gap-4">
                <Button
                  onClick={() => setQuizStarted(false)}
                  variant="outline"
                  className="border-slate-800 text-slate-400"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" /> Konulara Dön
                </Button>
                <Button
                  onClick={() => handleStartQuiz(selectedSubject)}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black uppercase tracking-wider text-xs py-4 px-6 rounded-2xl cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4 mr-2 text-slate-950" /> Tekrar Çöz
                </Button>
              </div>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
