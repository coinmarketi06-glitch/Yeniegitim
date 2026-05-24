"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { 
  Save, LayoutTemplate, Type, AlignLeft, CheckSquare, 
  ArrowRightLeft, ListOrdered, FileEdit, Plus, Trash2, 
  Loader2, Search, ArrowLeft
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function QuestionBuilderPage() {
  const router = useRouter();
  const supabase = createClient();

  // Selections
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [selectedQuiz, setSelectedQuiz] = useState<string>("");
  const [loadingInitial, setLoadingInitial] = useState(true);
  
  const [questionType, setQuestionType] = useState("multiple_choice");
  const [content, setContent] = useState("");
  const [xpReward, setXpReward] = useState<number>(10);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // Type Specific States
  // Multiple Choice
  const [mcOptions, setMcOptions] = useState([{ id: 1, text: "", isCorrect: true }, { id: 2, text: "", isCorrect: false }]);
  // True False
  const [tfAnswer, setTfAnswer] = useState(true);
  // Fill Blank
  const [blankAnswer, setBlankAnswer] = useState("");
  // Matching
  const [matchingPairs, setMatchingPairs] = useState([{ id: 1, left: "", right: "" }]);
  // Sorting
  const [sortingItems, setSortingItems] = useState([{ id: 1, text: "" }, { id: 2, text: "" }]);
  // Open Ended
  const [rubric, setRubric] = useState("");

  useEffect(() => {
    async function fetchQuizzes() {
      const { data } = await supabase.from('quizzes').select('*').order('created_at', { ascending: false });
      
      const queryParams = new URLSearchParams(window.location.search);
      const quizIdParam = queryParams.get("quizId");

      if (data && data.length > 0) {
        setQuizzes(data);
        if (quizIdParam && data.some(q => q.id === quizIdParam)) {
          setSelectedQuiz(quizIdParam);
        } else {
          setSelectedQuiz(data[0].id);
        }
      } else {
        // Fallback or empty state
        setQuizzes([]);
      }
      setLoadingInitial(false);
    }
    fetchQuizzes();
  }, [supabase]);

  const handleSave = async () => {
    if (!selectedQuiz) {
      alert("Lütfen önce bir Sınav/Quiz seçin."); return;
    }
    if (!content) {
      alert("Soru metni boş bırakılamaz."); return;
    }

    setIsSubmitting(true);
    setSuccessMsg("");

    let optionsJson: any = null;
    let correctJson: any = null;

    switch (questionType) {
      case "multiple_choice":
        optionsJson = mcOptions.map(o => o.text);
        correctJson = mcOptions.filter(o => o.isCorrect).map(o => o.text);
        // Correct answers should be a single string if only one is correct, but let's stick to string or array as needed.
        // Actually for simplicity, if only one is correct, store it directly:
        correctJson = correctJson.length === 1 ? correctJson[0] : correctJson;
        break;
      case "true_false":
        optionsJson = [true, false];
        correctJson = tfAnswer;
        break;
      case "fill_blank":
        correctJson = blankAnswer;
        break;
      case "matching":
        correctJson = matchingPairs.map(p => ({ left: p.left, right: p.right }));
        break;
      case "sorting":
        correctJson = sortingItems.map(i => i.text); // Kaydedilen sıra doğru sıra kabul edilir
        break;
      case "open_ended":
        correctJson = { rubric };
        break;
    }

    const { error } = await supabase.from('questions').insert({
      quiz_id: selectedQuiz,
      type: questionType,
      content,
      options: optionsJson,
      correct_answer: correctJson,
      xp_reward: xpReward
    });

    setIsSubmitting(false);

    if (error) {
      console.error(error);
      alert("Soru kaydedilirken bir hata oluştu: " + error.message);
    } else {
      setSuccessMsg("Soru başarıyla veritabanına kaydedildi!");
      setContent("");
      
      // Auto clear message after 3 seconds
      setTimeout(() => setSuccessMsg(""), 3000);
    }
  };

  const qTypes = [
    { id: 'multiple_choice', name: 'Çoktan Seçmeli', icon: <CheckSquare className="w-5 h-5" /> },
    { id: 'true_false', name: 'Doğru / Yanlış', icon: <ArrowRightLeft className="w-5 h-5" /> },
    { id: 'fill_blank', name: 'Boşluk Doldurma', icon: <Type className="w-5 h-5" /> },
    { id: 'matching', name: 'Eşleştirme', icon: <LayoutTemplate className="w-5 h-5" /> },
    { id: 'sorting', name: 'Sıralama', icon: <ListOrdered className="w-5 h-5" /> },
    { id: 'open_ended', name: 'Açık Uçlu', icon: <AlignLeft className="w-5 h-5" /> },
  ];

  if (loadingInitial) {
    return <div className="flex-1 flex items-center justify-center min-h-screen bg-[#050505]"><Loader2 className="w-10 h-10 animate-spin text-cyan-500" /></div>;
  }

  return (
    <div className="flex-1 bg-[#050505] min-h-screen overflow-y-auto">
      
      {/* Top Navigation Bar */}
      <div className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-6 md:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => router.back()} className="text-slate-400 hover:text-white px-2">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <FileEdit className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-lg font-bold text-white leading-tight">Soru Oluşturucu</h1>
              <span className="text-xs text-slate-400">Gelişmiş 6 farklı format desteği</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {successMsg && <span className="text-sm font-semibold text-emerald-400 hidden md:block animate-in fade-in">{successMsg}</span>}
          <Button onClick={handleSave} disabled={isSubmitting} className="bg-cyan-600 hover:bg-cyan-700 text-white border-0 px-6 font-bold shadow-[0_0_20px_rgba(8,145,178,0.3)]">
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />} 
            Sisteme Kaydet
          </Button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-6 md:p-8 flex flex-col gap-8">
        
        {/* Step 1: Meta Settings */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2">
            <span className="bg-slate-800 text-slate-300 w-6 h-6 rounded-full flex items-center justify-center text-xs">1</span> 
            Sınav ve Puan Ayarları
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-slate-300">Hangi Sınav/Teste Eklenecek?</label>
              {quizzes.length > 0 ? (
                <select 
                  value={selectedQuiz}
                  onChange={(e) => setSelectedQuiz(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-sm text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
                >
                  {quizzes.map(q => (
                    <option key={q.id} value={q.id}>{q.title} ({q.topics?.name || 'Genel'})</option>
                  ))}
                </select>
              ) : (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm">
                  Sistemde henüz bir sınav/quiz bulunmuyor. Önce veritabanına bir quiz eklemelisiniz.
                </div>
              )}
            </div>
            
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-slate-300">Soru Başına Verilecek XP</label>
              <input 
                type="number" 
                value={xpReward}
                onChange={(e) => setXpReward(Number(e.target.value))}
                className="bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-sm text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Step 2: Question Type */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2">
            <span className="bg-slate-800 text-slate-300 w-6 h-6 rounded-full flex items-center justify-center text-xs">2</span> 
            Soru Formatını Seçin
          </h2>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {qTypes.map(qt => (
              <button 
                key={qt.id}
                onClick={() => setQuestionType(qt.id)}
                className={`flex flex-col items-center justify-center gap-3 p-5 rounded-xl border-2 transition-all duration-200 ${
                  questionType === qt.id 
                    ? "bg-cyan-500/10 border-cyan-500 text-cyan-400" 
                    : "bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700 hover:text-slate-300"
                }`}
              >
                {qt.icon}
                <span className="text-sm font-semibold">{qt.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Step 3: Content Builder */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col gap-6">
          <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
            <span className="bg-slate-800 text-slate-300 w-6 h-6 rounded-full flex items-center justify-center text-xs">3</span> 
            Soru İçeriği ve Cevaplar
          </h2>
          
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-300">Soru Metni</label>
            <textarea 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Sorunuzu buraya yazın..."
              className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors min-h-[120px] resize-y"
            />
          </div>

          {/* DYNAMIC FORMS BASED ON TYPE */}
          <div className="mt-4 pt-6 border-t border-slate-800">
            
            {/* 1. Multiple Choice */}
            {questionType === "multiple_choice" && (
              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-semibold text-white">Seçenekler</h3>
                  <Button variant="outline" size="sm" onClick={() => setMcOptions([...mcOptions, { id: Date.now(), text: "", isCorrect: false }])} className="border-slate-700 text-xs">
                    <Plus className="w-3 h-3 mr-1" /> Şık Ekle
                  </Button>
                </div>
                {mcOptions.map((opt, idx) => (
                  <div key={opt.id} className="flex items-center gap-3">
                    <input 
                      type="radio" 
                      name="correct_mc" 
                      checked={opt.isCorrect} 
                      onChange={() => setMcOptions(mcOptions.map(o => ({ ...o, isCorrect: o.id === opt.id })))}
                      className="w-5 h-5 accent-cyan-500 cursor-pointer"
                    />
                    <input 
                      type="text" 
                      placeholder={`${String.fromCharCode(65 + idx)} Şıkkı...`}
                      value={opt.text}
                      onChange={(e) => setMcOptions(mcOptions.map(o => o.id === opt.id ? { ...o, text: e.target.value } : o))}
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-lg py-2.5 px-4 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                    {mcOptions.length > 2 && (
                      <Button variant="ghost" size="icon" onClick={() => setMcOptions(mcOptions.filter(o => o.id !== opt.id))} className="text-red-400 hover:text-red-300 hover:bg-red-500/10">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* 2. True False */}
            {questionType === "true_false" && (
              <div className="flex flex-col gap-4">
                <h3 className="text-sm font-semibold text-white">Doğru Cevap Nedir?</h3>
                <div className="flex gap-4">
                  <button onClick={() => setTfAnswer(true)} className={`flex-1 py-4 rounded-xl border-2 font-bold text-lg transition-all ${tfAnswer === true ? "bg-emerald-500/10 border-emerald-500 text-emerald-400" : "bg-slate-950 border-slate-800 text-slate-500"}`}>
                    DOĞRU
                  </button>
                  <button onClick={() => setTfAnswer(false)} className={`flex-1 py-4 rounded-xl border-2 font-bold text-lg transition-all ${tfAnswer === false ? "bg-red-500/10 border-red-500 text-red-400" : "bg-slate-950 border-slate-800 text-slate-500"}`}>
                    YANLIŞ
                  </button>
                </div>
              </div>
            )}

            {/* 3. Fill Blank */}
            {questionType === "fill_blank" && (
              <div className="flex flex-col gap-4">
                <div className="bg-indigo-500/10 border border-indigo-500/20 p-4 rounded-xl mb-2">
                  <p className="text-xs text-indigo-300">İpucu: Soru metninin içine öğrencinin doldurmasını istediğiniz yere ___ (alt tireler) veya [bosluk] yazabilirsiniz.</p>
                </div>
                <label className="text-sm font-medium text-slate-300">Beklenen Doğru Kelime/Cümle</label>
                <input 
                  type="text" 
                  placeholder="Örn: 1453"
                  value={blankAnswer}
                  onChange={(e) => setBlankAnswer(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg py-3 px-4 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            )}

            {/* 4. Matching */}
            {questionType === "matching" && (
              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-sm font-semibold text-white">Eşleştirme Çiftleri</h3>
                  <Button variant="outline" size="sm" onClick={() => setMatchingPairs([...matchingPairs, { id: Date.now(), left: "", right: "" }])} className="border-slate-700 text-xs">
                    <Plus className="w-3 h-3 mr-1" /> Çift Ekle
                  </Button>
                </div>
                {matchingPairs.map((pair, idx) => (
                  <div key={pair.id} className="flex items-center gap-3">
                    <span className="text-slate-500 font-bold w-6 text-center">{idx + 1}.</span>
                    <input type="text" placeholder="Sol taraf (Örn: Fatih Sultan Mehmet)" value={pair.left} onChange={(e) => setMatchingPairs(matchingPairs.map(p => p.id === pair.id ? { ...p, left: e.target.value } : p))} className="flex-1 bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-sm text-white" />
                    <ArrowRightLeft className="w-4 h-4 text-slate-600 shrink-0" />
                    <input type="text" placeholder="Sağ taraf (Örn: İstanbul'un Fethi)" value={pair.right} onChange={(e) => setMatchingPairs(matchingPairs.map(p => p.id === pair.id ? { ...p, right: e.target.value } : p))} className="flex-1 bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-sm text-white" />
                    {matchingPairs.length > 1 && (
                      <Button variant="ghost" size="icon" onClick={() => setMatchingPairs(matchingPairs.filter(p => p.id !== pair.id))} className="text-red-400 hover:text-red-300">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* 5. Sorting */}
            {questionType === "sorting" && (
              <div className="flex flex-col gap-4">
                 <div className="flex justify-between items-center mb-2">
                  <h3 className="text-sm font-semibold text-white">Doğru Sıralama</h3>
                  <Button variant="outline" size="sm" onClick={() => setSortingItems([...sortingItems, { id: Date.now(), text: "" }])} className="border-slate-700 text-xs">
                    <Plus className="w-3 h-3 mr-1" /> Öğe Ekle
                  </Button>
                </div>
                <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-xl mb-2">
                  <p className="text-xs text-amber-300">Öğeleri yukarıdan aşağıya doğru **doğru sıralamada** girin. Sistem öğrenciye gösterirken bunları otomatik karıştıracaktır.</p>
                </div>
                {sortingItems.map((item, idx) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-300">{idx + 1}</div>
                    <input type="text" placeholder="Sıralanacak öğe..." value={item.text} onChange={(e) => setSortingItems(sortingItems.map(i => i.id === item.id ? { ...i, text: e.target.value } : i))} className="flex-1 bg-slate-950 border border-slate-800 rounded-lg py-2.5 px-4 text-sm text-white" />
                    {sortingItems.length > 2 && (
                      <Button variant="ghost" size="icon" onClick={() => setSortingItems(sortingItems.filter(i => i.id !== item.id))} className="text-red-400 hover:text-red-300">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* 6. Open Ended */}
            {questionType === "open_ended" && (
              <div className="flex flex-col gap-4">
                <label className="text-sm font-medium text-slate-300">Değerlendirme Kriteri (Öğretmen İçin)</label>
                <textarea 
                  value={rubric}
                  onChange={(e) => setRubric(e.target.value)}
                  placeholder="Bu sorunun tam puan alması için öğrencinin metninde hangi anahtar kelimeler/fikirler olmalı?"
                  className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-slate-200 focus:outline-none focus:border-cyan-500 min-h-[100px]"
                />
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}
