"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { 
  FileText, HelpCircle, ArrowLeft, Loader2, Plus, 
  Trash2, Award, ListOrdered, CheckSquare, ArrowRightLeft, 
  Type, LayoutTemplate, AlignLeft, CheckCircle, AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import Link from "next/link";

export default function QuizDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const supabase = createClient();
  const quizId = params.id as string;

  const [quizInfo, setQuizInfo] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function fetchQuizDetails() {
    setLoading(true);
    setErrorMessage("");

    // 1. Fetch Quiz Info
    const { data: quiz, error: quizError } = await supabase
      .from('quizzes')
      .select('*')
      .eq('id', quizId)
      .single();

    if (quizError) {
      console.error(quizError);
      setErrorMessage("Quiz bilgileri alınamadı: " + quizError.message);
      setLoading(false);
      return;
    }
    setQuizInfo(quiz);

    // 2. Fetch Quiz Questions
    const { data: qList, error: qError } = await supabase
      .from('questions')
      .select('*')
      .eq('quiz_id', quizId)
      .order('created_at', { ascending: true });

    if (qError) {
      console.error(qError);
      setErrorMessage("Sorular yüklenirken hata oluştu: " + qError.message);
    } else if (qList) {
      setQuestions(qList);
    }

    setLoading(false);
  }

  useEffect(() => {
    if (quizId) {
      fetchQuizDetails();
    }
  }, [quizId]);

  const handleDeleteQuestion = async (questionId: string) => {
    if (!confirm("Bu soruyu tamamen silmek istediğinize emin misiniz? Bu işlem geri alınamaz.")) return;

    setIsDeleting(questionId);
    setErrorMessage("");
    
    const { error } = await supabase
      .from('questions')
      .delete()
      .eq('id', questionId);

    if (error) {
      console.error(error);
      setErrorMessage("Soru silinirken hata oluştu: " + error.message);
    } else {
      setSuccessMessage("Soru başarıyla silindi!");
      setTimeout(() => setSuccessMessage(""), 3000);
      setQuestions(questions.filter(q => q.id !== questionId));
    }
    setIsDeleting(null);
  };

  const getQuestionTypeBadge = (type: string) => {
    switch (type) {
      case "multiple_choice":
        return (
          <span className="flex items-center gap-1 text-[10px] text-cyan-400 bg-cyan-950/40 border border-cyan-900/50 px-2.5 py-1 rounded-md font-bold">
            <CheckSquare className="w-3.5 h-3.5" /> Çoktan Seçmeli
          </span>
        );
      case "true_false":
        return (
          <span className="flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-950/40 border border-emerald-900/50 px-2.5 py-1 rounded-md font-bold">
            <ArrowRightLeft className="w-3.5 h-3.5" /> Doğru / Yanlış
          </span>
        );
      case "fill_blank":
        return (
          <span className="flex items-center gap-1 text-[10px] text-purple-400 bg-purple-950/40 border border-purple-900/50 px-2.5 py-1 rounded-md font-bold">
            <Type className="w-3.5 h-3.5" /> Boşluk Doldurma
          </span>
        );
      case "matching":
        return (
          <span className="flex items-center gap-1 text-[10px] text-pink-400 bg-pink-950/40 border border-pink-900/50 px-2.5 py-1 rounded-md font-bold">
            <LayoutTemplate className="w-3.5 h-3.5" /> Eşleştirme
          </span>
        );
      case "sorting":
        return (
          <span className="flex items-center gap-1 text-[10px] text-amber-400 bg-amber-950/40 border border-amber-900/50 px-2.5 py-1 rounded-md font-bold">
            <ListOrdered className="w-3.5 h-3.5" /> Sıralama
          </span>
        );
      case "open_ended":
        return (
          <span className="flex items-center gap-1 text-[10px] text-rose-400 bg-rose-950/40 border border-rose-900/50 px-2.5 py-1 rounded-md font-bold">
            <AlignLeft className="w-3.5 h-3.5" /> Açık Uçlu
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1 text-[10px] text-slate-400 bg-slate-900/50 border border-slate-800 px-2.5 py-1 rounded-md font-bold">
            <HelpCircle className="w-3.5 h-3.5" /> Standart Soru
          </span>
        );
    }
  };

  const renderAnswerDetails = (q: any) => {
    switch (q.type) {
      case "multiple_choice":
        const options = Array.isArray(q.options) ? q.options : [];
        const correctAnswers = Array.isArray(q.correct_answer) 
          ? q.correct_answer 
          : [q.correct_answer];
        
        return (
          <div className="flex flex-col gap-2 mt-3">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Seçenekler ve Doğru Cevap:</span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-1">
              {options.map((opt: string, idx: number) => {
                const isCorrect = correctAnswers.includes(opt);
                return (
                  <div 
                    key={idx} 
                    className={`flex items-center gap-2 p-3 rounded-lg border text-sm transition-all ${
                      isCorrect 
                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-medium" 
                        : "bg-slate-950 border-slate-900 text-slate-400"
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                      isCorrect ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-slate-500"
                    }`}>
                      {String.fromCharCode(65 + idx)}
                    </div>
                    <span className="flex-1 truncate">{opt}</span>
                    {isCorrect && <CheckCircle className="w-4 h-4 shrink-0" />}
                  </div>
                );
              })}
            </div>
          </div>
        );

      case "true_false":
        const isTrueCorrect = q.correct_answer === true || q.correct_answer === "true";
        return (
          <div className="flex flex-col gap-2 mt-3">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Doğru Yanıt:</span>
            <div className="flex gap-4 mt-1">
              <div className={`flex-1 py-2.5 rounded-lg border text-center font-bold text-sm ${
                isTrueCorrect 
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" 
                  : "bg-slate-950/40 border-slate-900 text-slate-600"
              }`}>
                DOĞRU
              </div>
              <div className={`flex-1 py-2.5 rounded-lg border text-center font-bold text-sm ${
                !isTrueCorrect 
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" 
                  : "bg-slate-950/40 border-slate-900 text-slate-600"
              }`}>
                YANLIŞ
              </div>
            </div>
          </div>
        );

      case "fill_blank":
        return (
          <div className="flex flex-col gap-2 mt-3">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Beklenen Doğru Kelime / Cümle:</span>
            <div className="bg-slate-950 border border-slate-900 p-3 rounded-lg flex items-center gap-2 mt-1">
              <span className="text-sm font-semibold text-emerald-400 bg-emerald-950/30 border border-emerald-900/50 px-2 py-0.5 rounded">
                Cevap
              </span>
              <span className="text-sm text-slate-300 font-mono">{q.correct_answer || "Boş"}</span>
            </div>
          </div>
        );

      case "matching":
        const pairs = Array.isArray(q.correct_answer) ? q.correct_answer : [];
        return (
          <div className="flex flex-col gap-2 mt-3">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Eşleşen Doğru Çiftler:</span>
            <div className="flex flex-col gap-2 mt-1">
              {pairs.map((pair: any, idx: number) => (
                <div key={idx} className="grid grid-cols-2 gap-4 items-center bg-slate-950 border border-slate-900 p-3 rounded-lg text-sm">
                  <div className="text-slate-300 font-medium truncate">{pair.left}</div>
                  <div className="text-emerald-400 font-semibold flex items-center gap-2 border-l border-slate-800 pl-4 truncate">
                    <span className="text-slate-600 font-bold shrink-0">→</span> {pair.right}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case "sorting":
        const items = Array.isArray(q.correct_answer) ? q.correct_answer : [];
        return (
          <div className="flex flex-col gap-2 mt-3">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Doğru Sıralama Düzeni:</span>
            <div className="flex flex-col gap-2 mt-1">
              {items.map((item: string, idx: number) => (
                <div key={idx} className="flex items-center gap-3 bg-slate-950 border border-slate-900 p-3 rounded-lg text-sm">
                  <span className="w-6 h-6 rounded bg-slate-900 border border-slate-800 flex items-center justify-center text-xs font-bold text-slate-400">
                    {idx + 1}
                  </span>
                  <span className="text-slate-300">{item}</span>
                </div>
              ))}
            </div>
          </div>
        );

      case "open_ended":
        const rubricText = typeof q.correct_answer === "object" && q.correct_answer !== null
          ? q.correct_answer.rubric
          : q.correct_answer;
        return (
          <div className="flex flex-col gap-2 mt-3">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Değerlendirme Kriteri (Rubrik):</span>
            <div className="bg-slate-950/60 border border-slate-900 p-3 rounded-lg text-xs text-slate-400 italic leading-relaxed mt-1">
              {rubricText || "Kriter belirtilmemiş."}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-[#050505] text-slate-400">
        <Loader2 className="w-10 h-10 animate-spin text-cyan-500 mb-4" />
        <p className="text-sm">Quiz detayları ve sorular yükleniyor...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#050505] min-h-screen overflow-y-auto p-8 lg:p-10">
      <div className="max-w-4xl mx-auto flex flex-col gap-8">
        
        {/* Navigation & Header */}
        <div className="flex flex-col gap-4">
          <button 
            onClick={() => router.push("/ogretmen/dersler")} 
            className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors self-start bg-slate-900/50 hover:bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Quizlere Geri Dön
          </button>

          {quizInfo && (
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-cyan-500" />
              <div>
                <span className="text-[10px] uppercase tracking-wider text-cyan-400 font-extrabold bg-cyan-950/40 border border-cyan-900/50 px-2.5 py-1 rounded-md mb-2 inline-block">
                  Quiz Konusu: {quizInfo.topic}
                </span>
                <h1 className="text-2xl font-black text-white">{quizInfo.title}</h1>
                <p className="text-xs text-slate-400 mt-1">
                  Oluşturulma: <span className="text-slate-300">{new Date(quizInfo.created_at).toLocaleDateString('tr-TR')}</span>
                </p>
              </div>

              <div className="flex items-center gap-4 shrink-0 w-full md:w-auto mt-2 md:mt-0">
                <div className="flex items-center gap-6 bg-slate-950/50 border border-slate-800/80 px-5 py-3 rounded-xl mr-2">
                  <div className="flex flex-col items-center">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Soru</span>
                    <span className="text-xl font-bold text-white mt-0.5">{questions.length}</span>
                  </div>
                  <div className="w-px h-8 bg-slate-850" />
                  <div className="flex flex-col items-center">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Toplam XP</span>
                    <span className="text-xl font-extrabold text-indigo-400 mt-0.5">
                      {questions.reduce((sum, q) => sum + (q.xp_reward || 0), 0)} XP
                    </span>
                  </div>
                </div>

                <Link href={`/ogretmen/soru-olusturucu?quizId=${quizId}`}>
                  <Button className="bg-cyan-600 hover:bg-cyan-700 text-white border-0 font-bold px-4 py-2.5 rounded-lg flex items-center gap-2 shadow-[0_0_15px_rgba(8,145,178,0.3)] shrink-0">
                    <Plus className="w-4 h-4" /> Soru Ekle
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Global Notifications */}
        {successMessage && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3 rounded-xl text-sm flex items-center gap-2 animate-in fade-in duration-200">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            <span className="font-medium">{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm flex items-center gap-2 animate-in fade-in duration-200">
            <AlertCircle className="w-4 h-4 text-red-500" />
            <span className="font-medium">{errorMessage}</span>
          </div>
        )}

        {/* Questions Section */}
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-cyan-400" /> Quiz Soru Bankası Listesi ({questions.length})
            </h2>
          </div>

          {questions.length > 0 ? (
            <div className="flex flex-col gap-6">
              {questions.map((q, index) => (
                <div 
                  key={q.id} 
                  className="bg-slate-900 border border-slate-800 hover:border-slate-750 transition-all rounded-2xl p-6 shadow-xl relative overflow-hidden"
                >
                  {/* Card Header with badges and delete action */}
                  <div className="flex justify-between items-center border-b border-slate-850 pb-4 mb-4">
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-lg bg-slate-850 border border-slate-800 flex items-center justify-center text-xs font-black text-slate-300">
                        {index + 1}
                      </span>
                      {getQuestionTypeBadge(q.type)}
                      <span className="flex items-center gap-1 text-[10px] text-indigo-400 bg-indigo-950/30 border border-indigo-900/50 px-2 py-0.5 rounded-md font-semibold">
                        <Award className="w-3 h-3" /> {q.xp_reward || 0} XP
                      </span>
                    </div>

                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => handleDeleteQuestion(q.id)}
                      disabled={isDeleting === q.id}
                      className="h-8 w-8 text-red-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg"
                    >
                      {isDeleting === q.id ? (
                        <Loader2 className="w-4 h-4 animate-spin text-red-500" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </Button>
                  </div>

                  {/* Question Content */}
                  <div className="text-slate-100 font-semibold text-base leading-relaxed mb-4">
                    {q.content}
                  </div>

                  {/* Answers render depending on question type */}
                  {renderAnswerDetails(q)}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 border border-dashed border-slate-800 rounded-2xl bg-slate-900/20 text-center">
              <HelpCircle className="w-12 h-12 text-slate-700 mb-4 opacity-50" />
              <h3 className="text-base font-bold text-slate-300">Bu Quizde Soru Bulunmuyor</h3>
              <p className="text-xs text-slate-500 max-w-sm mt-1 mb-6">Bu sınava henüz hiç soru eklenmemiş. Aşağıdaki butonu kullanarak ilk sorunuzu hemen oluşturabilirsiniz.</p>
              <Link href={`/ogretmen/soru-olusturucu?quizId=${quizId}`}>
                <Button className="bg-cyan-600 hover:bg-cyan-700 text-white border-0 font-bold px-5">
                  <Plus className="w-4 h-4 mr-2" /> İlk Soruyu Oluştur
                </Button>
              </Link>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
