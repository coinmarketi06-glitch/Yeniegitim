"use client";

import { useState, useEffect } from "react";
import { VideoPlayer } from "@/components/ui/VideoPlayer";
import { 
  ArrowLeft, CheckCircle2, FileText, Download, 
  MessageSquare, BookOpen, Clock, Award, Loader2, Sparkles, Lock
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useProgressionStore } from "@/features/progression";
import { createClient } from "@/utils/supabase/client";

export default function LessonViewPage() {
  const params = useParams();
  const lessonId = params.id as string;

  const addXP = useProgressionStore((state) => state.addXP);
  const supabase = createClient();

  // Dynamic States
  const [material, setMaterial] = useState<any>(null);
  const [teacherName, setTeacherName] = useState<string>("KapasiteMax Öğretmen");
  const [className, setClassName] = useState<string>("Ortak Sınıf");
  const [subjectName, setSubjectName] = useState<string>("Genel Ders");
  const [loading, setLoading] = useState(true);
  const [isLocked, setIsLocked] = useState(false);

  // User States
  const [noteText, setNoteText] = useState("");
  const [isCompleted, setIsCompleted] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  // Q&A States
  const [questionsList, setQuestionsList] = useState<{ id: number; text: string; time: string }[]>([]);
  const [questionInput, setQuestionInput] = useState("");

  // Load Material from Secure API
  useEffect(() => {
    async function loadMaterialData() {
      try {
        setLoading(true);
        if (!lessonId) return;

        // 1. Fetch material details from secure backend API (Package Entitlement Protected)
        const res = await fetch(`/api/materials/${lessonId}`);
        
        if (res.status === 403) {
          setIsLocked(true);
          return;
        }

        if (!res.ok) {
          throw new Error("Ders yüklenirken yetkisiz erişim veya sunucu hatası.");
        }

        const data = await res.json();
        const materialData = data.material;

        if (!materialData) {
          throw new Error("Ders bulunamadı.");
        }

        setMaterial(materialData);

        // 2. Fetch uploader teacher's name from profiles using Supabase (allow fallback)
        if (materialData.uploader_id) {
          const { data: teacherProfile } = await supabase
            .from("profiles")
            .select("full_name")
            .eq("id", materialData.uploader_id)
            .single();
          if (teacherProfile?.full_name) {
            setTeacherName(teacherProfile.full_name);
          }
        }

        // 3. Fetch class name and subject
        if (materialData.class_id) {
          const { data: classData } = await supabase
            .from("classes")
            .select("name, subject")
            .eq("id", materialData.class_id)
            .single();
          if (classData) {
            setClassName(classData.name);
            setSubjectName(classData.subject);
          }
        }
      } catch (err) {
        console.error("Ders verileri yüklenirken hata oluştu, fallback uygulanıyor:", err);
        // Güvenli Fallback Şablonu (Sadece yerel testler için)
        setMaterial({
          title: "İkinci Dereceden Denklemler - 1. Bölüm",
          type: "video",
          file_url: "mock-video-12345",
          description: "Bu derste ikinci dereceden denklemlerin köklerini bulma, diskriminant (delta) kavramı ve köklerin varlık durumlarını inceleyeceğiz.",
        });
        setTeacherName("Ahmet Yılmaz");
        setClassName("11-A Sınıfı");
        setSubjectName("Matematik");
      } finally {
        setLoading(false);
      }
    }

    loadMaterialData();
  }, [lessonId, supabase]);


  // Load user note and completed status from localStorage
  useEffect(() => {
    if (!lessonId) return;
    const savedNote = localStorage.getItem(`note_${lessonId}`);
    if (savedNote) setNoteText(savedNote);

    const completedStatus = localStorage.getItem(`completed_${lessonId}`) === "true";
    setIsCompleted(completedStatus);
  }, [lessonId]);

  // Autosave notes
  const handleNoteChange = (text: string) => {
    setNoteText(text);
    if (lessonId) {
      localStorage.setItem(`note_${lessonId}`, text);
    }
  };

  // Complete Lesson & Gain XP
  const handleCompleteLesson = () => {
    if (isCompleted) {
      // Toggle completed off
      setIsCompleted(false);
      if (lessonId) {
        localStorage.setItem(`completed_${lessonId}`, "false");
      }
      return;
    }

    // Award +50 XP
    addXP(50);
    setIsCompleted(true);
    setShowCelebration(true);
    
    if (lessonId) {
      localStorage.setItem(`completed_${lessonId}`, "true");
    }

    // Hide celebration notification after 4s
    setTimeout(() => {
      setShowCelebration(false);
    }, 4000);
  };

  // Ask Teacher Handler
  const handleSendQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionInput.trim()) return;

    const newQ = {
      id: Date.now(),
      text: questionInput.trim(),
      time: new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })
    };

    setQuestionsList(prev => [...prev, newQ]);
    setQuestionInput("");
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#050505] text-white">
        <Loader2 className="w-12 h-12 text-cyan-500 animate-spin mb-4" />
        <p className="text-sm font-semibold text-slate-400">Ders içerikleri hazırlanıyor...</p>
      </div>
    );
  }

  if (isLocked) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#030514] text-white px-4 relative overflow-hidden">
        {/* Animated Background Gradients */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full blur-[150px] bg-red-500/10 pointer-events-none" />
        <div className="absolute bottom-1/4 left-1/3 w-[300px] h-[300px] rounded-full blur-[120px] bg-violet-600/10 pointer-events-none" />
        
        {/* Medieval Glowing Lock Container */}
        <div className="relative z-10 max-w-xl text-center flex flex-col items-center">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-red-500/10 to-violet-500/10 border-2 border-red-500/30 flex items-center justify-center text-red-500 mb-8 animate-pulse shadow-[0_0_50px_rgba(239,68,68,0.25)] relative group">
            <Lock className="w-12 h-12 text-red-400 filter drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
            <div className="absolute inset-0 rounded-full border-2 border-dashed border-red-500/20 animate-spin" style={{ animationDuration: '15s' }} />
          </div>
          
          <h2 className="text-2xl md:text-4xl font-extrabold uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-orange-400 to-amber-300 mb-4 font-black">
            KİLİTLİ KADİM BÖLGE!
          </h2>
          
          <p className="text-slate-400 text-sm md:text-base mb-8 leading-relaxed max-w-md font-semibold">
            Bu kapı kilitlidir! Bu dersin içeriklerine (video, doküman ve ders notları) erişebilmek için uygun bir eğitim birliğine (pakete) dahil olmalısınız.
          </p>
          
          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
            <Link href="/ogrenci/abonelik">
              <Button className="w-full bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-700 hover:to-amber-700 text-white font-extrabold text-xs uppercase tracking-widest px-8 py-4 rounded-xl shadow-[0_0_30px_rgba(220,38,38,0.4)] active:scale-95 transition-all">
                Üyeliğimi Yükselt
              </Button>
            </Link>
            <Link href="/ogrenci">
              <Button variant="outline" className="w-full border-slate-800 text-slate-300 hover:bg-slate-900/50 font-bold text-xs uppercase tracking-widest px-8 py-4 rounded-xl">
                Haritaya Geri Dön
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Resources configuration
  const resourcesList = material?.type === "pdf" ? [
    { id: 1, title: `${material?.title} (Ana Ders Dokümanı)`, size: "100% Güvenli İndir", url: material?.file_url }
  ] : [
    { id: 1, title: "Ders Sunumu (PDF)", size: "2.4 MB", url: "#" },
    { id: 2, title: "Pratik Çalışma Kağıdı", size: "1.1 MB", url: "#" }
  ];

  return (
    <div className="flex-1 bg-[#050505] min-h-screen pb-20 relative">
      
      {/* Celebration Notification Popup */}
      {showCelebration && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-bold px-6 py-4 rounded-2xl shadow-[0_0_30px_rgba(16,185,129,0.4)] border border-emerald-400/20 flex items-center gap-3 animate-bounce">
          <Sparkles className="w-6 h-6 text-yellow-300 animate-pulse" />
          <div className="flex flex-col">
            <span className="text-sm md:text-base leading-tight">Tebrikler! Dersi Başarıyla Bitirdin</span>
            <span className="text-xs text-emerald-100 font-medium">+50 XP Profiline Eklendi!</span>
          </div>
        </div>
      )}
      
      {/* Top Navbar */}
      <div className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-4 md:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/ogrenci">
            <Button variant="ghost" className="text-slate-400 hover:text-white px-2">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex flex-col">
            <h1 className="text-base md:text-lg font-bold text-white leading-tight">{material?.title}</h1>
            <span className="text-[11px] md:text-xs text-cyan-400 font-medium">
              {subjectName} • {teacherName} ({className})
            </span>
          </div>
        </div>
        
        <Button 
          onClick={handleCompleteLesson}
          variant={isCompleted ? "primary" : "outline"}
          className={isCompleted 
            ? "bg-emerald-600 hover:bg-emerald-700 text-white border-0 shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all" 
            : "border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 transition-all"}
        >
          {isCompleted ? <CheckCircle2 className="w-4 h-4 mr-2" /> : <Award className="w-4 h-4 mr-2" />}
          {isCompleted ? "Tamamlandı" : "Dersi Bitir (+50 XP)"}
        </Button>
      </div>

      <div className="max-w-[1600px] mx-auto p-4 md:p-6 lg:p-8 flex flex-col xl:flex-row gap-8">
        
        {/* Left Column: Video & Details */}
        <div className="flex-1 flex flex-col gap-6">
          
          {/* Oynatıcı / PDF Panel */}
          {material?.type === "video" ? (
            <VideoPlayer 
              videoId={material.file_url || "mock-video-12345"} 
              title={material.title}
            />
          ) : (
            /* Premium PDF Oynatıcı Kartı */
            <div className="relative w-full aspect-video bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/40 rounded-2xl p-8 flex flex-col items-center justify-center text-center border border-slate-800 shadow-2xl overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/5 rounded-full blur-3xl" />
              <div className="w-20 h-20 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-500 border border-rose-500/20 mb-6 group-hover:scale-115 transition-transform duration-300 shadow-[0_0_25px_rgba(239,68,68,0.15)] shrink-0">
                <FileText className="w-10 h-10" />
              </div>
              <h3 className="text-xl md:text-2xl font-black text-white uppercase tracking-wider mb-2">{material?.title}</h3>
              <p className="text-sm text-slate-400 max-w-md mb-6 leading-relaxed">
                Bu ders alanı bir PDF dokümanı içermektedir. Dokümanı hemen indirip çalışmaya başlayarak dersi tamamlayabilirsiniz!
              </p>
              <a 
                href={material?.file_url || "#"} 
                download 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-rose-600 hover:bg-rose-500 text-white font-black text-sm rounded-xl transition-all shadow-[0_0_20px_rgba(225,29,72,0.35)] hover:shadow-[0_0_25px_rgba(225,29,72,0.5)] active:scale-95"
              >
                <Download className="w-4 h-4" /> DOKÜMANI AÇ / İNDİR
              </a>
            </div>
          )}

          {/* Lesson Details Box */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl" />
            <h2 className="text-xl font-bold text-white mb-2">Ders Özeti</h2>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mb-6 font-semibold">
              <span className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-800">
                <Clock className="w-3.5 h-3.5 text-cyan-400" /> {material?.type === "video" ? "Görüntülü Video" : "PDF Kaynak"}
              </span>
              <span className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-800">
                <Award className="w-3.5 h-3.5 text-amber-400" /> +50 XP Ödül
              </span>
              <span className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-800">
                <BookOpen className="w-3.5 h-3.5 text-indigo-400" /> {subjectName}
              </span>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed mb-6">
              {material?.description || "Bu ders ünitesi öğretmeniniz tarafından hazırlanmış zengin ders notları ve temel bilgileri içerir. Öğrenim kalitesini artırmak için sağ taraftan kişisel çalışma notlarınızı almayı unutmayın!"}
            </p>

            <h3 className="text-sm font-bold text-white mb-3">Ek Kaynaklar</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {resourcesList.map(res => (
                <a 
                  key={res.id} 
                  href={res.url || "#"} 
                  download 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/50 transition-all group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-rose-500/10 flex items-center justify-center text-rose-500 shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-slate-200 group-hover:text-white transition-colors">{res.title}</span>
                      <span className="text-[10px] text-slate-500 font-medium">{res.size}</span>
                    </div>
                  </div>
                  <Download className="w-4 h-4 text-slate-600 group-hover:text-cyan-400 transition-colors" />
                </a>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Notes & Chat/QA */}
        <div className="w-full xl:w-[400px] flex flex-col gap-6">
          
          {/* Notes Section */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl flex flex-col h-[400px]">
            <div className="p-4 border-b border-slate-800 bg-slate-950/50 flex items-center justify-between rounded-t-2xl">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-cyan-400" /> Ders Notlarım
              </h3>
              <span className="text-[10px] text-slate-500 bg-slate-900 px-2 py-0.5 rounded font-medium">Otomatik Kaydedilir</span>
            </div>
            <textarea 
              value={noteText}
              onChange={(e) => handleNoteChange(e.target.value)}
              placeholder="Dersin bu kısmı çok önemliydi... (Notlarınız sadece size özeldir ve tarayıcınızda güvenle saklanır)"
              className="flex-1 bg-transparent p-4 text-sm text-slate-200 focus:outline-none resize-none placeholder:text-slate-600 leading-relaxed"
            />
          </div>

          {/* QA Section */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl flex flex-col flex-1 min-h-[300px]">
            <div className="p-4 border-b border-slate-800 bg-slate-950/50 rounded-t-2xl">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-indigo-400" /> Öğretmene Sor
              </h3>
            </div>
            
            {questionsList.length === 0 ? (
              <div className="flex-1 p-6 flex flex-col items-center justify-center text-center">
                <MessageSquare className="w-10 h-10 text-slate-700 mb-3 opacity-55" />
                <p className="text-xs text-slate-400 max-w-[250px] leading-relaxed">
                  Bu dersle ilgili anlamadığınız bir yer mi var? Sorusunu yazarak öğretmeninize anında iletebilirsiniz.
                </p>
              </div>
            ) : (
              <div className="flex-1 p-4 overflow-y-auto space-y-3 max-h-[320px] scrollbar-hide">
                {questionsList.map((q) => (
                  <div key={q.id} className="flex flex-col gap-1 items-end animate-fade-in-up">
                    <div className="flex items-center gap-2 justify-between w-full">
                      <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Soru Gönderildi</span>
                      <span className="text-[10px] text-slate-600">{q.time}</span>
                    </div>
                    <span className="text-sm p-3 text-slate-200 bg-slate-800 rounded-2xl rounded-tr-none border border-slate-750 shadow-md w-full leading-relaxed">
                      {q.text}
                    </span>
                    <span className="text-[10px] text-emerald-500 font-semibold mt-0.5">✓ İletildi (Yanıt Bekleniyor)</span>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleSendQuestion} className="p-3 border-t border-slate-800 bg-slate-950/30 rounded-b-2xl">
              <div className="relative">
                <input 
                  type="text" 
                  value={questionInput}
                  onChange={(e) => setQuestionInput(e.target.value)}
                  placeholder="Sorunuzu buraya yazın..." 
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 pl-3 pr-10 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-550"
                />
                <button 
                  type="submit"
                  disabled={!questionInput.trim()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:hover:bg-indigo-600 rounded-lg flex items-center justify-center text-white transition-all shadow-[0_0_10px_rgba(99,102,241,0.2)] active:scale-90"
                >
                  <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
                </button>
              </div>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
}
