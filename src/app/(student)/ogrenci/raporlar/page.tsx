"use client";

import { useState } from "react";
import { 
  FileText, Award, Calendar, User, Shield, Printer, ArrowDownToLine, 
  CheckCircle, Sparkles, BookOpen, BrainCircuit, Star
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TopHeader } from "@/components/layout/TopHeader";
import { useProgressionStore } from "@/features/progression";

// Mock Report Cards Data
const REPORT_CARDS = [
  {
    id: "rep_w",
    type: "Haftalık Çalışma Raporu",
    period: "14 Mayıs - 21 Mayıs 2026",
    solvedCount: 345,
    studyTime: "8 Saat 40 Dakika",
    successRate: 78,
    teacherReview: "Çalışma yoğunluğu bu hafta oldukça verimli geçti. Matematik netlerindeki kıpırdanma gözle görülür düzeyde. Tebrikler.",
    details: [
      { name: "Matematik", solved: 150, rate: 74 },
      { name: "Tarih", solved: 80, rate: 85 },
      { name: "Fizik", solved: 65, rate: 68 },
      { name: "Coğrafya", solved: 50, rate: 80 }
    ]
  },
  {
    id: "rep_m",
    type: "Aylık Deneme Karnesi",
    period: "Nisan 2026",
    solvedCount: 1580,
    studyTime: "36 Saat 15 Dakika",
    successRate: 75,
    teacherReview: "Deneme sonuçlarının ortalaması istikrarlı bir yükselişte. Özellikle paragraf çözümlerini aksatmaması meyvesini veriyor. Analitik çözümlerine devam etmeli.",
    details: [
      { name: "TYT Deneme - 1", solved: 120, rate: 72 },
      { name: "TYT Deneme - 2", solved: 120, rate: 75 },
      { name: "AYT Matematik Mini", solved: 40, rate: 78 },
      { name: "YKS Genel Tarama", solved: 100, rate: 75 }
    ]
  }
];

