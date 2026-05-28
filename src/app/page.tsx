"use client";

import Link from "next/link";
import { 
  ArrowRight, 
  BookOpen, 
  GraduationCap, 
  Users, 
  ShieldAlert, 
  Sparkles, 
  Activity,
  Trophy,
  Swords,
  BrainCircuit,
  Video,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Flame,
  Globe,
  User,
  Gamepad2,
  Crown,
  Shield,
  Zap,
  Star,
  Download,
  Heart,
  Smile
} from "lucide-react";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

interface Plan {
  id: string;
  name: string;
  price: number;
  period: "Aylık" | "Yıllık" | "Tek Seferlik";
  status: "active" | "inactive";
  subscribers: number;
  features: string[];
  description: string;
}

const DEFAULT_PLANS: Plan[] = [
  {
    id: "plan-1-sinif",
    name: "1. Sınıf Paket Aboneliği",
    price: 299,
    period: "Aylık",
    status: "active",
    subscribers: 1420,
    description: "1. sınıf düzeyine özel, interaktif konu anlatımları ve eğlenceli görsel dersler.",
    features: ["Tüm 1. Sınıf Dersleri", "Özel Görsel Dokümanlar", "AI Destekli Akıllı Takip", "Eğlenceli Günlük Görevler"]
  },
  {
    id: "plan-8-sinif",
    name: "8. Sınıf LGS Hazırlık Paketi",
    price: 499,
    period: "Aylık",
    status: "active",
    subscribers: 980,
    description: "Lise Geçiş Sınavı (LGS) için kapsamlı hazırlık programı ve deneme kulübü.",
    features: ["Tüm LGS Müfredatı", "Türkiye Geneli Denemeler", "Canlı Soru Çözüm Etkinlikleri", "Detaylı Kazanım Raporları"]
  },
  {
    id: "plan-12-sinif",
    name: "12. Sınıf YKS Hazırlık Paketi",
    price: 599,
    period: "Aylık",
    status: "active",
    subscribers: 630,
    description: "YKS hazırlık konuları, deneme sınavı kulübü ve yapay zeka destekli eksik analizi.",
    features: ["Tüm 12. Sınıf Konuları", "YKS Derece Kampı Dersleri", "Yapay Zeka Destekli Analiz", "Uzman Canlı Rehberlik"]
  }
];

