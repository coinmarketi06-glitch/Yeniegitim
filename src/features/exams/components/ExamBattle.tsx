"use client";

import { useEffect } from "react";
import { Shield, Swords, CheckCircle2, XCircle, Trophy, Home, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuestions } from "../api/queries";
import { useBattleEngine } from "../core/engine/useBattleEngine";

export function ExamBattle() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const quizId = searchParams.get("quizId");
  
  // Fetch Questions from React Query
  const { data: queryData, isLoading } = useQuestions(quizId);
  const questions = queryData?.questions || [];
  const currentQuizId = queryData?.activeQuizId || null;

  // Consume Engine (Isolates all logic, state, and mutations)
  const { state, currentQuestion, isVictory, actions } = useBattleEngine(currentQuizId, questions);
  
  const {
    playerHP,
    enemyHP,
    score,
    isFinished,
    currentQuestionIdx,
    selectedAnswer,
    isChecked,
    isCorrect
  } = state;

  // Handle immediate battle finish if HP drops to 0
  useEffect(() => {
    if (isChecked && (playerHP <= 0 || enemyHP <= 0) && !isFinished) {
      const timer = setTimeout(() => actions.triggerFinish(), 1500);
      return () => clearTimeout(timer);
    }
  }, [isChecked, playerHP, enemyHP, isFinished, actions]);

  if (isFinished) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0f1c] text-slate-200 overflow-hidden relative">
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full blur-[200px] pointer-events-none ${isVictory ? 'bg-amber-500/20' : 'bg-red-500/20'}`} />
        
        <div className="z-10 bg-slate-800/60 backdrop-blur-xl border border-white/10 p-12 rounded-3xl max-w-lg w-full text-center flex flex-col items-center">
          {isVictory ? (
            <>
              <Trophy className="w-24 h-24 text-amber-400 mb-6 drop-shadow-[0_0_15px_rgba(251,191,36,0.6)]" />
              <h1 className="text-4xl font-black text-white uppercase tracking-widest mb-2">ZAFER!</h1>
              <p className="text-slate-400 mb-8">Düşman hattını başarıyla yardın komutan.</p>
              
              <div className="w-full bg-slate-900/50 rounded-2xl p-6 border border-white/5 mb-8 flex justify-around">
                <div>
                  <div className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-1">Kazanılan XP</div>
                  <div className="text-2xl font-black text-cyan-400">+{score} XP</div>
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-1">Kalan Can</div>
                  <div className="text-2xl font-black text-emerald-400">%{playerHP}</div>
                </div>
              </div>
            </>
          ) : (
            <>
              <XCircle className="w-24 h-24 text-red-500 mb-6 drop-shadow-[0_0_15px_rgba(239,68,68,0.6)]" />
              <h1 className="text-4xl font-black text-white uppercase tracking-widest mb-2">HEZİMET</h1>
              <p className="text-slate-400 mb-8">Düşman savunması çok güçlüydü. Geri çekil ve hazırlan.</p>
              
              <div className="w-full bg-slate-900/50 rounded-2xl p-6 border border-white/5 mb-8 flex justify-around">
                <div>
                  <div className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-1">Kazanılan XP</div>
                  <div className="text-2xl font-black text-slate-500">+0 XP</div>
                </div>
              </div>
            </>
          )}

          <Button onClick={() => router.push('/ogrenci')} size="lg" className="w-full py-4 text-lg">
            <Home className="w-5 h-5 mr-2" /> KARARGÂHA DÖN
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading || !currentQuestion) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0f1c]">
        <div className="text-center flex flex-col items-center">
          {isLoading ? (
            <>
              <Loader2 className="w-12 h-12 animate-spin text-cyan-500 mb-4" />
              <p className="text-slate-400">Savaş alanı hazırlanıyor (Sorular yükleniyor)...</p>
            </>
          ) : (
            <>
              <Shield className="w-12 h-12 text-slate-500 mb-4" />
              <p className="text-slate-400">Bu bölgede savaşacak düşman (soru) bulunamadı.</p>
              <Button onClick={() => router.push('/ogrenci')} className="mt-4">Geri Dön</Button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-[#0a0f1c] text-slate-200 overflow-hidden relative">
      
      {/* Dynamic Background */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/black-scales.png')] opacity-10 pointer-events-none" />
      <div className={`absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[150px] opacity-20 pointer-events-none transition-colors duration-1000 ${isChecked ? (isCorrect ? 'bg-emerald-500' : 'bg-red-500') : 'bg-cyan-500'}`} />
      
      {/* Top Header (Combat HUD) */}
      <header className="h-24 bg-slate-900/80 backdrop-blur-xl border-b border-white/10 flex items-center justify-between px-6 lg:px-12 z-20 shrink-0">
        
        {/* Player HP */}
        <div className="flex-1 max-w-xs">
          <div className="flex justify-between items-end mb-2">
            <span className="font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-2">
              <Shield className="w-5 h-5" /> Akıncı (Sen)
            </span>
            <span className="text-xs font-bold text-slate-400">{playerHP} HP</span>
          </div>
          <div className="h-4 w-full bg-slate-800 rounded-full border border-white/5 overflow-hidden shadow-inner">
            <div className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-500" style={{ width: `${playerHP}%` }} />
          </div>
        </div>

        {/* VS / Timer */}
        <div className="flex flex-col items-center justify-center px-8">
          <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center shadow-lg mb-1 relative">
            <Swords className="w-6 h-6 text-slate-400" />
          </div>
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">SAVAŞ</span>
        </div>

        {/* Enemy HP */}
        <div className="flex-1 max-w-xs text-right">
          <div className="flex justify-between items-end mb-2">
            <span className="text-xs font-bold text-slate-400">{enemyHP} HP</span>
            <span className="font-bold text-red-500 uppercase tracking-widest flex items-center gap-2">
              Bizans Kuşatması <Shield className="w-5 h-5" />
            </span>
          </div>
          <div className="h-4 w-full bg-slate-800 rounded-full border border-white/5 overflow-hidden shadow-inner transform rotate-180">
            <div className="h-full bg-gradient-to-l from-red-600 to-orange-500 transition-all duration-500" style={{ width: `${enemyHP}%` }} />
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 relative z-10">
        <div className="w-full max-w-3xl flex flex-col items-center">
          
          {/* Question Counter */}
          <div className="mb-8 px-4 py-1.5 bg-slate-800/80 border border-white/10 rounded-full text-xs font-bold text-slate-400 tracking-widest uppercase">
            Dalga {currentQuestionIdx + 1} / {questions.length}
          </div>

          {/* Question Text */}
          <h2 className="text-2xl md:text-4xl font-bold text-white text-center leading-tight mb-12 drop-shadow-lg">
            {currentQuestion.content}
          </h2>

          {/* Options Grid */}
          <div className={`w-full grid gap-4 ${currentQuestion.type === 'true_false' ? 'grid-cols-2' : 'grid-cols-1 md:grid-cols-2'}`}>
            {currentQuestion.options.map((option: any, idx: number) => {
              const isSelected = selectedAnswer === option;
              let btnClass = "bg-slate-800/60 border-white/10 hover:border-cyan-500/50 hover:bg-slate-800";
              
              if (isChecked) {
                if (option === currentQuestion.correctAnswer) {
                  btnClass = "bg-emerald-500/20 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.3)] text-emerald-400";
                } else if (isSelected) {
                  btnClass = "bg-red-500/20 border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)] text-red-400";
                } else {
                  btnClass = "bg-slate-900/40 border-white/5 opacity-50 grayscale";
                }
              } else if (isSelected) {
                btnClass = "bg-cyan-500/20 border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.3)] text-cyan-400 scale-[1.02]";
              }

              return (
                <button
                  key={idx}
                  onClick={() => actions.selectAnswer(option)}
                  disabled={isChecked}
                  className={`w-full p-6 rounded-2xl border-2 text-lg font-bold text-left transition-all duration-300 flex items-center justify-between ${btnClass}`}
                >
                  <span>{option}</span>
                  {isChecked && option === currentQuestion.correctAnswer && <CheckCircle2 className="w-6 h-6 text-emerald-400" />}
                  {isChecked && isSelected && option !== currentQuestion.correctAnswer && <XCircle className="w-6 h-6 text-red-400" />}
                </button>
              );
            })}
          </div>

        </div>
      </main>

      {/* Bottom Action Bar */}
      <footer className="h-32 border-t border-white/5 bg-[#0a0f1c]/90 backdrop-blur-xl flex items-center justify-center px-6 shrink-0 relative z-20">
        
        {/* Feedback Panel (Slides up when checked) */}
        {isChecked && (
          <div className={`absolute top-0 left-0 w-full h-full flex items-center justify-between px-12 transition-colors ${isCorrect ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}>
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center ${isCorrect ? 'bg-emerald-500' : 'bg-red-500'}`}>
                {isCorrect ? <CheckCircle2 className="w-10 h-10 text-white" /> : <XCircle className="w-10 h-10 text-white" />}
              </div>
              <div>
                <h3 className={`text-2xl font-black uppercase tracking-widest ${isCorrect ? 'text-emerald-400' : 'text-red-400'}`}>
                  {isCorrect ? 'MÜKEMMEL VURUŞ!' : 'AĞIR HASAR!'}
                </h3>
                <p className={`text-sm font-bold ${isCorrect ? 'text-emerald-500/70' : 'text-red-500/70'}`}>
                  {isCorrect ? 'Düşman büyük hasar aldı.' : `Doğru Cevap: ${currentQuestion.correctAnswer}`}
                </p>
              </div>
            </div>
            
            <Button onClick={actions.nextQuestion} size="lg" className="px-12 py-6 text-xl">
              DEVAM ET
            </Button>
          </div>
        )}

        {/* Normal Check Button */}
        {!isChecked && (
          <div className="w-full max-w-3xl flex justify-end">
            <Button 
              onClick={actions.checkAnswer} 
              disabled={!selectedAnswer}
              size="lg" 
              className="px-16 py-6 text-xl rounded-2xl shadow-cyan-500/25"
            >
              KONTROL ET
            </Button>
          </div>
        )}
      </footer>

    </div>
  );
}
