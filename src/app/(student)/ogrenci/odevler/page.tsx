"use client";

import { useState } from "react";
import { 
  CalendarDays, FileText, CheckCircle2, AlertCircle, Clock, Link as LinkIcon, 
  Upload, Paperclip, Send, MessageSquare, ExternalLink, Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TopHeader } from "@/components/layout/TopHeader";
import { useProgressionStore } from "@/features/progression";
import { AccessGate } from "@/components/subscription/AccessGate";


// Mock Homework Data
const INITIAL_HOMEWORKS = [
  {
    id: "hw1",
    title: "Matematik - Logaritma Kuralları ve Çözümlü Problemler",
    subject: "Matematik",
    teacher: "Ahmet Hoca",
    dueDate: "2026-05-24",
    status: "Yapılacak", // Yapılacak, Tamamlandı, Gecikti
    points: 150,
    desc: "Logaritma konusu ile ilgili paylaşılan PDF kaynak dokümanındaki 20 soruluk testi çözüp, çözümlerinizi dosya veya text olarak buraya yükleyin.",
    teacherNote: "",
    submittedText: "",
    submissionDate: ""
  },
  {
    id: "hw2",
    title: "Tarih - Osmanlı Devleti Duraklama Dönemi Analizi",
    subject: "Tarih",
    teacher: "Kemal Hoca",
    dueDate: "2026-05-20",
    status: "Gecikti",
    points: 100,
    desc: "Duraklama döneminin iç ve dış nedenlerini karşılaştırarak en az 2 sayfalık bir özet makale hazırlayın.",
    teacherNote: "",
    submittedText: "",
    submissionDate: ""
  },
  {
    id: "hw3",
    title: "Fizik - Kondansatörlerde Enerji Depolama Deneyi Raporu",
    subject: "Fizik",
    teacher: "Ayşe Hoca",
    dueDate: "2026-05-18",
    status: "Tamamlandı",
    points: 200,
    desc: "Laboratuvarda yaptığımız kondansatör doldurma/boşaltma deney raporunun formüllerini ve grafiklerini içeren teslimat.",
    teacherNote: "Harika bir çalışma! Grafik çizimleri ve formül ispatları son derece detaylı. Tebrikler.",
    submittedText: "Deney raporu ekteki PDF dosyasına yazılmıştır. Formül ispatları 3. sayfadadır.",
    submissionDate: "2026-05-17"
  }
];

