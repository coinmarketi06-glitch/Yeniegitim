"use client";

import { useState, useEffect } from "react";
import { 
  BookOpen, Play, CheckCircle, Circle, FileText, ChevronRight, ChevronDown, ChevronLeft, 
  MessageSquare, Send, Sparkles, Star, User, Clock, Settings, Volume2, Maximize, Subtitles, FastForward,
  Lock, AlertCircle, Loader2, Radio, Gamepad2, Award, XCircle, ArrowLeft, RefreshCw, X, Zap, Bookmark
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TopHeader } from "@/components/layout/TopHeader";
import { useProgressionStore } from "@/features/progression";
import { createClient } from "@/utils/supabase/client";

// Interactive Exam Solver Component
interface ExamSolverProps {
  exam: any;
  onFinish: (result: any) => void;
  onClose: () => void;
  addXP: (xp: number) => void;
}

function ExamSolver({ exam, onFinish, onClose, addXP }: ExamSolverProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState((exam.duration || exam.duration_minutes || 45) * 60);
  const [examFinished, setExamFinished] = useState(false);
  const [result, setResult] = useState<any>(null);

  const questions = exam.questions || [
    {
      id: "q-default",
      type: "multiple-choice",
      subject: exam.category || "Genel Konu",
      content: "Bu sınav için soru tanımlanmadı. Lütfen admin panelinden sorular ekleyin.",
      options: ["Seçenek A", "Seçenek B", "Seçenek C", "Seçenek D"],
      correctAnswer: "Seçenek A",
      solution: "Açıklama mevcut değil."
    }
  ];

  // Timer Effect
  useEffect(() => {
    if (examFinished) return;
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
  }, [examFinished]);

  const toggleFlag = (id: string) => {
    setFlagged(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSelectOption = (option: string) => {
    setAnswers(prev => ({ ...prev, [questions[currentIdx].id]: option }));
  };

  const handleFinishExam = () => {
    setExamFinished(true);
    let correct = 0;
    let wrong = 0;
    let blank = 0;

    questions.forEach((q: any) => {
      const ans = answers[q.id];
      if (!ans || ans.trim() === "") blank++;
      else {
        if (ans === q.correctAnswer) correct++;
        else wrong++;
      }
    });

    const successRate = Math.round((correct / questions.length) * 100);
    const xpEarned = correct * 25;
    addXP(xpEarned);

    const res = {
      correct,
      wrong,
      blank,
      successRate,
      xpEarned,
      pointsEarned: correct * 10
    };
    setResult(res);
    onFinish(res);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 65; // ensure it formats properly
    const displaySeconds = secs % 60;
    return `${m < 10 ? '0' : ''}${m}:${displaySeconds < 10 ? '0' : ''}${displaySeconds}`;
  };

  const currentQuestion = questions[currentIdx];

  return (
    <div className="flex flex-col gap-6 w-full text-slate-200">
      {/* Exam Header */}
      {!examFinished ? (
        <div className="bg-[#0b0f24] border border-indigo-500/20 p-5 rounded-3xl flex justify-between items-center shadow-xl">
          <div>
            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block mb-1">
              📝 Aktif Sınav Çözülüyor
            </span>
            <h3 className="font-extrabold text-white text-sm md:text-base leading-tight">
              {exam.title}
            </h3>
          </div>
          <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/25 px-4 py-2 rounded-2xl">
            <Clock className="w-4 h-4 text-red-500 animate-pulse shrink-0" />
            <span className="text-sm font-black font-mono text-white">{formatTime(timeLeft)}</span>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900/60 border border-white/5 p-8 rounded-3xl text-center relative overflow-hidden shadow-2xl flex flex-col items-center">
          <div className="absolute top-0 right-0 w-[300px] h-[300px] rounded-full blur-[100px] opacity-10 bg-emerald-500 pointer-events-none" />
          <Award className="w-16 h-16 text-emerald-400 mb-4 drop-shadow-[0_0_12px_rgba(16,185,129,0.4)] animate-bounce" />
          <h2 className="text-2xl font-black text-white uppercase tracking-widest mb-2">SINAV TAMAMLANDI!</h2>
          <p className="text-slate-400 text-xs font-semibold max-w-md mb-6 leading-relaxed">
            Sınavınız başarıyla tamamlandı. Detaylı istatistikler ve yapay zeka destekli soru çözümleri aşağıda listelenmiştir.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-2xl mb-6">
            <div className="bg-slate-950 p-3.5 rounded-2xl border border-white/5">
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-1">Başarı Oranı</span>
              <span className="text-lg font-black text-emerald-400">% {result?.successRate}</span>
            </div>
            <div className="bg-slate-950 p-3.5 rounded-2xl border border-white/5">
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-1">Kazanılan XP</span>
              <span className="text-lg font-black text-cyan-400">+{result?.xpEarned} XP</span>
            </div>
            <div className="bg-slate-950 p-3.5 rounded-2xl border border-white/5">
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-1">Doğru / Yanlış</span>
              <span className="text-lg font-black text-white">{result?.correct} D / {result?.wrong} Y</span>
            </div>
            <div className="bg-slate-950 p-3.5 rounded-2xl border border-white/5">
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-1">Boş Soru</span>
              <span className="text-lg font-black text-amber-400">{result?.blank} Boş</span>
            </div>
          </div>

          <div className="flex gap-3">
            <Button onClick={onClose} variant="outline" className="border-white/5 text-slate-400 text-xs px-5 py-2.5 rounded-xl">
              <ArrowLeft className="w-3.5 h-3.5 mr-2" /> Kapat ve Geri Dön
            </Button>
            <Button 
              onClick={() => {
                setExamFinished(false);
                setAnswers({});
                setFlagged([]);
                setTimeLeft((exam.duration || exam.duration_minutes || 45) * 60);
                setCurrentIdx(0);
                setResult(null);
              }}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-5 py-2.5 rounded-xl"
            >
              <RefreshCw className="w-3.5 h-3.5 mr-2" /> Sınavı Tekrar Çöz
            </Button>
          </div>
        </div>
      )}

      {/* Main Testing View */}
      {!examFinished && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3 flex flex-col gap-5">
            <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 md:p-8 flex flex-col min-h-[340px] relative">
              <div className="flex justify-between items-center mb-6">
                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-3 py-1.5 rounded-full border border-indigo-500/20">
                  Konu: {currentQuestion.subject}
                </span>
                <button 
                  onClick={() => toggleFlag(currentQuestion.id)}
                  className={`flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest px-2.5 py-1.5 rounded-xl border transition-all ${
                    flagged.includes(currentQuestion.id) 
                      ? 'bg-amber-500/20 border-amber-500/30 text-amber-400' 
                      : 'bg-slate-950/80 border-white/5 text-slate-500'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5 text-amber-500" /> İşaretle
                </button>
              </div>

              <div className="flex-1 mb-6">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">Soru {currentIdx + 1} / {questions.length}</span>
                <h2 className="text-base md:text-lg font-extrabold text-white mt-3 leading-relaxed">
                  {currentQuestion.content}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {currentQuestion.options.map((option: string, idx: number) => {
                  const isSelected = answers[currentQuestion.id] === option;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectOption(option)}
                      className={`w-full p-4 rounded-xl border-2 text-left font-bold text-xs transition-all duration-150 flex items-center justify-between gap-3 ${
                        isSelected 
                          ? 'bg-indigo-500/10 border-indigo-500 shadow-[0_0_12px_rgba(99,102,241,0.15)] text-indigo-400 scale-[1.005]' 
                          : 'bg-slate-950 border-white/5 text-slate-300 hover:border-white/20'
                      }`}
                    >
                      <span>{option}</span>
                      <span className="w-5 h-5 rounded-full bg-slate-900 border border-white/10 shrink-0 flex items-center justify-center text-[9px] font-bold text-slate-500">
                        {String.fromCharCode(65 + idx)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-between items-center">
              <Button 
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx(prev => prev - 1)}
                className="border-slate-800 text-slate-400 text-xs px-4"
              >
                <ChevronLeft className="w-4 h-4 mr-2" /> Önceki
              </Button>
              
              {currentIdx === questions.length - 1 ? (
                <Button 
                  onClick={handleFinishExam}
                  className="bg-red-600 hover:bg-red-700 shadow-lg text-xs font-bold px-6"
                >
                  Sınavı Bitir
                </Button>
              ) : (
                <Button 
                  onClick={() => setCurrentIdx(prev => prev + 1)}
                  className="text-xs px-5"
                >
                  Sonraki <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </div>

          <div className="bg-[#0b0f24] border border-white/5 rounded-3xl p-5 shadow-xl flex flex-col justify-between">
            <div>
              <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">Soru Navigasyonu</h3>
              <div className="grid grid-cols-4 gap-2">
                {questions.map((q: any, idx: number) => {
                  const isAnswered = !!answers[q.id];
                  const isFlagged = flagged.includes(q.id);
                  const isCurrent = currentIdx === idx;
                  
                  let btnBg = "bg-slate-950 border-white/5 text-slate-500";
                  if (isCurrent) btnBg = "bg-indigo-500/20 border-indigo-500 text-indigo-400 font-bold";
                  else if (isFlagged) btnBg = "bg-amber-500/20 border-amber-500/30 text-amber-400";
                  else if (isAnswered) btnBg = "bg-emerald-500/20 border-emerald-500/30 text-emerald-400";

                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentIdx(idx)}
                      className={`aspect-square rounded-lg font-mono font-black text-xs border flex items-center justify-center transition-all ${btnBg}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-white/5 pt-4 mt-6 space-y-2.5 text-[9px] font-black uppercase tracking-wider text-slate-500">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-emerald-500/20 border border-emerald-500/30" />
                <span>Cevaplandı</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-amber-500/20 border border-amber-500/30" />
                <span>İşaretlendi</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-slate-950 border border-white/5" />
                <span>Boş</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Solutions Accordion list */}
      {examFinished && (
        <div className="mt-4">
          <h3 className="text-sm font-black uppercase tracking-wider text-white mb-4 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-400" /> Sınav Çözüm ve Cevap Anahtarı
          </h3>
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
            {questions.map((q: any, idx: number) => {
              const studentAns = answers[q.id];
              const isCorrect = studentAns === q.correctAnswer;
              
              return (
                <div key={q.id} className="bg-slate-900/30 border border-white/5 rounded-2xl p-5">
                  <div className="flex justify-between items-start gap-4 mb-3">
                    <div>
                      <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest block mb-1">
                        Soru {idx + 1} - {q.subject}
                      </span>
                      <h4 className="font-bold text-white text-xs md:text-sm leading-relaxed">{q.content}</h4>
                    </div>
                    {isCorrect ? (
                      <span className="text-[9px] font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded-full shrink-0 flex items-center gap-1 uppercase tracking-widest">
                        <CheckCircle className="w-3 h-3" /> DOĞRU
                      </span>
                    ) : (
                      <span className="text-[9px] font-black bg-red-500/10 text-red-400 border border-red-500/30 px-2.5 py-1 rounded-full shrink-0 flex items-center gap-1 uppercase tracking-widest">
                        <XCircle className="w-3 h-3" /> YANLIŞ / BOŞ
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                    <div className="p-3 bg-slate-950/60 rounded-xl border border-white/5 text-[11px] font-bold">
                      <span className="text-slate-500 block mb-1 uppercase tracking-wider text-[9px]">Cevabınız</span>
                      <span className={isCorrect ? 'text-emerald-400' : 'text-red-400'}>{studentAns || "Cevap verilmedi"}</span>
                    </div>
                    <div className="p-3 bg-slate-950/60 rounded-xl border border-white/5 text-[11px] font-bold">
                      <span className="text-slate-500 block mb-1 uppercase tracking-wider text-[9px]">Doğru Cevap</span>
                      <span className="text-emerald-400">{q.correctAnswer}</span>
                    </div>
                  </div>

                  {q.solution && (
                    <div className="p-3 bg-indigo-500/[0.03] rounded-xl border border-indigo-500/10 text-[11px] leading-relaxed">
                      <strong className="text-indigo-400 block mb-1 text-[9px] uppercase tracking-widest font-black">📖 Çözüm Açıklaması:</strong>
                      <p className="text-slate-400 font-semibold">{q.solution}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// Mock Course Data Structure for Offline Preview
const MOCK_COURSES = [
  {
    id: "c1",
    planId: "plan-12-sinif",
    planName: "12. Sınıf YKS Hazırlık Paketi",
    title: "12. Sınıf Tarih - Sıfırdan Zirveye",
    instructor: "Kemal Gözcü",
    instructorRole: "Tarih Başyazarı & Editör",
    progress: 65,
    lessonsCount: 18,
    completedLessons: 12,
    rating: 4.9,
    description: "Tarih dersini ezberlemekten çıkarıp mantığını kavratan, görsel hafıza teknikleri destekli YKS hazırlık kampı.",
    sections: [
      {
        id: "s1",
        title: "Bölüm 1: İslamiyet Öncesi Türk Tarihi",
        lessons: [
          { id: "l1", title: "1. İlk Türk Devletleri ve Göçler", duration: "18:45", completed: true, video: "tarih_1_1.mp4", fileUrl: "", notes: "Orta Asya göçlerinin nedenleri ve sonuçları." },
          { id: "l2", title: "2. Kavimler Göçü ve Etkileri", duration: "22:10", completed: true, video: "tarih_1_2.mp4", fileUrl: "", notes: "Roma İmparatorluğu'nun ikiye ayrılması ve feodalite." }
        ]
      },
      {
        id: "s2",
        title: "Bölüm 2: Osmanlı İmparatorluğu Kuruluş Dönemi",
        lessons: [
          { id: "l3", title: "3. Söğüt'ten Domaniç'e Beylikten Devlete", duration: "25:30", completed: true, video: "tarih_2_1.mp4", fileUrl: "", notes: "Bizans sınırlarındaki gazavat politikası." },
          { id: "l4", title: "4. Edirne'nin Fethi ve Balkan Politikası", duration: "30:15", completed: false, video: "tarih_2_2.mp4", fileUrl: "", notes: "Balkanlarda uygulanan istimalet ve iskan politikaları." },
          { id: "l5", title: "5. Ankara Savaşı ve Fetret Devri", duration: "28:40", completed: false, video: "tarih_2_3.mp4", fileUrl: "", notes: "Timur tehlikesi ve beyliklerin yeniden kurulması." }
        ]
      },
      {
        id: "s-events-mock",
        title: "🗓️ Canlı Yayınlar & Sınavlar",
        lessons: [
          { id: "l-live-mock", title: "🔴 CANLI YAYIN: İslamiyet Öncesi Soru Çözüm", duration: "Bugün 19:30", completed: false, video: "live", fileUrl: "https://meet.fetih.edu/trigonometri-cozum", notes: "Tıkla ve Canlı Derse Katıl!" },
          { id: "l-exam-mock", title: "📝 SINAV: Genel Değerlendirme Sınavı", duration: "45 Dakika", completed: false, video: "exam", fileUrl: "#", notes: "Tıkla ve Sınavı Çözmeye Başla!" }
        ]
      }
    ]
  },
  {
    id: "c2",
    planId: "plan-8-sinif",
    planName: "8. Sınıf LGS Hazırlık Paketi",
    title: "8. Sınıf LGS Matematik - Problemler Şampiyonası",
    instructor: "Selin Yılmaz",
    instructorRole: "Matematik Olimpiyat Eğitmeni",
    progress: 30,
    lessonsCount: 15,
    completedLessons: 5,
    rating: 4.8,
    description: "Sayı, kesir, yaş, işçi ve grafik problemlerini formülsüz, mantıksal modelleme metoduyla çözme rehberi.",
    sections: [
      {
        id: "s3",
        title: "Bölüm 1: Sayı ve Kesir Problemleri",
        lessons: [
          { id: "l6", title: "1. Denklem Kurma Taktikleri", duration: "24:15", completed: true, video: "mat_1_1.mp4", fileUrl: "", notes: "Matematik diline çevirme kuralları." },
          { id: "l7", title: "2. Kesir Problemlerinde Hızlı Çözüm", duration: "21:50", completed: false, video: "mat_1_2.mp4", fileUrl: "", notes: "Payda eşitleme yerine ortak kat atama metodu." }
        ]
      }
    ]
  },
  {
    id: "c-1s",
    planId: "plan-1-sinif",
    planName: "1. Sınıf Paket Aboneliği",
    title: "1. Sınıf Matematik - Eğlenceli Sayılar",
    instructor: "Elif Şahin",
    instructorRole: "İlkokul Matematik Uzmanı",
    progress: 80,
    lessonsCount: 6,
    completedLessons: 5,
    rating: 4.9,
    description: "Sayıları saymayı, temel toplama ve çıkarma işlemlerini renkli ve görsel hikayelerle öğrenme rehberi.",
    sections: [
      {
        id: "s-1s-1",
        title: "Bölüm 1: Sayıları Tanıyalım",
        lessons: [
          { id: "l-1s-1", title: "1. 1'den 20'ye Kadar Sayılar", duration: "10:15", completed: true, video: "sayilar_1.mp4", fileUrl: "", notes: "Görsel nesnelerle sayma çalışması." },
          { id: "l-1s-2", title: "2. Geriye Doğru Sayma Oyunu", duration: "08:45", completed: true, video: "sayilar_geri.mp4", fileUrl: "", notes: "Geriye doğru ritmik sayma egzersizleri." }
        ]
      },
      {
        id: "s-1s-2",
        title: "Bölüm 2: Kolay Toplama İşlemi",
        lessons: [
          { id: "l-1s-3", title: "3. Nesneleri Birleştiriyoruz", duration: "12:30", completed: true, video: "toplama_nesne.mp4", fileUrl: "", notes: "Toplama işleminin mantığı." }
        ]
      }
    ]
  },
  {
    id: "c-2s",
    planId: "plan-2-sinif",
    planName: "2. Sınıf Paket Aboneliği",
    title: "2. Sınıf Türkçe - Okuma ve Anlama",
    instructor: "Ahmet Kaya",
    instructorRole: "Sınıf Öğretmeni & Yazar",
    progress: 40,
    lessonsCount: 4,
    completedLessons: 2,
    rating: 4.8,
    description: "Akıcı okuma teknikleri, kısa hikaye analizleri ve dil bilgisi temelleri.",
    sections: [
      {
        id: "s-2s-1",
        title: "Bölüm 1: Güzel Okuma Kuralları",
        lessons: [
          { id: "l-2s-1", title: "1. Noktalama İşaretlerine Dikkat Etme", duration: "14:20", completed: true, video: "turkce_noktalama.mp4", fileUrl: "", notes: "Nokta, virgül ve soru işareti vurgusu." }
        ]
      }
    ]
  }
];

export default function StudentCoursesPage() {
  const supabase = createClient();
  const subscriptionPlanId = useProgressionStore((state) => state.subscriptionPlanId);
  const subscriptionPlanName = useProgressionStore((state) => state.subscriptionPlanName);
  const grade = useProgressionStore((state) => state.grade);
  const fullName = useProgressionStore((state) => state.fullName);

  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState(false);
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [activeLesson, setActiveLesson] = useState<any>(null);
  const [expandedSections, setExpandedSections] = useState<string[]>(["s1", "s2", "s3", "s-1", "s-2"]);

  const [activePlanId, setActivePlanId] = useState(subscriptionPlanId || "plan-1-sinif");
  const [activePlanName, setActivePlanName] = useState(subscriptionPlanName || "1. Sınıf Paket Aboneliği");
  const [activeGrade, setActiveGrade] = useState(grade || "İlkokul 1. Sınıf");

  // Video states
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [subtitlesEnabled, setSubtitlesEnabled] = useState<boolean>(false);
  const [lessonProgress, setLessonProgress] = useState<number>(45); 
  const [userNote, setUserNote] = useState<string>("");
  const [savedNotes, setSavedNotes] = useState<any[]>([
    { time: "05:12", text: "İstimalet politikası hoşgörü ve adalet esasına dayanır, fetihlerin kalıcı olmasını sağlar." },
    { time: "12:45", text: "Balkanlarda iskan politikasıyla Anadolu'daki göçebeler buraya yerleştirilmiştir." }
  ]);

  // Comment System states
  const [comments, setComments] = useState<any[]>([
    { id: 1, user: "Ahmet Koç", text: "Hocam 12. dakikadaki Edirne Kapıkulu ocağı kurulma kısmını çok iyi anlattınız, teşekkürler!", date: "2 saat önce" },
    { id: 2, user: "Zeynep Sönmez", text: "İskan ve İstimalet farkı sınavda kesin çıkar dediniz, notumu aldım.", date: "5 saat önce" }
  ]);
  const [newComment, setNewComment] = useState<string>("");

  // Arcadia Math Game states
  const addXP = useProgressionStore((state) => state.addXP);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameScore, setGameScore] = useState(0);
  const [gameTimeLeft, setGameTimeLeft] = useState(15);
  const [gameQuestion, setGameQuestion] = useState({ num1: 0, num2: 0, op: "+", ans: 0, opts: [0, 0, 0, 0] });
  const [gameOver, setGameOver] = useState(false);

  const generateGameQuestion = () => {
    const num1 = Math.floor(Math.random() * 12) + 2;
    const num2 = Math.floor(Math.random() * 12) + 2;
    const ops = ["+", "-", "*"];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let ans = 0;
    if (op === "+") ans = num1 + num2;
    else if (op === "-") ans = num1 - num2;
    else ans = num1 * num2;

    const opts = [ans];
    while (opts.length < 4) {
      const wrong = ans + (Math.floor(Math.random() * 10) - 5) * (Math.random() > 0.5 ? 1 : 2);
      if (!opts.includes(wrong) && wrong !== ans) {
        opts.push(wrong);
      }
    }
    setGameQuestion({
      num1,
      num2,
      op,
      ans,
      opts: opts.sort(() => Math.random() - 0.5)
    });
  };

  useEffect(() => {
    if (!gameStarted || gameOver) return;
    const timer = setInterval(() => {
      setGameTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setGameOver(true);
          // Reward dynamic bonus XP
          addXP(gameScore * 25);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [gameStarted, gameOver, gameScore]);

  // HTML5 Iframe game message listener (Score & progression reporting)
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'game_score') {
        const score = Number(event.data.score || 0);
        const earnedXP = score * 5; // e.g. 5 XP per game point
        addXP(earnedXP);
        
        // Mark current lesson as completed
        if (activeLesson) {
          setActiveLesson((prev: any) => ({ ...prev, completed: true }));
        }

        // Show a premium alert notification
        alert(`Tebrikler! Oyunu Tamamladınız.\nOyuncu: ${fullName || 'Öğrenci'}\nSkor: ${score}\nKazanılan Ödül: +${earnedXP} XP! 🎉`);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [activeLesson, fullName]);

  // Load actual active courses matching user's grade and plan permissions
  useEffect(() => {
    async function loadStudentCourses() {
      try {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        
        let studentPlan = subscriptionPlanId || 'free';
        let studentGrade = grade || 'İlkokul 1. Sınıf';

        if (user) {
          // 1. Fetch Student Profile for dynamic grading & plan keys
          const { data: profile } = await supabase
            .from('profiles')
            .select('subscription_plan_id, grade')
            .eq('id', user.id)
            .single();

          if (profile) {
            studentPlan = profile.subscription_plan_id || 'free';
            studentGrade = profile.grade || 'İlkokul 1. Sınıf';
            
            setActivePlanId(studentPlan);
            setActiveGrade(studentGrade);
            setActivePlanName(
              studentPlan === 'plan-12-sinif' ? '12. Sınıf YKS Hazırlık Paketi' 
              : studentPlan === 'plan-8-sinif' ? '8. Sınıf LGS Hazırlık Paketi' 
              : studentPlan === 'plan-premium' ? 'Premium Süper Paket'
              : studentPlan === 'plan-vip' ? 'VIP Sınırsız Üyelik'
              : studentPlan === 'plan-1-sinif' ? '1. Sınıf Paket Aboneliği'
              : studentPlan === 'plan-2-sinif' ? '2. Sınıf Paket Aboneliği'
              : studentPlan === 'plan-3-sinif' ? '3. Sınıf Paket Aboneliği'
              : 'Standart Üyelik'
            );
          }
        }

        // 2. Fetch instructors for profile references
        let teachersData: any[] = [];
        try {
          const { data: tData } = await supabase
            .from('profiles')
            .select('id, full_name')
            .or('role.eq.teacher,role.eq.ogretmen,role.eq.Öğretmen,rol.eq.Öğretmen');
          if (tData) teachersData = tData;
        } catch (e) {}

        // 3. Fetch courses that are published
        let dbCourses: any[] = [];
        let dbErrorState = false;
        try {
          const { data: coursesData } = await supabase
            .from('courses')
            .select('*');
          if (coursesData) dbCourses = coursesData;
        } catch (coursesError) {
          console.warn("Supabase courses query error, using local/mock fallbacks", coursesError);
          dbErrorState = true;
        }

        // 3.5 Fetch dynamic local storage courses (offline synchronization)
        let localCoursesList: any[] = [];
        try {
          const localStr = localStorage.getItem("dyn_courses");
          if (localStr) localCoursesList = JSON.parse(localStr);
        } catch (e) {}

        // Combine DB & Local courses
        let combinedCourses = [...dbCourses];
        localCoursesList.forEach((lc: any) => {
          if (!combinedCourses.some((dc: any) => dc.id === lc.id)) {
            combinedCourses.push(lc);
          }
        });

        if (combinedCourses.length === 0) {
          combinedCourses = MOCK_COURSES;
          dbErrorState = true;
        }
        setDbError(dbErrorState);

        // Fetch exams
        let dbExams: any[] = [];
        try {
          const { data: examsData } = await supabase.from('exams').select('*');
          if (examsData) dbExams = examsData;
        } catch (e) {}

        let localExamsList: any[] = [];
        try {
          const localExStr = localStorage.getItem("dyn_exams");
          if (localExStr) localExamsList = JSON.parse(localExStr);
        } catch (e) {}

        const combinedExams = [...dbExams];
        localExamsList.forEach((le: any) => {
          if (!combinedExams.some((de: any) => de.id === le.id)) {
            combinedExams.push(le);
          }
        });

        // 3.8 Fetch events (for webinars etc.)
        let eventsData: any[] = [];
        try {
          const courseIds = combinedCourses.map((c: any) => c.id);
          const { data: evData } = await supabase
            .from('events')
            .select('*')
            .in('course_id', courseIds);
          if (evData) eventsData = evData;
        } catch (evErr) {}

        // Filter by grade and subscription
        const normalizeGrade = (g: string) => {
          if (!g) return "";
          return g.replace("İlkokul ", "").replace("Ortaokul ", "").trim().toLowerCase();
        };

        const filteredCourses = combinedCourses.filter((c: any) => {
          const gradeMatch = normalizeGrade(c.grade) === normalizeGrade(studentGrade);
          const planMatch = 
            studentPlan === 'plan-premium' || 
            studentPlan === 'plan-vip' || 
            c.subscription_plan_id === studentPlan || 
            c.subscription_plan_id === 'free' ||
            !c.subscription_plan_id ||
            (normalizeGrade(c.grade) === '1. sınıf' && studentPlan === 'plan-1-sinif') ||
            (normalizeGrade(c.grade) === '2. sınıf' && studentPlan === 'plan-2-sinif') ||
            (normalizeGrade(c.grade) === '3. sınıf' && studentPlan === 'plan-3-sinif') ||
            (normalizeGrade(c.grade) === '8. sınıf' && studentPlan === 'plan-8-sinif') ||
            (normalizeGrade(c.grade) === '12. sınıf' && studentPlan === 'plan-12-sinif');

          return gradeMatch && planMatch;
        });

        const mapped = filteredCourses.map((c: any) => {
          const t = (teachersData || []).find((pr: any) => pr.id === c.teacher_id);
          const rawSections = c.sections || [];
          
          const normalizedSections = rawSections.map((sec: any) => {
            const lessonsList = sec.lessons || sec.lectures || [];
            const normalizedLessons = lessonsList.map((l: any) => ({
              id: l.id,
              title: l.title,
              duration: l.duration || "15:00",
              type: l.type || (l.video ? "video" : ""),
              video: l.video || (l.videos?.[0]?.title) || "",
              fileUrl: l.fileUrl || (l.videos?.[0]?.url) || "",
              notes: l.notes || l.description || "Konu anlatım özeti.",
              code: l.code || "",
              difficulty: l.difficulty || "",
              subject: l.subject || "",
              completed: false
            }));

            // Inject matching exams into this section
            const sectionExams = combinedExams.filter((ex: any) => ex.course_id === c.id && ex.section_id === sec.id);
            sectionExams.forEach((ex: any) => {
              if (!normalizedLessons.some((l: any) => l.id === ex.id)) {
                normalizedLessons.push({
                  id: ex.id,
                  title: ex.title,
                  duration: `${ex.duration || ex.duration_minutes || 45} Dakika`,
                  type: "exam",
                  video: "exam",
                  fileUrl: "#",
                  questions: ex.questions || [],
                  completed: false,
                  notes: "Sınav Soruları ve Çözüm Açıklamaları"
                });
              }
            });

            return {
              id: sec.id,
              title: sec.title,
              lessons: normalizedLessons
            };
          });

          // Canlı yayın etkinliklerini de ekle
          const courseEvents = eventsData.filter((ev: any) => ev.course_id === c.id);
          if (courseEvents.length > 0) {
            const eventLessons = courseEvents.map((ev: any) => {
              const isMeeting = ev.type === 'meeting';
              const evDate = new Date(ev.event_date);
              const dateFormatted = `${evDate.toLocaleDateString('tr-TR')} ${evDate.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}`;
              return {
                id: ev.id,
                title: isMeeting ? `🔴 CANLI DERS: ${ev.title}` : `📝 SINAV: ${ev.title}`,
                duration: dateFormatted,
                type: isMeeting ? 'live' : 'exam',
                video: isMeeting ? 'live' : 'exam',
                fileUrl: ev.location || '#',
                notes: isMeeting ? 'Tıkla ve Canlı Derse Katıl!' : 'Tıkla ve Sınavı Çözmeye Başla!',
                completed: false
              };
            });
            normalizedSections.push({
              id: `events-${c.id}`,
              title: "🗓️ Canlı Yayınlar & Sınavlar",
              lessons: eventLessons
            });
          }

          return {
            id: c.id,
            planId: c.subscription_plan_id,
            planName: c.subscription_plan_id === 'plan-1-sinif' ? '1. Sınıf Paket Aboneliği' : c.subscription_plan_id === 'plan-8-sinif' ? '8. Sınıf LGS Hazırlık Paketi' : c.subscription_plan_id === 'plan-12-sinif' ? '12. Sınıf YKS Hazırlık Paketi' : 'Diğer Paketler',
            title: c.title,
            instructor: t ? t.full_name : "Uzman Eğitmen",
            instructorRole: "KapasiteMax Eğitim Uzmanı",
            progress: 45,
            lessonsCount: normalizedSections.reduce((acc: number, s: any) => acc + s.lessons.length, 0),
            completedLessons: Math.floor(normalizedSections.reduce((acc: number, s: any) => acc + s.lessons.length, 0) * 0.40),
            rating: 4.9,
            description: c.description || "",
            sections: normalizedSections,
            sort_order: Number(c.sort_order || 0)
          };
        });

        const sorted = mapped.sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0));
        setCourses(sorted);
        if (sorted.length > 0) {
          setSelectedCourse(sorted[0]);
          if (sorted[0].sections?.[0]?.lessons?.[0]) {
            setActiveLesson(sorted[0].sections[0].lessons[0]);
          }
        }
      } catch (err) {
        console.error("General student course loading error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadStudentCourses();
  }, [supabase]);

  const toggleSection = (id: string) => {
    setExpandedSections(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleAddNote = () => {
    if (!userNote.trim()) return;
    const timeMark = `${Math.floor(Math.random() * 20 + 5)}:00`;
    setSavedNotes(prev => [...prev, { time: timeMark, text: userNote }]);
    setUserNote("");
  };

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    setComments(prev => [
      ...prev,
      { id: Date.now(), user: "Sen (Akıncı)", text: newComment, date: "Şimdi" }
    ]);
    setNewComment("");
  };

  const handleLessonSelect = (lesson: any) => {
    setActiveLesson(lesson);
    setLessonProgress(Math.floor(Math.random() * 80 + 10)); 
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-[#050814] text-slate-400">
        <Loader2 className="w-10 h-10 animate-spin text-emerald-500 mb-4" />
        <p className="text-sm">Aktif müfredatınız hazırlanıyor...</p>
      </div>
    );
  }

  // Active video resolution: Play real URL if available, else play standard mock name or show visual mock controls
  const activeVideoUrl = activeLesson?.fileUrl || (activeLesson?.video?.startsWith('http') ? activeLesson.video : null);
  const isGame = activeLesson?.type === 'game' || activeLesson?.video === 'game';
  const isExam = activeLesson?.type === 'exam' || activeLesson?.video === 'exam';

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth bg-[#050814]">
      {/* Background neon glows */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[180px] opacity-10 pointer-events-none bg-indigo-500" />
      
      <TopHeader role="student" />

      <div className="max-w-7xl mx-auto w-full p-4 md:p-12 flex flex-col gap-10 pb-32 relative z-10">
        
        {/* DB Warning Alert */}
        {dbError && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-3xl backdrop-blur-xl flex items-center gap-3">
            <AlertCircle className="w-6 h-6 text-red-400 shrink-0" />
            <span className="text-xs font-semibold text-slate-400">Önizleme Modu Aktif. Gerçek zamanlı profil yetkileriniz Supabase veritabanına bağlanamadı, simülasyon modu devrede.</span>
          </div>
        )}

        {/* Empty State: If Student has no matching courses in active pack/grade */}
        {courses.length === 0 ? (
          <div className="bg-[#0b0f24]/50 border border-white/5 p-12 rounded-3xl text-center flex flex-col items-center justify-center gap-4 max-w-2xl mx-auto backdrop-blur-md">
            <div className="w-16 h-16 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-2 shadow-2xl">
              <Lock className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-black text-white uppercase tracking-wider">Henüz Erişim Yetkiniz Yok</h2>
            <p className="text-xs text-slate-400 font-semibold leading-relaxed max-w-md">
              Mevcut sınıf seviyeniz (<span className="text-emerald-400">{activeGrade}</span>) ve abonelik paketiniz (<span className="text-emerald-400">{activePlanName}</span>) düzeyinde yayında olan bir müfredat bulunamadı.
            </p>
            <div className="flex gap-4 mt-4">
              <Link href="/ogrenci/abonelik">
                <Button className="bg-gradient-to-r from-indigo-600 to-violet-600 border-0 text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-lg shadow-indigo-600/20">
                  Paketlerimi Yönet
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline" className="border-white/5 text-slate-400 hover:text-white px-6 py-2.5 rounded-xl text-xs">
                  Ana Sayfaya Dön
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Course Header Switcher */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-slate-900/40 border border-white/5 p-6 rounded-3xl backdrop-blur-xl">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs text-slate-500 font-extrabold uppercase tracking-widest block">Aktif Kurslarım ({courses.length})</span>
                  <div className="flex flex-wrap items-center gap-3 mt-1.5">
                    {courses.map(course => (
                      <button 
                        key={course.id}
                        onClick={() => {
                          setSelectedCourse(course);
                          const firstLec = course.sections?.[0]?.lessons?.[0];
                          if (firstLec) setActiveLesson(firstLec);
                        }}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                          selectedCourse?.id === course.id 
                            ? 'bg-emerald-500 text-slate-950 border-emerald-500 shadow-md shadow-emerald-500/10' 
                            : 'bg-slate-950/80 text-slate-400 border-white/5 hover:border-white/20'
                        }`}
                      >
                        {course.title}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              
              {selectedCourse && (
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <span className="text-xs text-slate-500 font-bold block mb-1">Kurs İlerleme Oranı</span>
                    <span className="text-sm font-black text-white">% {selectedCourse.progress || 0} Tamamlandı</span>
                  </div>
                  <div className="w-32 h-3 bg-slate-950 border border-white/5 rounded-full overflow-hidden shrink-0">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${selectedCourse.progress || 0}%` }} />
                  </div>
                </div>
              )}
            </div>

            {selectedCourse && activeLesson && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* LEFT: Video Player */}
                <div className="lg:col-span-2 flex flex-col gap-6">
                  
                  {/* Content Container (Video Player / Game Console / Exam Solver) */}
                  {isExam ? (
                    <ExamSolver 
                      exam={activeLesson}
                      addXP={addXP}
                      onFinish={(res) => {
                        // Mark active lesson as completed when exam completes successfully
                        setActiveLesson((prev: any) => ({ ...prev, completed: true }));
                      }}
                      onClose={() => {
                        // Go back to the first video lesson in the section
                        const firstVid = selectedCourse.sections?.[0]?.lessons?.[0];
                        if (firstVid) setActiveLesson(firstVid);
                      }}
                    />
                  ) : isGame ? (
                    <div className="relative aspect-video w-full bg-[#070b1e] rounded-3xl overflow-hidden border border-amber-500/25 group shadow-2xl flex flex-col shadow-amber-500/[0.04]">
                      {/* Arcadia Game HUD */}
                      <div className="bg-slate-950 p-4 border-b border-white/5 flex items-center justify-between z-10">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center border border-amber-500/30 text-amber-400">
                            <Gamepad2 className="w-4.5 h-4.5" />
                          </div>
                          <div>
                            <h3 className="text-xs font-black text-white uppercase tracking-wider">{activeLesson.title}</h3>
                            <span className="text-[9px] font-black text-slate-500 block uppercase tracking-widest mt-0.5">
                              🎮 HTML5 Eğitsel Oyun Konsolu
                            </span>
                          </div>
                        </div>
                        
                        {gameStarted && !gameOver && (
                          <div className="flex items-center gap-4">
                            <div className="text-[10px] text-slate-400 font-bold">Skor: <span className="text-amber-400 text-xs font-black">{gameScore}</span></div>
                            <div className="bg-red-500/10 border border-red-500/20 px-3 py-1 rounded-xl flex items-center gap-1.5 text-[10px] font-black font-mono text-red-400">
                              ⏱️ {gameTimeLeft}s
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Content Frame */}
                      <div className="flex-1 flex w-full relative min-h-[300px]">
                        {activeLesson.code ? (
                          <iframe 
                            srcDoc={`<script>window.studentName = ${JSON.stringify(fullName || "Öğrenci Oyuncu")};</script>` + 
                              activeLesson.code
                                .replace(/{{fullName}}/g, fullName || "Öğrenci Oyuncu")
                                .replace(/{{studentName}}/g, fullName || "Öğrenci Oyuncu")
                                .replace(/{{ogrIsim}}/g, fullName || "Öğrenci Oyuncu")
                            } 
                            title={activeLesson.title} 
                            className="w-full h-full border-none bg-transparent"
                            sandbox="allow-scripts"
                          />
                        ) : activeLesson.gameUrl ? (
                          <iframe 
                            src={`${activeLesson.gameUrl}${activeLesson.gameUrl.includes('?') ? '&' : '?'}studentName=${encodeURIComponent(fullName || "Öğrenci Oyuncu")}`} 
                            title={activeLesson.title} 
                            className="w-full h-full border-none bg-transparent"
                            sandbox="allow-scripts allow-same-origin"
                          />
                        ) : (
                          /* Interactive Fetih Arcadia Math Challenge Game Fallback */
                          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 bg-gradient-to-br from-[#0c0f24] to-[#050814] text-center">
                            {!gameStarted ? (
                              <div className="max-w-md flex flex-col items-center gap-4 animate-in fade-in duration-300">
                                <div className="w-14 h-14 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shadow-xl shadow-amber-500/10 mb-2">
                                  <Gamepad2 className="w-7 h-7 text-amber-400" />
                                </div>
                                <h4 className="text-base font-black text-white uppercase tracking-wider">MATEMATİK HIZ MÜCADELESİ</h4>
                                <p className="text-xs text-slate-400 leading-relaxed font-semibold max-w-sm">
                                  15 saniye içerisinde önüne gelen dört işlem sorularını en hızlı şekilde cevapla. Her doğru cevap hanene **+25 XP** kazandırır!
                                </p>
                                <Button 
                                  onClick={() => {
                                    setGameScore(0);
                                    setGameTimeLeft(15);
                                    setGameOver(false);
                                    setGameStarted(true);
                                    generateGameQuestion();
                                  }}
                                  className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 border-0 text-slate-950 font-black px-8 py-3 rounded-2xl text-xs shadow-lg shadow-amber-500/20 mt-2"
                                >
                                  Mücadeleyi Başlat ⚡
                                </Button>
                              </div>
                            ) : gameOver ? (
                              <div className="max-w-md flex flex-col items-center gap-4 animate-in zoom-in-95 duration-255">
                                <Award className="w-16 h-16 text-amber-400 drop-shadow-[0_0_15px_rgba(245,158,11,0.4)] animate-bounce mb-1" />
                                <h4 className="text-lg font-black text-white uppercase tracking-widest">SÜRE DOLDU!</h4>
                                <p className="text-xs text-slate-400 font-semibold">
                                  Harika bir iş çıkardın! Toplamda <span className="text-amber-400 font-black">{gameScore}</span> doğru işlem tamamlayarak ödüller kazandın.
                                </p>
                                <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-2xl text-xs font-black text-amber-400 px-6 mt-1 uppercase tracking-wider">
                                  🏆 Kazanılan Ödül: +{gameScore * 25} XP!
                                </div>
                                <div className="flex gap-3 mt-4">
                                  <Button 
                                    onClick={() => {
                                      setGameStarted(false);
                                      setGameOver(false);
                                    }}
                                    variant="outline"
                                    className="border-white/5 text-slate-400 text-xs rounded-xl"
                                  >
                                    Menüye Dön
                                  </Button>
                                  <Button 
                                    onClick={() => {
                                      setGameScore(0);
                                      setGameTimeLeft(15);
                                      setGameOver(false);
                                      setGameStarted(true);
                                      generateGameQuestion();
                                    }}
                                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl"
                                  >
                                    Tekrar Oyna
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <div className="max-w-md w-full flex flex-col items-center gap-6 animate-in slide-in-from-bottom-3 duration-200">
                                <span className="text-[10px] font-black tracking-widest text-amber-500 uppercase">
                                  İŞLEMİ HESAPLA
                                </span>
                                
                                <div className="bg-slate-950/80 border border-white/5 rounded-3xl p-6 px-12 text-3xl md:text-4xl font-black text-white tracking-widest shadow-inner shadow-black font-mono">
                                  {gameQuestion.num1} {gameQuestion.op} {gameQuestion.num2} = ?
                                </div>

                                <div className="grid grid-cols-2 gap-4 w-full max-w-sm mt-2">
                                  {gameQuestion.opts.map((opt, oIdx) => (
                                    <button
                                      key={oIdx}
                                      onClick={() => {
                                        if (opt === gameQuestion.ans) {
                                          setGameScore(prev => prev + 1);
                                          generateGameQuestion();
                                        } else {
                                          setGameTimeLeft(prev => Math.max(0, prev - 2));
                                          generateGameQuestion();
                                        }
                                      }}
                                      className="bg-slate-950 hover:bg-[#0b0f24] border border-white/5 hover:border-amber-500/30 p-4 rounded-2xl text-base font-bold text-white transition-all shadow-md hover:scale-[1.01]"
                                    >
                                      {opt}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="relative aspect-video w-full bg-slate-950 rounded-3xl overflow-hidden border border-white/10 group shadow-2xl">
                      {activeVideoUrl ? (
                        <video 
                          src={activeVideoUrl} 
                          className="w-full h-full object-cover" 
                          controls 
                          autoPlay
                        />
                      ) : activeLesson.video === 'live' ? (
                        /* Canlı Yayın Katılım Bekleme Ekranı */
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#0c061e] to-[#04020a]">
                          <div className="absolute top-4 left-4 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                            <span className="text-[10px] font-black tracking-widest text-red-500 uppercase">CANLI YAYIN BEKLENİYOR</span>
                          </div>
                          <Radio className="w-16 h-16 text-red-500 animate-bounce mb-4" />
                          <span className="text-sm text-slate-200 font-bold tracking-wide">{activeLesson.title}</span>
                          <span className="text-xs text-slate-500 font-semibold mt-1">Yayın Başlangıcı: {activeLesson.duration}</span>
                          
                          <a href={activeLesson.fileUrl} target="_blank" rel="noopener noreferrer" className="mt-6">
                            <Button className="bg-gradient-to-r from-red-600 to-rose-600 border-0 text-white font-bold px-8 py-3 rounded-2xl text-xs shadow-lg shadow-red-600/30 animate-pulse">
                              Canlı Yayına Katıl
                            </Button>
                          </a>
                        </div>
                      ) : (
                        /* Dummy player simulation */
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-slate-950 to-slate-900">
                          <Play className="w-20 h-20 text-emerald-400 animate-pulse glow-cyan-text mb-4" />
                          <span className="text-sm text-slate-350 font-bold tracking-wide">{activeLesson.title}</span>
                          {activeLesson.video && (
                            <span className="text-[10px] text-slate-500 mt-2 font-mono bg-slate-900/80 px-3 py-1 rounded-full border border-white/5 flex items-center gap-1">
                              🎬 Dosya: {activeLesson.video}
                            </span>
                          )}
                          
                          {subtitlesEnabled && (
                            <div className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-black/85 px-6 py-2 rounded-xl text-center text-sm font-semibold border border-white/5 max-w-md animate-bounce">
                              "Birim çember üzerindeki trigonometrik oranları kavradıktan sonra formülleri ezberlemeye ihtiyacınız kalmayacak."
                            </div>
                          )}
                        </div>
                      )}

                      {/* Top HUD */}
                      <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 to-transparent flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">{selectedCourse.title}</span>
                        <span className="text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-3 py-1 rounded-full uppercase tracking-wider">
                          Video Süresi: {activeLesson.duration}
                        </span>
                      </div>

                      {/* Custom Player controls */}
                      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent flex flex-col gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-mono text-slate-400">08:12</span>
                          <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden cursor-pointer">
                            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${lessonProgress}%` }} />
                          </div>
                          <span className="text-xs font-mono text-slate-400">{activeLesson.duration}</span>
                        </div>

                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-4">
                            <button className="text-slate-400 hover:text-white transition-colors">
                              <Play className="w-5 h-5 fill-current" />
                            </button>
                            <button className="text-slate-400 hover:text-white transition-colors">
                              <Volume2 className="w-5 h-5" />
                            </button>
                          </div>

                          <div className="flex items-center gap-4">
                            <button 
                              onClick={() => setPlaybackRate(prev => prev === 1 ? 1.5 : prev === 1.5 ? 2 : 1)}
                              className="text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-350 px-2.5 py-1 rounded-lg border border-white/5 flex items-center gap-1.5"
                            >
                              <FastForward className="w-3.5 h-3.5" /> {playbackRate}x
                            </button>

                            <button 
                              onClick={() => setSubtitlesEnabled(!subtitlesEnabled)}
                              className={`p-1.5 rounded-lg border transition-all ${
                                subtitlesEnabled ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-slate-800 border-white/5 text-slate-400'
                              }`}
                            >
                              <Subtitles className="w-4 h-4" />
                            </button>

                            <button className="text-slate-400 hover:text-white transition-colors">
                              <Maximize className="w-5 h-5" />
                            </button>
                          </div>
                        </div>

                      </div>
                    </div>
                  )}

                  {/* Instructor & PDFs details */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    
                    {/* Instructor Info */}
                    <div className="bg-[#0b0f24]/60 border border-white/5 p-6 rounded-3xl">
                      <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-4">Öğretmen Bilgisi</h4>
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-slate-900 flex items-center justify-center border border-white/10 shrink-0">
                          <User className="w-6 h-6 text-slate-400" />
                        </div>
                        <div>
                          <span className="block font-bold text-slate-200 text-sm leading-tight">{selectedCourse.instructor}</span>
                          <span className="block text-[10px] text-slate-500 font-semibold mt-0.5">{selectedCourse.instructorRole}</span>
                        </div>
                      </div>
                    </div>

                    {/* Materials Download Panel */}
                    <div className="bg-[#0b0f24]/60 border border-white/5 p-6 rounded-3xl md:col-span-2 flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-2">Ders Dokümanları</h4>
                        <span className="block text-sm font-bold text-slate-200 truncate max-w-[280px]">
                          {activeLesson.notes || "Ünite Özet Notları.pdf"}
                        </span>
                        <span className="text-[10px] text-slate-500 font-semibold">Tüm konu özetini ve çözümlü ÖSYM sorularını içerir.</span>
                      </div>
                      
                      <Button 
                        variant="outline" 
                        onClick={() => alert(`${activeLesson.notes || 'Ders Notu'} indiriliyor...`)}
                        className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 shrink-0"
                      >
                        <FileText className="w-4 h-4 mr-2" /> PDF İndir
                      </Button>
                    </div>

                  </div>

                  {/* Comment & Q/A Area */}
                  <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 md:p-8 relative overflow-hidden">
                    <h3 className="text-lg font-black uppercase tracking-wider flex items-center gap-2 text-white mb-6">
                      <MessageSquare className="w-5 h-5 text-emerald-400" /> Ders Yorumları ({comments.length})
                    </h3>
                    
                    <div className="flex gap-4 mb-8">
                      <input 
                        type="text"
                        placeholder="Hocaya ders hakkında soru sor veya yorum yap..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                        className="flex-1 bg-slate-950 border border-white/5 px-5 py-3 rounded-2xl text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                      />
                      <Button onClick={handleAddComment}>
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="space-y-4 max-h-60 overflow-y-auto pr-1">
                      {comments.map((comm) => (
                        <div key={comm.id} className="p-4 bg-slate-950 border border-white/5 rounded-2xl animate-in slide-in-from-bottom-2 duration-200">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-xs font-black text-slate-300">{comm.user}</span>
                            <span className="text-[10px] text-slate-500 font-bold">{comm.date}</span>
                          </div>
                          <p className="text-xs text-slate-400 leading-relaxed font-semibold">{comm.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                {/* RIGHT: Sections & Notes Panel */}
                <div className="flex flex-col gap-6">
                  
                  {/* Premium Notes Card */}
                  <Card padding="md" className="bg-[#0b0f24] border-white/5 flex flex-col shadow-xl relative overflow-hidden">
                    <h3 className="text-sm font-black uppercase tracking-widest text-white mb-4 flex items-center gap-2">
                      <Star className="w-5 h-5 text-amber-400 animate-pulse" /> Derse Özel Notlarım
                    </h3>
                    
                    <div className="flex gap-2 mb-4">
                      <input 
                        type="text"
                        placeholder="Videoda not almak istediğiniz anı yazın..."
                        value={userNote}
                        onChange={(e) => setUserNote(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
                        className="flex-1 bg-slate-950 border border-white/5 px-4 py-2.5 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
                      />
                      <Button size="sm" onClick={handleAddNote} className="px-4">Not Al</Button>
                    </div>

                    <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
                      {savedNotes.map((note, i) => (
                        <div key={i} className="p-3 bg-slate-950 border border-white/5 rounded-xl flex gap-3 items-start animate-in zoom-in-95">
                          <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-mono shrink-0">
                            {note.time}
                          </span>
                          <p className="text-[11px] text-slate-400 font-semibold leading-relaxed">{note.text}</p>
                        </div>
                      ))}
                    </div>
                  </Card>

                  {/* Playlist Tree Accordion */}
                  <Card padding="md" className="bg-[#0b0f24] border-white/5 shadow-2xl flex-1 flex flex-col">
                    <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">Müfredat Playlist</h3>
                    
                    <div className="space-y-4 overflow-y-auto max-h-[500px] pr-1">
                      {selectedCourse.sections.map((section: any) => {
                        const isExpanded = expandedSections.includes(section.id);
                        const lessonsList = section.lessons || section.lectures || [];

                        return (
                          <div key={section.id} className="border border-white/5 rounded-2xl overflow-hidden">
                            {/* Section Toggle */}
                            <button 
                              onClick={() => toggleSection(section.id)}
                              className="w-full bg-slate-950/80 px-4 py-3 flex justify-between items-center text-left hover:bg-slate-900 transition-colors"
                            >
                              <span className="text-xs font-bold text-slate-300 leading-snug">{section.title}</span>
                              {isExpanded ? <ChevronDown className="w-4 h-4 text-slate-500" /> : <ChevronRight className="w-4 h-4 text-slate-500" />}
                            </button>

                            {/* Lessons List under Section */}
                            {isExpanded && (
                              <div className="bg-slate-950/30 p-2 divide-y divide-white/5 animate-in slide-in-from-top-2 duration-150 flex flex-col gap-1.5">
                                {lessonsList.map((lesson: any) => {
                                  const isActive = activeLesson?.id === lesson.id;
                                  
                                  const isGame = lesson.type === 'game' || lesson.video === 'game';
                                  const isExam = lesson.type === 'exam' || lesson.video === 'exam';
                                  
                                  let IconComponent = Play;
                                  let iconColor = "text-emerald-400";
                                  let activeStyle = "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.08)]";
                                  let typeLabel = "🎥 Video";
                                  let labelBg = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";

                                  if (isGame) {
                                    IconComponent = Gamepad2;
                                    iconColor = "text-amber-400";
                                    activeStyle = "bg-amber-500/10 border border-amber-500/30 text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.08)]";
                                    typeLabel = "🎮 Oyun";
                                    labelBg = "bg-amber-500/10 text-amber-400 border-amber-500/20";
                                  } else if (isExam) {
                                    IconComponent = FileText;
                                    iconColor = "text-indigo-400";
                                    activeStyle = "bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.08)]";
                                    typeLabel = "📝 Sınav";
                                    labelBg = "bg-indigo-500/10 text-indigo-400 border-indigo-500/20";
                                  }

                                  return (
                                    <button
                                      key={lesson.id}
                                      onClick={() => handleLessonSelect(lesson)}
                                      className={`w-full flex items-center justify-between p-3 rounded-xl text-left transition-all border ${
                                        isActive 
                                          ? activeStyle
                                          : 'hover:bg-white/5 border-transparent text-slate-400'
                                      }`}
                                    >
                                      <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
                                          isActive 
                                            ? isGame ? 'bg-amber-500/15 border-amber-500/30' : isExam ? 'bg-indigo-500/15 border-indigo-500/30' : 'bg-emerald-500/15 border-emerald-500/30'
                                            : 'bg-slate-900 border-white/5'
                                        }`}>
                                          <IconComponent className={`w-4 h-4 ${iconColor} ${isActive && !isExam && !isGame ? 'animate-pulse' : ''}`} />
                                        </div>
                                        <div className="flex flex-col">
                                          <span className={`text-xs font-bold leading-tight ${isActive ? 'text-white' : 'text-slate-350'}`}>
                                            {lesson.title}
                                          </span>
                                          <span className="text-[10px] text-slate-500 mt-1 font-mono">{lesson.duration}</span>
                                        </div>
                                      </div>
                                      
                                      <span className={`text-[9.5px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${labelBg}`}>
                                        {typeLabel}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </Card>

                </div>

              </div>
            )}
          </>
        )}

      </div>
    </main>
  );
}