export default function LandingPage() {
  const [plans, setPlans] = useState<Plan[]>(DEFAULT_PLANS);
  const [loading, setLoading] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  const supabase = createClient();

  useEffect(() => {
    async function loadPlans() {
      try {
        const { data, error } = await supabase
          .from("subscription_plans")
          .select("*")
          .eq("status", "active")
          .order("price", { ascending: true });

        if (data && data.length > 0) {
          const mapped = data.map((d: any) => ({
            id: d.id,
            name: d.name,
            price: Number(d.price),
            period: d.period,
            status: d.status,
            subscribers: d.subscribers || 0,
            description: d.description || "",
            features: d.features || []
          }));
          setPlans(mapped);
        }
      } catch (err) {
        console.error("Error loading plans from database:", err);
      } finally {
        setLoading(false);
      }
    }
    loadPlans();
  }, [supabase]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % 3);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % 3);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + 3) % 3);

  // High fidelity slides data: Corporate UEP-inspired platform features with study showcases
  const slides = [
    {
      id: 0,
      title: "Türkiye'nin En Gelişmiş Oyunlaştırılmış Eğitim Altyapısı",
      subtitle: "Ders çalışmayı bilgisayar oyunu heyecanına dönüştüren KapasiteMax UEP ile tanışın. Öğrenciler tarihi kahraman avatarlarıyla öğrenirken eğleniyor, veliler gelişim raporlarını anlık takip ediyor.",
      badgeText: "🎒 AKILLI OYUNLAŞTIRILMIŞ EĞİTİM",
      actionText: "Ücretsiz Demo Talebi",
      themeColor: "amber",
      avatarBg: "from-amber-400 to-orange-500",
      avatarEmoji: "🎒",
      avatarImg: "/student_ece.png",
      studyImg: "/study_ece.png",
      badgeLabel: "🚀 Oyunlaştırılmış Matematik",
      stats: [
        { label: "Günlük Görev", value: "3 Adet" },
        { label: "Kazanılan Yıldız", value: "1,250 ⭐" },
        { label: "Öğrenme Hızı", value: "%95 🚀" }
      ],
      studentName: "Mini Ece",
      ageGrade: "9 Yaşında, İlkokul 3. Sınıf"
    },
    {
      id: 1,
      title: "Türkiye Geneli Anlık Canlı Soru Düello Arenası",
      subtitle: "Arkadaşlarınızla ve akranlarınızla eş zamanlı ders karşılaşmalarına çıkın. Yeni nesil soru arenalarında yarışırken hız kazanın, haftalık liglerde altın basamağa tırmanın.",
      badgeText: "⚔️ CANLI SORU ARENALARI",
      actionText: "Sistemi Hemen İncele",
      themeColor: "purple",
      avatarBg: "from-purple-50 to-purple-100",
      avatarEmoji: "⚡",
      avatarImg: "/student_arda.png",
      studyImg: "/study_arda.png",
      badgeLabel: "🧠 Spaced Repetition Düellosu",
      stats: [
        { label: "Soru Düellosu", value: "+320 Karşılaşma" },
        { label: "Deneme Lig Sıralaması", value: "Altın Lig #4" },
        { label: "AI Doğruluk Oranı", value: "%89 🧠" }
      ],
      studentName: "Genç Arda",
      ageGrade: "14 Yaşında, Ortaokul 8. Sınıf (LGS)"
    },
    {
      id: 2,
      title: "Yapay Zeka Destekli Birebir Akıllı Öğrenme & Canlı Etüt",
      subtitle: "Zayıf kaldığınız dersleri anlık tespit eden yapay zeka antrenörü. Yanlış çözülen soruları 1, 3, 7, 21. günlerde tekrar ettiren Spaced Repetition telafi sistemi ve uzman canlı soru odaları.",
      badgeText: "🧠 YAPAY ZEKA DESTEKLİ BİREBİR REHBERLİK",
      actionText: "Şimdi Aramıza Katıl",
      themeColor: "rose",
      avatarBg: "from-rose-50 to-rose-100",
      avatarEmoji: "🎓",
      avatarImg: "/student_melis.png",
      studyImg: "/study_melis.png",
      badgeLabel: "🎓 Birebir Canlı Etüt",
      stats: [
        { label: "Çözülen Yeni Nesil Soru", value: "14,500+ Adet" },
        { label: "Canlı Ders Katılımı", value: "84 Saat" },
        { label: "Net Artış Trendi", value: "+28 Net 📈" }
      ],
      studentName: "Melis",
      ageGrade: "17 Yaşında, Lise 12. Sınıf (YKS)"
    }
  ];

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-indigo-500/30 overflow-x-hidden">
      
      {/* Navbar with colorful glowing brand */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-white/80 backdrop-blur-xl border-b border-slate-200 py-3 shadow-md' : 'bg-transparent py-5'}`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 via-rose-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-rose-500/10 group-hover:scale-105 transition-transform duration-300">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-black uppercase tracking-widest text-slate-900 leading-none">KapasiteMax</span>
              <span className="text-[9px] font-black text-rose-500 tracking-wider uppercase mt-1">Eğitim ve Oyun Dünyası</span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-8 font-extrabold text-xs uppercase tracking-wider text-slate-600">
            <a href="#tanitim" className="hover:text-indigo-600 transition-colors">Bizi Tanıyın</a>
            <a href="#ozellikler" className="hover:text-rose-500 transition-colors">Eğlenceli Öğrenme</a>
            <a href="#siniflar" className="hover:text-amber-500 transition-colors">Sınıflar & Dersler</a>
            <a href="#fiyatlandirma" className="hover:text-purple-600 transition-colors">Paket Fiyatları</a>
            <a href="#paneller" className="hover:text-indigo-600 transition-colors">Giriş Kapısı</a>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/login" className="hidden md:block text-xs font-black uppercase tracking-wider text-slate-700 hover:text-indigo-600 transition-colors">
              Giriş Yap
            </Link>
            <Link href="/signup" className="px-5 py-3 bg-gradient-to-r from-indigo-600 via-rose-500 to-amber-500 text-white font-black text-xs uppercase tracking-widest rounded-2xl hover:brightness-110 transition-all shadow-lg shadow-rose-500/10 hover:scale-[1.02]">
              Kayıt Ol & Keşfet
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section featuring Student Introductions Slideshow - Styled exactly like uzaktanegitimportali.com slider */}
      <section id="tanitim" className="relative pt-24 pb-16 md:pt-36 md:pb-24 overflow-hidden bg-gradient-to-b from-indigo-50 via-white to-slate-50 min-h-[850px] flex flex-col justify-center border-b border-slate-200">
        {/* Playful Floating Circles and Glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full pointer-events-none opacity-50">
          <div className="absolute top-[10%] left-[5%] w-[350px] h-[350px] bg-amber-200 blur-[130px] rounded-full animate-pulse-slow" />
          <div className="absolute bottom-[10%] right-[5%] w-[400px] h-[400px] bg-rose-200 blur-[140px] rounded-full animate-pulse-slow" style={{ animationDelay: '2s' }} />
          <div className="absolute top-[30%] right-[15%] w-[300px] h-[300px] bg-purple-200 blur-[120px] rounded-full animate-pulse-slow" style={{ animationDelay: '4s' }} />
        </div>

        <div className="relative z-10 w-full overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 mb-8 text-center flex flex-col items-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 text-indigo-600 text-xs font-black uppercase tracking-widest mb-4 shadow-sm">
              <Smile className="w-4 h-4 text-amber-500" /> Kurumsal Eğitim Platformu
            </div>
            <h2 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900 mb-2 uppercase">
              KapasiteMax'te Bir Gün Nasıl Geçiyor?
            </h2>
            <p className="text-sm text-slate-500 max-w-xl font-bold uppercase tracking-wider">
              İlkokul, ortaokul ve lise öğrencilerimizin kendi ağzından eşsiz bir öğrenme deneyimi.
            </p>
          </div>

          {/* Slider Container */}
          <div className="flex transition-transform duration-700 ease-in-out" style={{ transform: `translateX(-${currentSlide * 100}%)` }}>
            {slides.map((slide) => {
              // Soft premium light themes tailored to the student age/gender
              const cardThemes: Record<string, {
                cardBg: string;
                nameColor: string;
                gradeColor: string;
                borderColor: string;
                labelColor: string;
                valueColor: string;
                avatarBorder: string;
              }> = {
                amber: {
                  cardBg: "bg-gradient-to-b from-amber-50/95 to-amber-100/40 border-amber-200/80 shadow-[0_8px_30px_rgba(245,158,11,0.06)]",
                  nameColor: "text-amber-950",
                  gradeColor: "text-amber-800",
                  borderColor: "border-amber-200/60",
                  labelColor: "text-amber-900/60",
                  valueColor: "text-amber-600 font-black",
                  avatarBorder: "border-amber-200"
                },
                purple: {
                  cardBg: "bg-gradient-to-b from-purple-50/95 to-purple-100/40 border-purple-200/80 shadow-[0_8px_30px_rgba(147,51,234,0.06)]",
                  nameColor: "text-purple-950",
                  gradeColor: "text-purple-800",
                  borderColor: "border-purple-200/60",
                  labelColor: "text-purple-900/60",
                  valueColor: "text-purple-600 font-black",
                  avatarBorder: "border-purple-200"
                },
                rose: {
                  cardBg: "bg-gradient-to-b from-rose-50/95 to-rose-100/40 border-rose-200/80 shadow-[0_8px_30px_rgba(244,63,94,0.06)]",
                  nameColor: "text-rose-950",
                  gradeColor: "text-rose-800",
                  borderColor: "border-rose-200/60",
                  labelColor: "text-rose-900/60",
                  valueColor: "text-rose-600 font-black",
                  avatarBorder: "border-rose-200"
                }
              };
              const theme = cardThemes[slide.themeColor] || cardThemes.amber;

              return (
                <div key={slide.id} className="w-full flex-shrink-0 px-6">
                  <div className="max-w-6xl mx-auto bg-white/70 backdrop-blur-xl border border-white/60 p-6 md:p-10 rounded-[36px] shadow-2xl flex flex-col lg:flex-row gap-10 items-stretch justify-between relative overflow-hidden group">
                    
                    {/* Decorative glowing backdrops inside cards */}
                    <div className={`absolute -right-20 -bottom-20 w-80 h-80 rounded-full blur-[100px] opacity-10 pointer-events-none bg-${slide.themeColor}-500`} />
                    <div className="absolute -left-20 -top-20 w-80 h-80 rounded-full blur-[100px] opacity-10 pointer-events-none bg-indigo-500" />

                    {/* Left Column: Quotes, Header Student Card, and Action Buttons */}
                    <div className="flex-[1.2] flex flex-col justify-between items-start text-left relative z-10">
                      
                      {/* Horizontal Student ID Card Header */}
                      <div className={`flex items-center gap-4 p-3.5 rounded-2xl ${theme.cardBg} border shadow-md mb-6 w-full max-w-md group-hover:scale-[1.01] transition-transform duration-300 relative overflow-hidden`}>
                        <div className="absolute top-0 right-0 w-10 h-10 bg-white/30 rounded-bl-full pointer-events-none" />
                        
                        <div className={`w-12 h-12 rounded-full overflow-hidden border-2 ${theme.avatarBorder} shadow-md relative bg-slate-100 flex-shrink-0 flex items-center justify-center`}>
                          <img 
                            src={slide.avatarImg} 
                            alt={slide.studentName} 
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute bottom-0 right-0 bg-white w-4.5 h-4.5 rounded-full flex items-center justify-center text-[10px] shadow-sm border border-slate-100">
                            {slide.avatarEmoji}
                          </span>
                        </div>

                        <div className="flex flex-col">
                          <h4 className={`text-sm font-black tracking-tight ${theme.nameColor} uppercase leading-none`}>{slide.studentName}</h4>
                          <span className={`text-[9px] font-bold ${theme.gradeColor} uppercase tracking-wider block mt-0.5`}>{slide.ageGrade}</span>
                          
                          {/* Mini Stats list horizontally aligned */}
                          <div className="flex gap-3.5 mt-1.5 border-t border-slate-200/50 pt-1 text-[9px] font-semibold text-slate-500 font-mono">
                            {slide.stats.slice(0, 2).map((st, sIdx) => (
                              <span key={sIdx}>
                                <strong className={`${theme.nameColor}`}>{st.value}</strong> {st.label}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <span className="text-[10px] font-black uppercase tracking-widest bg-slate-900 text-white border border-slate-800 px-3 py-1 rounded-lg mb-4 shadow-md shadow-slate-950/10">
                        {slide.badgeText}
                      </span>

                      <h1 className="text-2xl md:text-3xl font-black text-slate-900 mb-4 leading-tight tracking-tight uppercase">
                        {slide.title}
                      </h1>

                      <p className="text-xs md:text-sm font-semibold leading-relaxed text-slate-605 mb-6 max-w-xl">
                        {slide.subtitle}
                      </p>

                      <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
                        <Link href="/signup" className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-indigo-600 via-rose-500 to-amber-500 text-white font-black rounded-2xl hover:brightness-110 transition-all shadow-xl shadow-rose-500/20 flex items-center justify-center gap-2 text-xs uppercase tracking-widest">
                          {slide.actionText} <ArrowRight className="w-4 h-4" />
                        </Link>
                        <a href="#ozellikler" className="w-full sm:w-auto px-6 py-3.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-2xl hover:bg-slate-50 transition-all shadow-sm flex items-center justify-center text-xs uppercase tracking-wider">
                          Sistemi İncele
                        </a>
                      </div>
                    </div>

                    {/* Right Column: Premium Device Mockup displaying Online Platform study showcase */}
                    <div className="flex-[1.3] w-full flex flex-col items-center justify-center relative z-10 mt-6 lg:mt-0">
                      <div className="w-full rounded-2xl overflow-hidden bg-slate-900 border-4 border-slate-800 shadow-[0_20px_50px_rgba(0,0,0,0.15)] relative group hover:scale-[1.01] transition-transform duration-500 flex flex-col">
                        
                        {/* Browser mockup header */}
                        <div className="bg-slate-950 px-4 py-2 border-b border-slate-800/80 flex items-center gap-2 shrink-0">
                          <div className="flex gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 block" />
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 block" />
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 block" />
                          </div>
                          <div className="mx-auto bg-slate-900/60 text-slate-500 text-[9px] font-bold px-8 py-0.5 rounded-md font-mono border border-slate-800/40 select-none">
                            kapasitemax.com/ders-calis
                          </div>
                        </div>

                        {/* Screen study image */}
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950">
                          <img 
                            src={slide.studyImg} 
                            alt={`${slide.studentName} KapasiteMax Canlı Çalışma`} 
                            className="w-full h-full object-cover select-none group-hover:scale-105 transition-transform duration-700 ease-out"
                          />
                          
                          {/* Glow & Badge overlays on the image */}
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-60 pointer-events-none" />
                          
                          <div className="absolute bottom-3 left-3 bg-slate-950/80 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-xl flex items-center gap-2 shadow-lg">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            <span className="text-[10px] font-black text-white uppercase tracking-wider">
                              {slide.badgeLabel}
                            </span>
                          </div>
                        </div>

                      </div>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>

          {/* Slider Arrow Controls */}
          <button onClick={prevSlide} className="absolute left-6 md:left-12 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:text-indigo-600 hover:bg-white shadow-xl transition-all hover:scale-115 hidden md:flex cursor-pointer">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button onClick={nextSlide} className="absolute right-6 md:left-auto md:right-12 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:text-indigo-600 hover:bg-white shadow-xl transition-all hover:scale-115 hidden md:flex cursor-pointer">
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Slider Dots indicators */}
          <div className="flex justify-center gap-3.5 mt-8 relative z-20">
            {slides.map((slide) => (
              <button
                key={slide.id}
                onClick={() => setCurrentSlide(slide.id)}
                className={`h-3 rounded-full transition-all duration-500 cursor-pointer ${
                  currentSlide === slide.id 
                    ? 'bg-gradient-to-r from-indigo-600 to-rose-500 w-10 shadow-md shadow-indigo-600/20' 
                    : 'bg-slate-300 hover:bg-indigo-400 w-3'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Gamified Learning Features Section */}
      <section id="ozellikler" className="py-24 bg-white relative border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16 flex flex-col items-center">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-rose-50 border border-rose-100 text-rose-600 text-xs font-black uppercase tracking-widest mb-4 rounded-full">
              <Smile className="w-4 h-4 text-rose-600 animate-bounce" /> EĞLENEREK MAKSİMUM BAŞARI
            </div>
            <h2 className="text-3xl md:text-5xl font-black text-slate-900 uppercase tracking-tight mb-4">
              Klasik Eğitimi Geride Bırakın
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-base md:text-lg font-medium leading-relaxed">
              KapasiteMax, sıkıcı ezberler yerine oyunlaştırma mekanikleri, anlık düellolar ve kişiselleştirilmiş rehberlik ile öğrenmeyi heyecan dolu bir serüvene dönüştürür.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Gamification feature */}
            <div className="bg-slate-50 border border-slate-200 p-8 rounded-[32px] hover:bg-white hover:shadow-2xl transition-all group duration-300">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                <Gamepad2 className="w-7 h-7 text-amber-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-amber-600 transition-colors uppercase tracking-wide">Karakter Gelişimi</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Mete Han, Sultan Alparslan veya Fatih Sultan Mehmet avatarlarından birini seçin. Soruları bildikçe seviye atlayın ve benzersiz zırhlar kazanın!
              </p>
            </div>
            
            {/* Live Duels feature */}
            <div className="bg-slate-50 border border-slate-200 p-8 rounded-[32px] hover:bg-white hover:shadow-2xl transition-all group duration-300">
              <div className="w-14 h-14 rounded-2xl bg-rose-100 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                <Swords className="w-7 h-7 text-rose-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-rose-500 transition-colors uppercase tracking-wide">Soru Arenası</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Türkiye genelinde binlerce akranınızla canlı düellolara çıkın! Zamanla yarışarak soruları doğru yanıtlayın, liglerde altın basamağa tırmanın.
              </p>
            </div>

            {/* AI Coach feature */}
            <div className="bg-slate-50 border border-slate-200 p-8 rounded-[32px] hover:bg-white hover:shadow-2xl transition-all group duration-300">
              <div className="w-14 h-14 rounded-2xl bg-indigo-100 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                <BrainCircuit className="w-7 h-7 text-indigo-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-indigo-600 transition-colors uppercase tracking-wide">AI Rehber Antrenör</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Yapay zeka antrenörümüz zayıf kaldığın konuları anında tespit eder ve sana özel nokta atışı telafi testleri sunarak zaman kaybını önler.
              </p>
            </div>

            {/* Interactive Live Rooms feature */}
            <div className="bg-slate-50 border border-slate-200 p-8 rounded-[32px] hover:bg-white hover:shadow-2xl transition-all group duration-300">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                <Video className="w-7 h-7 text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-emerald-600 transition-colors uppercase tracking-wide">Canlı Soru Çözümü</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Eğlenceli canlı etüt odalarında uzman öğretmenlerimizle buluşun. Zorlandığınız soruları canlı olarak gösterin ve anında çözümlerini öğrenin.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Sınıflara Göre Eğitim Kademeleri */}
      <section id="siniflar" className="py-24 bg-slate-50 relative overflow-hidden">
        <div className="absolute top-1/2 left-0 w-[450px] h-[450px] bg-rose-200 blur-[130px] rounded-full pointer-events-none opacity-40" />
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-16 flex flex-col items-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-700 text-xs font-black uppercase tracking-widest mb-4 rounded-lg">
              🌱 HER DÜZEYE ÖZEL İÇERİK
            </div>
            <h2 className="text-3xl md:text-5xl font-black text-slate-900 uppercase tracking-tight mb-4">
              Sınıf Seviyesine Göre Eğlence Dolu Eğitim
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-base font-semibold leading-relaxed">
              İlkokulun renkli dünyasından YKS hazırlığının odaklı maratonuna kadar tüm öğrencilerimizin yanındayız.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* İlkokul Card */}
            <div className="bg-white border border-slate-200 rounded-[32px] p-6 shadow-lg hover:shadow-2xl transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 to-yellow-500 flex items-center justify-center text-white mb-6 shadow-md shadow-amber-500/10">
                  <Smile className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 uppercase mb-3 group-hover:text-amber-500 transition-colors">İlkokul Kademesi</h3>
                <span className="text-[10px] font-black uppercase tracking-widest bg-amber-100 text-amber-700 px-3 py-1 rounded-md border border-amber-200 block w-max mb-4">
                  1, 2, 3 ve 4. Sınıflar
                </span>
                <p className="text-xs text-slate-650 leading-relaxed mb-6">
                  Okuma yazmayı pekiştiren eğlenceli görsel aktiviteler, temel matematik oyunları ve hayal gücünü geliştiren interaktif resimli hikayeler!
                </p>
              </div>
              <ul className="space-y-3 mb-8 border-t border-slate-100 pt-5 text-xs text-slate-700 font-bold">
                <li className="flex items-center gap-2">⭐ Eğlenceli Boyamalı Matematik</li>
                <li className="flex items-center gap-2">⭐ İnteraktif Türkçe Masalları</li>
                <li className="flex items-center gap-2">⭐ Resimli Kelime Kartları</li>
              </ul>
            </div>

            {/* Ortaokul Card */}
            <div className="bg-white border border-slate-200 rounded-[32px] p-6 shadow-lg hover:shadow-2xl transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-600 flex items-center justify-center text-white mb-6 shadow-md shadow-purple-500/10">
                  <Trophy className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 uppercase mb-3 group-hover:text-purple-600 transition-colors">Ortaokul & LGS</h3>
                <span className="text-[10px] font-black uppercase tracking-widest bg-purple-100 text-purple-700 px-3 py-1 rounded-md border border-purple-200 block w-max mb-4">
                  5, 6, 7 ve 8. Sınıflar
                </span>
                <p className="text-xs text-slate-650 leading-relaxed mb-6">
                  Lise Giriş Sınavı (LGS) maratonuna eğlenceli hazırlık. Anlık lig karşılaşmaları, yeni nesil soru havuzu ve yapay zeka destekli rehberlik hizmeti!
                </p>
              </div>
              <ul className="space-y-3 mb-8 border-t border-slate-100 pt-5 text-xs text-slate-700 font-bold">
                <li className="flex items-center gap-2">⭐ LGS Liderlik Tablosu Ligleri</li>
                <li className="flex items-center gap-2">⭐ Yapay Zeka Hata Analitiği</li>
                <li className="flex items-center gap-2">⭐ Canlı Soru Düello Arenası</li>
              </ul>
            </div>

            {/* Lise Card */}
            <div className="bg-white border border-slate-200 rounded-[32px] p-6 shadow-lg hover:shadow-2xl transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500 to-pink-600 flex items-center justify-center text-white mb-6 shadow-md shadow-rose-500/10">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 uppercase mb-3 group-hover:text-rose-500 transition-colors">Lise & YKS</h3>
                <span className="text-[10px] font-black uppercase tracking-widest bg-rose-100 text-rose-700 px-3 py-1 rounded-md border border-rose-200 block w-max mb-4">
                  9, 10, 11, 12 ve Mezun
                </span>
                <p className="text-xs text-slate-655 leading-relaxed mb-6">
                  Üniversite sınavı hazırlığında netleri katlayan YKS derece kampları, canlı etütler, konu tarama quizleri ve detaylı kazanım eksik analitiği.
                </p>
              </div>
              <ul className="space-y-3 mb-8 border-t border-slate-100 pt-5 text-xs text-slate-700 font-bold">
                <li className="flex items-center gap-2">⭐ YKS Derece Kampları</li>
                <li className="flex items-center gap-2">⭐ Haftalık Canlı Soru Etütleri</li>
                <li className="flex items-center gap-2">⭐ Detaylı Net Artış Grafikleri</li>
              </ul>
            </div>

          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="fiyatlandirma" className="py-24 bg-white relative border-t border-slate-200 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-7xl h-[600px] pointer-events-none opacity-20">
          <div className="absolute top-[20%] left-[10%] w-[30%] h-[30%] bg-indigo-300 blur-[130px] rounded-full" />
          <div className="absolute bottom-[20%] right-[10%] w-[35%] h-[35%] bg-cyan-200 blur-[130px] rounded-full" />
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-20 flex flex-col items-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-600 text-xs font-black uppercase tracking-widest mb-4 shadow-sm animate-pulse">
              <Zap className="w-4 h-4" /> UYGUN FİYAT - MAKSİMUM BAŞARI
            </div>
            <h2 className="text-3xl md:text-5xl font-black text-slate-900 uppercase tracking-tight mb-4">
              Abonelik & Paket Planları
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-base font-semibold leading-relaxed">
              Platformumuza katılın. Yaş grubunuza ve hedeflerinize en uygun paketi seçerek YKS ve LGS başarınızı şansa bırakmayın.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto justify-center items-stretch">
            {plans.map((plan) => {
              const isVip = plan.id === "plan-vip" || plan.name.toLowerCase().includes("vip");
              const isPremium = plan.id === "plan-premium" || plan.name.toLowerCase().includes("premium");
              const isHighlighted = isVip || isPremium;

              return (
                <div 
                  key={plan.id}
                  className={`flex flex-col justify-between rounded-3xl p-8 transition-all duration-500 hover:-translate-y-2 relative group ${
                    isHighlighted 
                      ? "bg-slate-950 text-white border-2 border-indigo-500/40 shadow-[0_15px_40px_rgba(99,102,241,0.2)]" 
                      : "bg-white border border-slate-200 shadow-md hover:shadow-xl text-slate-800"
                  }`}
                >
                  {isHighlighted && (
                    <div className="absolute -inset-px bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 rounded-[22px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                  )}

                  <div>
                    {/* Top Badges */}
                    <div className="flex justify-between items-start mb-6 relative z-10">
                      {isHighlighted ? (
                        <span className="px-4 py-1.5 bg-gradient-to-r from-indigo-500 to-cyan-500 text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-md">
                          {isPremium ? "Tam Kapsamlı" : "Birebir İlgi"}
                        </span>
                      ) : (
                        <span className="px-3.5 py-1 bg-slate-100 border border-slate-200 text-slate-600 text-[10px] font-bold uppercase tracking-wider rounded-full">
                          Popüler Paket
                        </span>
                      )}
                      
                      <span className={`text-[10px] font-bold flex items-center gap-1.5 ${isHighlighted ? 'text-slate-400' : 'text-slate-500'}`}>
                        <Users className="w-3.5 h-3.5" /> {plan.subscribers || 0}+ Öğrenci
                      </span>
                    </div>

                    <h3 className={`text-2xl font-black tracking-tight mb-2 relative z-10 ${isHighlighted ? 'text-white' : 'text-slate-900'}`}>
                      {plan.name}
                    </h3>
                    <p className={`text-sm leading-relaxed mb-6 min-h-[48px] relative z-10 ${isHighlighted ? 'text-slate-300' : 'text-slate-500'}`}>
                      {plan.description}
                    </p>
                    
                    {/* Price Tag */}
                    <div className={`rounded-2xl p-5 border flex flex-col mb-8 relative z-10 transition-all duration-300 group-hover:scale-[1.02] ${
                      isHighlighted 
                        ? "bg-slate-900/80 border-white/5 shadow-inner" 
                        : "bg-slate-50 border-slate-200 shadow-sm"
                    }`}>
                      <div className="flex items-baseline gap-1">
                        <span className={`text-4xl font-black tracking-tight ${isHighlighted ? 'text-indigo-400' : 'text-indigo-600'}`}>
                          ₺{plan.price}
                        </span>
                        <span className={`text-sm font-bold ${isHighlighted ? 'text-slate-400' : 'text-slate-500'}`}>
                          / {plan.period === "Tek Seferlik" ? "Tek Seferlik Ödeme" : plan.period}
                        </span>
                      </div>
                      <span className={`text-[10px] font-bold uppercase tracking-widest mt-1.5 ${isHighlighted ? 'text-indigo-300/60' : 'text-indigo-500/80'}`}>
                        Kredi Kartı / Taksit İmkânı
                      </span>
                    </div>

                    {/* Features list */}
                    <div className="flex flex-col gap-3 mb-8 relative z-10">
                      <div className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${isHighlighted ? 'text-slate-500' : 'text-slate-400'}`}>
                        PAKETİN İÇERİĞİ
                      </div>
                      {plan.features.map((feature, idx) => (
                        <div key={idx} className="flex items-start gap-3 text-sm leading-relaxed">
                          <CheckCircle2 className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                            isHighlighted ? 'text-cyan-400' : 'text-emerald-500'
                          }`} />
                          <span className={isHighlighted ? 'text-slate-200' : 'text-slate-700'}>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Call to Action Button */}
                  <div className="relative z-10 mt-auto pt-4 border-t border-slate-100/10">
                    <Link 
                      href={`/signup?plan=${plan.id}`} 
                      className={`w-full block text-center py-3.5 px-6 rounded-2xl font-black text-sm transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] ${
                        isHighlighted 
                          ? "bg-gradient-to-r from-indigo-500 to-cyan-500 hover:brightness-110 text-white shadow-xl shadow-indigo-500/20" 
                          : "bg-slate-900 hover:bg-slate-800 text-white shadow-lg"
                      }`}
                    >
                      {isHighlighted ? "Hemen Başla & Yüksel" : "Pakete Kayıt Ol"}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Portals Section */}
      <section id="paneller" className="py-24 relative border-t border-slate-200 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16 flex flex-col items-center">
            <h2 className="text-3xl font-black text-slate-900 uppercase tracking-widest mb-4">Sisteme Giriş Portalları</h2>
            <p className="text-slate-600 text-base font-semibold">Rolünüze uygun paneli seçin ve maceraya anında atılın.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-5xl mx-auto">
            <Link href="/login" className="group p-6 rounded-3xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-lg transition-all text-left relative overflow-hidden">
              <div className="absolute -right-4 -top-4 opacity-5 group-hover:scale-110 transition-transform">
                <GraduationCap className="w-32 h-32 text-emerald-500" />
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center mb-4">
                <GraduationCap className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-emerald-600 transition-colors uppercase">Öğrenci Paneli</h3>
              <p className="text-xs text-slate-500 font-bold flex items-center gap-2 group-hover:text-emerald-600 transition-colors uppercase tracking-wider">
                Giriş Yap <ChevronRight className="w-4 h-4" />
              </p>
            </Link>

            <Link href="/login" className="group p-6 rounded-3xl bg-white border border-slate-200 hover:border-cyan-500 hover:shadow-lg transition-all text-left relative overflow-hidden">
              <div className="absolute -right-4 -top-4 opacity-5 group-hover:scale-110 transition-transform">
                <BookOpen className="w-32 h-32 text-cyan-500" />
              </div>
              <div className="w-12 h-12 rounded-xl bg-cyan-100 flex items-center justify-center mb-4">
                <BookOpen className="w-6 h-6 text-cyan-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-cyan-600 transition-colors uppercase">Öğretmen Paneli</h3>
              <p className="text-xs text-slate-500 font-bold flex items-center gap-2 group-hover:text-cyan-600 transition-colors uppercase tracking-wider">
                Giriş Yap <ChevronRight className="w-4 h-4" />
              </p>
            </Link>

            <Link href="/login" className="group p-6 rounded-3xl bg-white border border-slate-200 hover:border-amber-500 hover:shadow-lg transition-all text-left relative overflow-hidden">
              <div className="absolute -right-4 -top-4 opacity-5 group-hover:scale-110 transition-transform">
                <Users className="w-32 h-32 text-amber-500" />
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-amber-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-amber-600 transition-colors uppercase">Veli İzleme</h3>
              <p className="text-xs text-slate-500 font-bold flex items-center gap-2 group-hover:text-amber-600 transition-colors uppercase tracking-wider">
                Giriş Yap <ChevronRight className="w-4 h-4" />
              </p>
            </Link>

            <Link href="/login" className="group p-6 rounded-3xl bg-white border border-slate-200 hover:border-rose-500 hover:shadow-lg transition-all text-left relative overflow-hidden">
              <div className="absolute -right-4 -top-4 opacity-5 group-hover:scale-110 transition-transform">
                <ShieldAlert className="w-32 h-32 text-rose-500" />
              </div>
              <div className="w-12 h-12 rounded-xl bg-rose-100 flex items-center justify-center mb-4">
                <Activity className="w-6 h-6 text-rose-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-rose-600 transition-colors uppercase">Yönetici Paneli</h3>
              <p className="text-xs text-slate-500 font-bold flex items-center gap-2 group-hover:text-rose-600 transition-colors uppercase tracking-wider">
                Giriş Yap <ChevronRight className="w-4 h-4" />
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-400 via-rose-500 to-indigo-700 flex items-center justify-center shadow-md">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            <span className="font-black uppercase tracking-widest text-slate-900">KapasiteMax</span>
          </div>
          
          <div className="flex flex-wrap justify-center gap-6 text-sm text-slate-600 font-bold">
            <Link href="/hakkimizda" className="hover:text-indigo-600 transition-colors">Hakkımızda</Link>
            <Link href="/iletisim" className="hover:text-indigo-600 transition-colors">İletişim</Link>
            <Link href="/gizlilik-politikasi" className="hover:text-indigo-600 transition-colors">Gizlilik Politikası</Link>
            <Link href="/kvkk" className="hover:text-indigo-600 transition-colors">KVKK Aydınlatma Metni</Link>
          </div>
          
          <div className="text-slate-500 text-xs font-semibold">
            &copy; 2026 KapasiteMax Eğitim Teknolojileri. Tüm hakları saklıdır.
          </div>
        </div>
      </footer>

    </main>
  );
}