export default function StudentOdevlerPage() {
  const addXP = useProgressionStore((state) => state.addXP);
  
  const [homeworks, setHomeworks] = useState<any[]>(INITIAL_HOMEWORKS);
  const [selectedHw, setSelectedHw] = useState<any>(null);
  const [submissionText, setSubmissionText] = useState("");
  const [mockFile, setMockFile] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSelectHomework = (hw: any) => {
    setSelectedHw(hw);
    setSubmissionText(hw.submittedText || "");
    setMockFile(hw.submittedText ? "odev_cozumleri_ek.pdf" : null);
  };

  const handleMockFileUpload = () => {
    setMockFile("odev_cozumleri_ek.pdf");
  };

  const handleSubmitHomework = () => {
    if (!selectedHw) return;
    setSubmitting(true);
    
    // Simulate API delay
    setTimeout(() => {
      setHomeworks(prev => prev.map(item => {
        if (item.id === selectedHw.id) {
          return {
            ...item,
            status: "Tamamlandı",
            submittedText: submissionText,
            submissionDate: new Date().toISOString().split('T')[0]
          };
        }
        return item;
      }));

      // Award XP
      addXP(selectedHw.points);
      
      setSelectedHw((prev: any) => ({
        ...prev,
        status: "Tamamlandı",
        submittedText: submissionText,
        submissionDate: new Date().toISOString().split('T')[0]
      }));

      setSubmitting(false);
    }, 1200);
  };

  return (
    <AccessGate requiredEntitlement="homework">
      <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth bg-[#050814]">
        {/* Background Gradients */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[200px] opacity-15 pointer-events-none bg-orange-500" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full blur-[200px] opacity-15 pointer-events-none bg-indigo-500" />

        <TopHeader role="student" />

        <div className="max-w-7xl mx-auto w-full p-4 md:p-12 flex flex-col gap-10 pb-32 relative z-10">
          
          {/* Page Header */}
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-orange-500/20 flex items-center justify-center border border-orange-500/50 shadow-[0_0_15px_rgba(249,115,22,0.3)]">
              <CalendarDays className="w-6 h-6 text-orange-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider">Ödevler & Teslimler</h1>
              <p className="text-slate-400 text-sm">Öğretmenlerin tarafından atanan ders ödevlerini takip et, dosyalarını yükle ve geri bildirimleri incele.</p>
            </div>
          </div>

          {/* Double Column Grid Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            
            {/* Left Column: Homework list (Span 2 if active selected, else Full 3) */}
            <div className={`${selectedHw ? 'lg:col-span-1.5' : 'lg:col-span-3'} flex flex-col gap-6 transition-all duration-300`}>
              <h3 className="text-xl font-black uppercase tracking-wider text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-orange-400" /> Ödev Havuzu
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {homeworks.map((hw) => {
                  let statusBadge = "bg-orange-500/20 text-orange-400 border border-orange-500/30";
                  if (hw.status === "Tamamlandı") statusBadge = "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30";
                  if (hw.status === "Gecikti") statusBadge = "bg-red-500/20 text-red-400 border border-red-500/30";

                  const isSelected = selectedHw?.id === hw.id;

                  return (
                    <div 
                      key={hw.id}
                      onClick={() => handleSelectHomework(hw)}
                      className={`bg-[#0b0f24] border ${isSelected ? 'border-orange-500 shadow-[0_0_20px_rgba(249,115,22,0.15)]' : 'border-white/5'} rounded-3xl p-6 flex flex-col justify-between hover:border-orange-500/30 transition-all cursor-pointer group`}
                    >
                      <div>
                        <div className="flex justify-between items-center mb-6">
                          <span className="text-[10px] font-black text-orange-400 uppercase tracking-widest bg-orange-500/10 px-3 py-1.5 rounded-full border border-orange-500/20">
                            {hw.subject}
                          </span>
                          <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md ${statusBadge}`}>
                            {hw.status}
                          </span>
                        </div>

                        <h4 className="font-extrabold text-white text-base leading-tight uppercase mb-2 group-hover:text-orange-400 transition-colors">
                          {hw.title}
                        </h4>
                        <p className="text-xs text-slate-500 font-bold mb-6">Atayan: {hw.teacher}</p>
                      </div>

                      <div className="border-t border-white/5 pt-4 mt-auto flex justify-between items-center text-xs font-bold">
                        <span className="text-slate-400 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> Son Gün: {hw.dueDate}
                        </span>
                        <span className="text-cyan-400">+{hw.points} XP</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Homework Detail & Solver HUD (Span 1.5 if selected) */}
            {selectedHw && (
              <div className="lg:col-span-1.5 flex flex-col gap-6 animate-slide-in">
                <h3 className="text-xl font-black uppercase tracking-wider text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-400" /> Ödev Detayı & Teslim Alanı
                </h3>

                <div className="bg-[#0b0f24] border border-white/5 rounded-3xl p-6 md:p-8 flex flex-col gap-6 shadow-2xl relative">
                  
                  {/* Details */}
                  <div>
                    <div className="flex justify-between items-start gap-4 mb-4">
                      <div>
                        <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block mb-1">
                          {selectedHw.subject} - {selectedHw.teacher}
                        </span>
                        <h4 className="font-extrabold text-white text-lg leading-tight uppercase">
                          {selectedHw.title}
                        </h4>
                      </div>
                      <button 
                        onClick={() => setSelectedHw(null)}
                        className="text-xs font-bold text-slate-500 hover:text-white uppercase tracking-wider"
                      >
                        Kapat
                      </button>
                    </div>

                    <p className="text-xs font-medium text-slate-400 leading-relaxed bg-slate-950 p-4 rounded-2xl border border-white/5 mb-6">
                      {selectedHw.desc}
                    </p>
                  </div>

                  {/* Submissions Section */}
                  {selectedHw.status === "Tamamlandı" ? (
                    <div className="space-y-6">
                      <div className="bg-emerald-500/10 border border-emerald-500/20 p-5 rounded-2xl">
                        <div className="flex items-center gap-2 text-emerald-400 font-extrabold text-xs uppercase tracking-wider mb-2">
                          <CheckCircle2 className="w-4 h-4" /> Ödev Başarıyla Teslim Edildi!
                        </div>
                        <p className="text-xs text-slate-400 font-semibold mb-1">Teslim Tarihi: {selectedHw.submissionDate}</p>
                        {selectedHw.submittedText && (
                          <div className="bg-slate-950/80 p-3 rounded-xl border border-white/5 text-xs text-slate-300 font-medium leading-relaxed mt-3">
                            {selectedHw.submittedText}
                          </div>
                        )}
                      </div>

                      {/* Teacher Review Feedback */}
                      {selectedHw.teacherNote && (
                        <div className="bg-indigo-500/5 border border-indigo-500/20 p-5 rounded-2xl">
                          <div className="flex items-center gap-2 text-indigo-400 font-extrabold text-xs uppercase tracking-wider mb-2">
                            <MessageSquare className="w-4 h-4" /> Öğretmen Değerlendirmesi
                          </div>
                          <p className="text-xs text-slate-300 font-medium leading-relaxed italic">
                            "{selectedHw.teacherNote}"
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {/* Text Answer */}
                      <div className="space-y-2">
                        <label className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">Ödev Açıklaması / Cevap Metni</label>
                        <textarea
                          value={submissionText}
                          onChange={(e) => setSubmissionText(e.target.value)}
                          placeholder="Ödev çözümlerinizi veya notlarınızı buraya yazabilirsiniz..."
                          className="w-full h-32 bg-slate-950 border border-white/5 rounded-2xl p-4 text-xs text-slate-200 outline-none focus:border-orange-500 transition-all font-semibold resize-none"
                        />
                      </div>

                      {/* Mock File Upload */}
                      <div className="space-y-2">
                        <label className="text-xs font-extrabold text-slate-400 uppercase tracking-widest block">Dosya Eki (Opsiyonel)</label>
                        
                        {mockFile ? (
                          <div className="flex items-center justify-between p-4 bg-slate-950 border border-white/5 rounded-2xl">
                            <span className="text-xs font-semibold text-slate-300 flex items-center gap-2">
                              <Paperclip className="w-4 h-4 text-orange-400" /> {mockFile}
                            </span>
                            <button 
                              onClick={() => setMockFile(null)}
                              className="text-[10px] font-black text-red-400 hover:text-red-300 uppercase tracking-widest"
                            >
                              Kaldır
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={handleMockFileUpload}
                            className="w-full py-6 bg-slate-950 border border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center gap-2 hover:border-orange-500/50 hover:bg-slate-900/30 transition-all outline-none"
                          >
                            <Upload className="w-6 h-6 text-slate-500" />
                            <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Dosya Seçin veya Sürükleyin</span>
                            <span className="text-[10px] text-slate-600 font-semibold font-mono">PDF, PNG, JPG (Maks 10MB)</span>
                          </button>
                        )}
                      </div>

                      {/* Submit action */}
                      <Button
                        onClick={handleSubmitHomework}
                        disabled={submitting || (!submissionText.trim() && !mockFile)}
                        className="w-full py-4 text-xs font-black uppercase tracking-widest bg-orange-600 hover:bg-orange-700 text-white rounded-2xl shadow-lg shadow-orange-600/10 cursor-pointer disabled:opacity-50"
                      >
                        {submitting ? "Ödev Gönderiliyor..." : "Ödevi Teslim Et"}
                      </Button>
                    </div>
                  )}

                </div>
              </div>
            )}

          </div>

        </div>
      </main>
    </AccessGate>
  );

}
