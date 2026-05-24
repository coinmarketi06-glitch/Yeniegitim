"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Target, ChevronRight, BrainCircuit, CheckCircle2, 
  Map, Loader2, Award, Zap 
} from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function OnboardingWizard() {
  const router = useRouter();
  
  const [step, setStep] = useState(1);
  const [examType, setExamType] = useState<string | null>(null);
  
  // Test State
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);

  // Analysis State
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Mock Questions for Placement Test
  const mockQuestions = [
    { id: 1, text: "Aşağıdakilerden hangisi bir asal sayıdır?", options: ["9", "15", "17", "23"], correct: 3 },
    { id: 2, text: "Hücrenin enerji merkezi hangi organeldir?", options: ["Ribozom", "Mitokondri", "Koful", "Çekirdek"], correct: 1 },
    { id: 3, text: "İstanbul kaç yılında fethedilmiştir?", options: ["1071", "1453", "1299", "1517"], correct: 1 },
    { id: 4, text: "Hangi elementin periyodik tablodaki simgesi 'Fe'dir?", options: ["Flor", "Fosfor", "Demir", "Çinko"], correct: 2 },
    { id: 5, text: "İstiklal Marşı'nın şairi kimdir?", options: ["Namık Kemal", "Mehmet Akif Ersoy", "Yahya Kemal", "Ziya Gökalp"], correct: 1 },
  ];

  const handleExamSelect = (type: string) => {
    setExamType(type);
  };

  const handleNextStep = () => {
    if (step === 1 && !examType) return;
    setStep(step + 1);
  };

  const handleAnswer = (idx: number) => {
    if (idx === mockQuestions[currentQuestion].correct) {
      setScore(s => s + 1);
    }

    if (currentQuestion < mockQuestions.length - 1) {
      setCurrentQuestion(c => c + 1);
    } else {
      // Test finished, go to analysis
      setStep(3);
    }
  };

  useEffect(() => {
    if (step === 3) {
      setIsAnalyzing(true);
      // Fake AI analysis loading
      const timer = setTimeout(() => {
        setIsAnalyzing(false);
        setStep(4);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [step]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050505] p-6 overflow-hidden">
      
      {/* Background Decorative Elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Progress Header */}
      {step < 3 && (
        <div className="absolute top-0 left-0 right-0 h-2 bg-slate-900">
          <div 
            className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 transition-all duration-500"
            style={{ width: `${(step / 2) * 100}%` }}
          />
        </div>
      )}

      {/* STEP 1: GOAL SELECTION */}
      {step === 1 && (
        <div className="w-full max-w-2xl flex flex-col items-center text-center animate-in fade-in slide-in-from-bottom-8 duration-500 z-10">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-500 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(34,211,238,0.3)]">
            <Target className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white mb-4 tracking-tight">Eğitim Macerana Hoş Geldin!</h1>
          <p className="text-slate-400 text-lg mb-12 max-w-lg">Sana özel bir çalışma haritası çıkarabilmemiz için öncelikle hangi sınava hazırlandığını bilmemiz gerekiyor.</p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full mb-12">
            {['YKS (Sayısal)', 'YKS (Eşit Ağırlık)', 'LGS'].map((type) => (
              <button
                key={type}
                onClick={() => handleExamSelect(type)}
                className={`p-6 rounded-2xl border-2 transition-all duration-300 flex flex-col items-center gap-3 ${
                  examType === type 
                  ? 'border-cyan-500 bg-cyan-500/10 scale-105 shadow-[0_0_20px_rgba(34,211,238,0.2)]' 
                  : 'border-slate-800 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-800'
                }`}
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-black text-lg ${examType === type ? 'bg-cyan-500 text-black' : 'bg-slate-800 text-slate-400'}`}>
                  {type.split(' ')[0]}
                </div>
                <span className={`font-bold ${examType === type ? 'text-cyan-400' : 'text-slate-300'}`}>{type}</span>
              </button>
            ))}
          </div>

          <Button 
            size="lg" 
            onClick={handleNextStep}
            disabled={!examType}
            className={`w-full max-w-xs h-14 rounded-2xl text-lg font-bold transition-all ${
              examType 
              ? 'bg-cyan-600 hover:bg-cyan-700 text-white shadow-[0_0_20px_rgba(8,145,178,0.4)]' 
              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            Devam Et <ChevronRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      )}

      {/* STEP 2: PLACEMENT TEST */}
      {step === 2 && (
        <div className="w-full max-w-3xl flex flex-col animate-in fade-in slide-in-from-right-10 duration-300 z-10">
          
          <div className="flex justify-between items-center mb-8">
            <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Soru {currentQuestion + 1} / {mockQuestions.length}</span>
            <span className="text-xs font-bold text-cyan-400 bg-cyan-500/10 px-3 py-1.5 rounded-full">Seviye Belirleme Sınavı</span>
          </div>

          <div className="bg-slate-900/80 backdrop-blur-xl border border-white/5 rounded-3xl p-8 md:p-12 shadow-2xl mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-white leading-tight mb-10">
              {mockQuestions[currentQuestion].text}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mockQuestions[currentQuestion].options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAnswer(idx)}
                  className="w-full text-left p-5 rounded-2xl border border-slate-800 bg-slate-950/50 hover:bg-slate-800 hover:border-slate-600 transition-all group flex items-center gap-4"
                >
                  <div className="w-8 h-8 rounded bg-slate-800 text-slate-400 font-bold flex items-center justify-center group-hover:bg-cyan-500 group-hover:text-black transition-colors">
                    {String.fromCharCode(65 + idx)}
                  </div>
                  <span className="text-lg font-medium text-slate-200 group-hover:text-white transition-colors">{opt}</span>
                </button>
              ))}
            </div>
          </div>
          
        </div>
      )}

      {/* STEP 3: ANALYZING LOADING */}
      {step === 3 && (
        <div className="w-full max-w-lg flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-500 z-10">
          <div className="relative mb-8">
            <div className="absolute inset-0 bg-indigo-500 rounded-full blur-2xl opacity-20 animate-pulse" />
            <div className="w-32 h-32 relative">
              <div className="absolute inset-0 border-4 border-slate-800 rounded-full" />
              <div className="absolute inset-0 border-4 border-indigo-500 rounded-full border-t-transparent animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <BrainCircuit className="w-12 h-12 text-indigo-400 animate-pulse" />
              </div>
            </div>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Yapay Zeka Sonuçlarını Analiz Ediyor...</h2>
          <p className="text-slate-400">Verdiğin cevaplara göre sana en uygun eğitim haritasını çiziyoruz.</p>
        </div>
      )}

      {/* STEP 4: RESULT & READY */}
      {step === 4 && (
        <div className="w-full max-w-2xl flex flex-col items-center text-center animate-in fade-in slide-in-from-bottom-8 duration-700 z-10">
          
          <div className="relative mb-8">
            <div className="absolute inset-0 bg-emerald-500 rounded-full blur-3xl opacity-30" />
            <div className="w-24 h-24 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center relative z-10 shadow-[0_0_30px_rgba(16,185,129,0.5)]">
              <CheckCircle2 className="w-12 h-12 text-emerald-400" />
            </div>
          </div>

          <h2 className="text-4xl md:text-5xl font-black text-white mb-4">Haritan Hazır!</h2>
          <p className="text-lg text-slate-300 mb-10 max-w-xl leading-relaxed">
            Seviye belirleme sınavından <span className="font-bold text-cyan-400">{score} doğru</span> yaptın. Zayıf ve güçlü olduğun konuları tespit ettik. Artık kendi hızında, sana özel bir maceraya hazırsın.
          </p>

          <div className="grid grid-cols-2 gap-4 w-full max-w-md mb-12">
            <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-2xl flex flex-col items-center gap-2">
              <Award className="w-6 h-6 text-amber-400" />
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Başlangıç Ligi</span>
              <span className="text-sm font-bold text-slate-200">Bronz Lig</span>
            </div>
            <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-2xl flex flex-col items-center gap-2">
              <Zap className="w-6 h-6 text-cyan-400" />
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Hediye XP</span>
              <span className="text-sm font-bold text-slate-200">+500 XP</span>
            </div>
          </div>

          <Button 
            size="lg" 
            onClick={() => router.push('/ogrenci')}
            className="w-full max-w-md h-16 rounded-2xl text-xl font-black uppercase tracking-wider bg-emerald-600 hover:bg-emerald-700 text-white shadow-[0_0_30px_rgba(16,185,129,0.4)] hover:scale-105 transition-all duration-300"
          >
            <Map className="w-6 h-6 mr-3" /> Maceraya Başla
          </Button>

        </div>
      )}

    </div>
  );
}