export default function StudentRaporlarPage() {
  const fullName = useProgressionStore((state) => state.fullName);
  const level = useProgressionStore((state) => state.level);
  
  const [activeReport, setActiveReport] = useState<any>(REPORT_CARDS[0]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth bg-[#050814]">
      {/* Background Gradients */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[200px] opacity-10 pointer-events-none bg-pink-500 print:hidden" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full blur-[200px] opacity-10 pointer-events-none bg-indigo-500 print:hidden" />

      {/* Hide regular navigation when printing */}
      <div className="print:hidden">
        <TopHeader role="student" />
      </div>

      <div className="max-w-7xl mx-auto w-full p-4 md:p-12 flex flex-col gap-10 pb-32 relative z-10 print:p-0 print:m-0 print:max-w-full">
        
        {/* Page Header (Hidden when printing) */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 print:hidden">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-pink-500/20 flex items-center justify-center border border-pink-500/50 shadow-[0_0_15px_rgba(236,72,153,0.3)]">
              <FileText className="w-6 h-6 text-pink-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider">Karneler & Raporlar</h1>
              <p className="text-slate-400 text-sm">Haftalık ve aylık resmi çalışma karnelerini görüntüle, PDF olarak indir veya yazdır.</p>
            </div>
          </div>

          <div className="flex gap-3">
            <Button 
              onClick={handlePrint}
              className="bg-pink-600 hover:bg-pink-700 text-white font-black uppercase text-xs tracking-widest py-3.5 px-6 rounded-2xl shadow-lg shadow-pink-600/10 cursor-pointer flex items-center gap-2"
            >
              <Printer className="w-4 h-4" /> PDF Olarak İndir / Yazdır
            </Button>
          </div>
        </div>

        {/* Print Layout Stylesheet */}
        <style jsx global>{`
          @media print {
            body {
              background: #ffffff !important;
              color: #000000 !important;
            }
            main {
              background: #ffffff !important;
              padding: 0 !important;
              margin: 0 !important;
            }
            .print-hidden, header, nav, footer, button, .print\\:hidden {
              display: none !important;
            }
            .print-card {
              border: 2px solid #000000 !important;
              border-radius: 12px !important;
              padding: 40px !important;
              margin: 0 auto !important;
              width: 100% !important;
              max-width: 800px !important;
              background: #ffffff !important;
              color: #000000 !important;
              box-shadow: none !important;
              page-break-after: avoid;
            }
            .print-text-dark {
              color: #000000 !important;
            }
            .print-text-muted {
              color: #4b5563 !important;
            }
            .print-border {
              border-color: #d1d5db !important;
            }
            .print-bg-light {
              background-color: #f3f4f6 !important;
            }
          }
        `}</style>

        {/* Double Column Grid: Selector & Karne Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 print:block">
          
          {/* Left Column: Report Card Selector (Hidden when printing) */}
          <div className="flex flex-col gap-6 print:hidden">
            <h3 className="text-xl font-black uppercase tracking-wider text-white">
              Karne Seçimi
            </h3>

            <div className="flex flex-col gap-4">
              {REPORT_CARDS.map((card) => {
                const isSelected = activeReport.id === card.id;
                return (
                  <div
                    key={card.id}
                    onClick={() => setActiveReport(card)}
                    className={`bg-[#0b0f24] border ${isSelected ? 'border-pink-500 shadow-[0_0_20px_rgba(236,72,153,0.15)]' : 'border-white/5'} rounded-3xl p-6 hover:border-pink-500/30 transition-all cursor-pointer flex flex-col gap-2`}
                  >
                    <span className="text-[10px] font-black text-pink-400 uppercase tracking-widest block">
                      {card.period}
                    </span>
                    <h4 className="font-extrabold text-white text-base leading-tight uppercase">
                      {card.type}
                    </h4>
                    <span className="text-xs text-slate-500 font-bold mt-2 flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> %{card.successRate} Başarı Oranı
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Interactive Karne preview / A4 Document Template (Occupies full space on Print) */}
          <div className="lg:col-span-2 print:w-full">
            
            {/* The Karne A4 Sheet */}
            <div className="bg-[#0b0f24] border-2 border-white/5 rounded-[40px] p-8 md:p-12 shadow-2xl relative flex flex-col gap-10 print-card">
              
              {/* Outer Decorative frame for screen view (hidden on print) */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500/5 rounded-full blur-3xl pointer-events-none print:hidden" />
              
              {/* Karne Header */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/10 pb-8 print-border">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500 to-indigo-500 flex items-center justify-center text-white shadow-xl shadow-pink-500/10 shrink-0">
                    <Award className="w-8 h-8" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-white uppercase tracking-widest print-text-dark">FETİH EĞİTİM KURUMLARI</h2>
                    <span className="text-xs font-black text-pink-400 uppercase tracking-wider block print-text-muted mt-0.5">{activeReport.type}</span>
                  </div>
                </div>

                <div className="text-right mt-4 md:mt-0 font-bold text-xs text-slate-400 print-text-muted">
                  <span className="block uppercase tracking-wider text-[10px] text-slate-500">Rapor Periyodu</span>
                  <span className="text-white print-text-dark text-sm">{activeReport.period}</span>
                </div>
              </div>

              {/* Student Metadata box */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 bg-slate-950 p-6 rounded-3xl border border-white/5 print-bg-light print-border print-text-dark">
                <div>
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Öğrenci Adı</span>
                  <span className="text-sm font-extrabold text-white print-text-dark">{fullName}</span>
                </div>
                <div>
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Gelişim Seviyesi</span>
                  <span className="text-sm font-extrabold text-white print-text-dark">Lvl {level} / Kahraman</span>
                </div>
                <div>
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Çözülen Soru</span>
                  <span className="text-sm font-extrabold text-white print-text-dark">{activeReport.solvedCount} Soru</span>
                </div>
                <div>
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Çalışma Süresi</span>
                  <span className="text-sm font-extrabold text-white print-text-dark">{activeReport.studyTime}</span>
                </div>
              </div>

              {/* Subject details table */}
              <div>
                <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2 print-text-dark">
                  <BrainCircuit className="w-5 h-5 text-pink-400 print-hidden" /> DERS BAZINDA PERFORMANS MATRİSİ
                </h3>

                <div className="space-y-4">
                  {activeReport.details.map((det: any, idx: number) => (
                    <div 
                      key={idx}
                      className="p-5 bg-slate-900/30 border border-white/5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print-bg-light print-border print-text-dark"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-slate-950 rounded-xl flex items-center justify-center border border-white/5 text-sm print-hidden">
                          📖
                        </div>
                        <div>
                          <span className="font-extrabold text-white text-sm uppercase tracking-wide print-text-dark">{det.name}</span>
                          <span className="text-[10px] text-slate-500 font-bold block mt-0.5">{det.solved} Soru Çözüldü</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 w-full md:w-auto">
                        <div className="flex-1 md:w-40 h-2.5 bg-slate-950 rounded-full overflow-hidden border border-white/5 print-hidden">
                          <div className="h-full bg-pink-500 rounded-full" style={{ width: `${det.rate}%` }} />
                        </div>
                        <span className="text-sm font-black text-pink-400 print-text-dark font-mono shrink-0">%{det.rate} Başarı</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Teacher reviews box */}
              <div className="bg-indigo-500/5 border border-indigo-500/15 p-6 rounded-3xl print-bg-light print-border print-text-dark">
                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block mb-3 print-text-dark flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400 print-hidden" /> KURUM MÜDÜRÜ & EĞİTMEN DEĞERLENDİRMESİ
                </span>
                <p className="text-xs font-semibold text-slate-300 leading-relaxed italic print-text-dark">
                  "{activeReport.teacherReview}"
                </p>
              </div>

              {/* Official stamp and signature slots (Only fully visible on print or preview layout) */}
              <div className="border-t border-white/10 pt-8 mt-6 flex justify-between items-center text-xs font-bold text-slate-500 print-border print-text-muted">
                <div className="flex items-center gap-2 print-hidden">
                  <Shield className="w-5 h-5 text-pink-400" />
                  <span>Resmi Dijital Karne Doğrulanmıştır</span>
                </div>
                
                {/* Printable Stamp Signature area */}
                <div className="text-right font-mono text-[10px] text-slate-600 print-text-muted">
                  <span className="block font-bold text-slate-500 uppercase tracking-wider mb-8">Kurum Yetkilisi İmza</span>
                  <div className="w-32 border-b border-slate-700 ml-auto mb-1 print-border" />
                  <span>Eğitim Direktörlüğü</span>
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>
    </main>
  );
}
