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
  CreditCard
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
    id: "plan-tyt",
    name: "TYT Hazırlık Paketi",
    price: 499,
    period: "Aylık",
    status: "active",
    subscribers: 1420,
    description: "Tüm TYT konu anlatımları, soru bankası erişimi ve haftalık denemeler.",
    features: ["Tüm TYT Konuları", "10,000+ Soru Çözümü", "Yapay Zeka Çalışma Programı", "Haftalık TYT Denemeleri"]
  },
  {
    id: "plan-ayt",
    name: "AYT Uzmanlık Paketi",
    price: 599,
    period: "Aylık",
    status: "active",
    subscribers: 980,
    description: "İleri düzey AYT dersleri, özel alan denemeleri ve detaylı rehberlik videoları.",
    features: ["Sayısal/Sözel/EA AYT Konuları", "Gelişmiş Soru Çözümleri", "Konu Analiz Raporları", "Canlı Soru Çözüm Odaları"]
  },
  {
    id: "plan-vip",
    name: "VIP Birebir Koçluk",
    price: 2499,
    period: "Aylık",
    status: "active",
    subscribers: 155,
    description: "Haftalık canlı 1-1 rehber öğretmen görüşmeleri ve kişiye özel günlük takip planları.",
    features: ["Haftalık 1-1 Canlı Görüşme", "Özel Veli Bilgilendirme Portalı", "7/24 Rehberlik Desteği", "Özel Çözüm Kampları"]
  },
  {
    id: "plan-camp",
    name: "Canlı Soru Çözüm Kampı",
    price: 799,
    period: "Tek Seferlik",
    status: "active",
    subscribers: 410,
    description: "Sınav öncesi hızlandırılmış canlı konu tekrarları ve soru çözüm kampları.",
    features: ["50 Saat Canlı Yayın", "Geçmiş Yayın Kayıtları", "Kamp Özel PDF Dökümanları", "Öğretmen Soru-Cevap Grubu"]
  },
  {
    id: "plan-premium",
    name: "Premium Sınırsız Sistem",
    price: 4999,
    period: "Yıllık",
    status: "active",
    subscribers: 630,
    description: "Platformdaki tüm kurslar, sınavlar, canlı kamplar ve soru bankalarına sınırsız erişim.",
    features: ["Tüm Kurs & Kamplara Erişim", "Tüm Canlı Ders & Replayler", "Sınırsız Soru Bankası & AI Çözüm", "VIP Rehberlik Desteği"]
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
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % 3);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + 3) % 3);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-indigo-500/30 overflow-x-hidden">
      
      {/* Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/80 backdrop-blur-xl border-b border-slate-200 py-4 shadow-sm' : 'bg-transparent py-6'}`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 flex items-center justify-center shadow-md">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-black uppercase tracking-widest text-slate-900">Bilinir</span>
          </div>

          <div className="hidden md:flex items-center gap-8 font-semibold text-sm text-slate-600">
            <a href="#ozellikler" className="hover:text-indigo-600 transition-colors">Özellikler</a>
            <a href="#sinavlar" className="hover:text-indigo-600 transition-colors">Sınav Grupları</a>
            <a href="#fiyatlandirma" className="hover:text-indigo-600 transition-colors">Fiyatlandırma</a>
            <a href="#paneller" className="hover:text-indigo-600 transition-colors">Platformlar</a>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/login" className="hidden md:block text-sm font-bold text-slate-700 hover:text-indigo-600 transition-colors">
              Giriş Yap
            </Link>
            <Link href="/signup" className="px-5 py-2.5 bg-slate-900 text-white font-bold text-sm rounded-xl hover:bg-slate-800 transition-colors shadow-lg">
              Ücretsiz Başla
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section with Slider */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-24 overflow-hidden bg-gradient-to-b from-indigo-50 via-white to-slate-50 min-h-[900px] flex flex-col justify-center">
        {/* Background Effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-[800px] pointer-events-none opacity-40">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-300 blur-[120px] rounded-full animate-pulse-slow" />
          <div className="absolute top-[20%] right-[-10%] w-[40%] h-[60%] bg-cyan-200 blur-[100px] rounded-full animate-pulse-slow" style={{ animationDelay: '2s' }} />
        </div>

        <div className="relative z-10 w-full overflow-hidden">
          {/* Slider Container */}
          <div className="flex transition-transform duration-700 ease-in-out" style={{ transform: `translateX(-${currentSlide * 100}%)` }}>
            
            {/* Slide 1: Eğitimi Keşfet (Genel) */}
            <div className="w-full flex-shrink-0 flex flex-col items-center text-center px-6">
              <div className="max-w-7xl mx-auto flex flex-col items-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 text-indigo-600 text-xs font-bold uppercase tracking-widest mb-8 shadow-sm">
                  <Sparkles className="w-4 h-4" /> MEB Müfredatına Uygun
                </div>
                <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-slate-900 mb-6 max-w-5xl tracking-tight leading-[1.1]">
                  YKS ve LGS İçin <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-cyan-500">Akıllı Rehberiniz.</span>
                </h1>
                <p className="text-lg md:text-xl text-slate-600 max-w-2xl mb-10 leading-relaxed font-medium">
                  Yapay zeka tabanlı eksik analizi, on binlerce yeni nesil soru ve Türkiye geneli sıralamanızı anlık takip edebileceğiniz yeni nesil eğitim platformu.
                </p>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <Link href="/signup" className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-indigo-600 to-cyan-600 text-white font-bold rounded-2xl hover:brightness-110 transition-all shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-2 text-lg">
                    Ücretsiz Başla <ArrowRight className="w-5 h-5" />
                  </Link>
                  <a href="#ozellikler" className="w-full sm:w-auto px-8 py-4 bg-white border border-slate-200 text-slate-800 font-bold rounded-2xl hover:bg-slate-50 transition-all shadow-sm flex items-center justify-center">
                    Özellikleri Keşfet
                  </a>
                </div>
                {/* Mini Stats under Hero */}
                <div className="mt-16 pt-8 border-t border-slate-200 w-full max-w-4xl flex flex-wrap justify-center gap-8 md:gap-16">
                  <div className="flex flex-col items-center">
                    <span className="text-3xl font-black text-slate-900">120K+</span>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Soru Havuzu</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="text-3xl font-black text-orange-600 flex items-center"><Flame className="w-6 h-6 mr-1"/> 12</span>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Farklı Lig</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="text-3xl font-black text-indigo-600 flex items-center"><BrainCircuit className="w-6 h-6 mr-1"/> AI</span>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Kişisel Analiz</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Slide 2: Karakterini Seç (Oyunlaştırma Vurgusu) */}
            <div className="w-full flex-shrink-0 flex flex-col items-center text-center px-6">
              <div className="max-w-7xl mx-auto flex flex-col items-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-50 border border-orange-200 text-orange-600 text-xs font-bold uppercase tracking-widest mb-8 shadow-sm">
                  <Gamepad2 className="w-4 h-4" /> Tarihi Şahsiyetlerle Öğren
                </div>
                <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-slate-900 mb-6 max-w-5xl tracking-tight leading-[1.1]">
                  Kendi <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-rose-500">Tarihi Kahramanını</span> Seç.
                </h1>
                <p className="text-lg md:text-xl text-slate-600 max-w-2xl mb-8 leading-relaxed font-medium">
                  Sıradan profilleri unutun. Bilginizi Mete Han'ın cesaretiyle, stratejinizi Fatih'in vizyonuyla, liderliğinizi Kanuni'nin adaletiyle geliştirin!
                </p>
                
                <div className="flex flex-wrap justify-center gap-3 md:gap-6 mb-12">
                  {/* Mete Han */}
                  <div className="relative group cursor-pointer">
                    <div className="absolute inset-0 bg-orange-400 rounded-full blur opacity-40 group-hover:opacity-70 transition-opacity"></div>
                    <div className="w-20 h-20 md:w-28 md:h-28 rounded-full bg-gradient-to-tr from-orange-500 to-amber-600 flex flex-col items-center justify-center border-4 border-white shadow-xl transform group-hover:-translate-y-2 transition-all relative z-10 p-2">
                      <Swords className="w-6 h-6 md:w-8 md:h-8 text-white mb-1"/>
                      <span className="text-white text-[9px] font-black uppercase text-center leading-tight">Mete Han</span>
                    </div>
                  </div>
                  {/* Sultan Alparslan */}
                  <div className="relative group cursor-pointer transform md:translate-y-4">
                    <div className="absolute inset-0 bg-blue-400 rounded-full blur opacity-40 group-hover:opacity-70 transition-opacity"></div>
                    <div className="w-20 h-20 md:w-28 md:h-28 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex flex-col items-center justify-center border-4 border-white shadow-xl transform group-hover:-translate-y-2 transition-all relative z-10 p-2">
                      <Shield className="w-6 h-6 md:w-8 md:h-8 text-white mb-1"/>
                      <span className="text-white text-[9px] font-black uppercase text-center leading-tight">Sultan<br/>Alparslan</span>
                    </div>
                  </div>
                  {/* Fatih Sultan Mehmet */}
                  <div className="relative group cursor-pointer">
                    <div className="absolute inset-0 bg-emerald-400 rounded-full blur opacity-40 group-hover:opacity-70 transition-opacity"></div>
                    <div className="w-20 h-20 md:w-28 md:h-28 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-600 flex flex-col items-center justify-center border-4 border-white shadow-xl transform group-hover:-translate-y-2 transition-all relative z-10 p-2">
                      <Globe className="w-6 h-6 md:w-8 md:h-8 text-white mb-1"/>
                      <span className="text-white text-[9px] font-black uppercase text-center leading-tight">Fatih Sultan<br/>Mehmet</span>
                    </div>
                  </div>
                  {/* Yavuz Sultan Selim */}
                  <div className="relative group cursor-pointer transform md:translate-y-4">
                    <div className="absolute inset-0 bg-rose-400 rounded-full blur opacity-40 group-hover:opacity-70 transition-opacity"></div>
                    <div className="w-20 h-20 md:w-28 md:h-28 rounded-full bg-gradient-to-tr from-rose-500 to-red-600 flex flex-col items-center justify-center border-4 border-white shadow-xl transform group-hover:-translate-y-2 transition-all relative z-10 p-2">
                      <Flame className="w-6 h-6 md:w-8 md:h-8 text-white mb-1"/>
                      <span className="text-white text-[9px] font-black uppercase text-center leading-tight">Yavuz Sultan<br/>Selim</span>
                    </div>
                  </div>
                  {/* Kanuni Sultan Süleyman */}
                  <div className="relative group cursor-pointer">
                    <div className="absolute inset-0 bg-amber-400 rounded-full blur opacity-40 group-hover:opacity-70 transition-opacity"></div>
                    <div className="w-20 h-20 md:w-28 md:h-28 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-600 flex flex-col items-center justify-center border-4 border-white shadow-xl transform group-hover:-translate-y-2 transition-all relative z-10 p-2">
                      <Crown className="w-6 h-6 md:w-8 md:h-8 text-white mb-1"/>
                      <span className="text-white text-[9px] font-black uppercase text-center leading-tight">Kanuni<br/>Süleyman</span>
                    </div>
                  </div>
                </div>
                
                <Link href="/signup" className="px-8 py-4 bg-gradient-to-r from-orange-500 to-rose-500 text-white font-bold rounded-2xl hover:brightness-110 transition-all shadow-xl shadow-orange-500/20 flex items-center justify-center gap-2 text-lg">
                  Kahramanını Seç <ChevronRight className="w-5 h-5" />
                </Link>
              </div>
            </div>

            {/* Slide 3: Soru Savaşları */}
            <div className="w-full flex-shrink-0 flex flex-col items-center text-center px-6">
              <div className="max-w-7xl mx-auto flex flex-col items-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold uppercase tracking-widest mb-8 shadow-sm">
                  <Swords className="w-4 h-4" /> Türkiye Geneli Ligler
                </div>
                <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-slate-900 mb-6 max-w-5xl tracking-tight leading-[1.1]">
                  YKS ve LGS'de <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-purple-600">Rakiplerini Geç.</span>
                </h1>
                <p className="text-lg md:text-xl text-slate-600 max-w-2xl mb-8 leading-relaxed font-medium">
                  Gerçek rakiplerle birebir soru düellolarına katılın. Türkiye geneli deneme liglerinde yükselerek sınavdan önce gerçek sıralamanızı görün.
                </p>
                
                <div className="flex items-center justify-center gap-4 md:gap-8 mb-12">
                  <div className="bg-white p-4 md:p-6 rounded-2xl md:rounded-3xl shadow-xl flex flex-col items-center gap-2 border-2 border-indigo-100 transform -rotate-3 hover:rotate-0 transition-transform">
                    <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-indigo-100 flex items-center justify-center shadow-inner relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 to-purple-500 opacity-20"></div>
                      <span className="font-black text-indigo-700 text-xl md:text-2xl">470</span>
                    </div>
                    <span className="font-bold text-slate-800 text-base md:text-lg">Senin Puanın</span>
                    <span className="text-xs md:text-sm font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">Altın Lig</span>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-0 bg-rose-500 rounded-full blur animate-pulse opacity-50"></div>
                    <div className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-rose-500 to-red-600 rounded-full flex items-center justify-center shadow-2xl relative z-10 animate-bounce">
                      <span className="text-white font-black italic text-xl md:text-2xl">VS</span>
                    </div>
                  </div>
                  <div className="bg-white p-4 md:p-6 rounded-2xl md:rounded-3xl shadow-xl flex flex-col items-center gap-2 border-2 border-slate-100 transform rotate-3 hover:rotate-0 transition-transform">
                    <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-slate-100 flex items-center justify-center shadow-inner relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-tr from-slate-400 to-slate-300 opacity-20"></div>
                      <span className="font-black text-slate-600 text-xl md:text-2xl">455</span>
                    </div>
                    <span className="font-bold text-slate-800 text-base md:text-lg">Rakip Puanı</span>
                    <span className="text-xs md:text-sm font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-lg">Gümüş Lig</span>
                  </div>
                </div>

                <Link href="/signup" className="px-8 py-4 bg-gradient-to-r from-rose-500 to-purple-600 text-white font-bold rounded-2xl hover:brightness-110 transition-all shadow-xl shadow-rose-500/20 flex items-center justify-center gap-2 text-lg">
                  Arenaya Çık <Swords className="w-5 h-5 ml-2" />
                </Link>
              </div>
            </div>

          </div>

          {/* Slider Controls */}
          <button onClick={prevSlide} className="absolute left-4 md:left-10 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/80 backdrop-blur border border-slate-200 flex items-center justify-center text-slate-600 hover:text-indigo-600 hover:bg-white shadow-lg transition-all hover:scale-110 hidden md:flex">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button onClick={nextSlide} className="absolute right-4 md:right-10 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/80 backdrop-blur border border-slate-200 flex items-center justify-center text-slate-600 hover:text-indigo-600 hover:bg-white shadow-lg transition-all hover:scale-110 hidden md:flex">
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Slider Dots */}
          <div className="flex justify-center gap-3 mt-12 relative z-20">
            {[0, 1, 2].map((dot) => (
              <button
                key={dot}
                onClick={() => setCurrentSlide(dot)}
                className={`h-3 rounded-full transition-all duration-300 ${currentSlide === dot ? 'bg-indigo-600 w-8' : 'bg-slate-300 hover:bg-indigo-400 w-3'}`}
              />
            ))}
          </div>

        </div>
      </section>

      {/* Features: Gamification Focus (Light Mode) */}
      <section id="ozellikler" className="py-24 bg-white relative border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-black text-slate-900 uppercase tracking-wider mb-4">Yeni Nesil Sınav Hazırlığı</h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-lg">Geleneksel eğitim metotlarını, modern teknoloji ve oyunlaştırma mekanikleriyle birleştirdik. YKS ve LGS'ye hazırlanırken eğlenin.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-slate-50 border border-slate-200 p-8 rounded-3xl hover:bg-white hover:shadow-xl transition-all group">
              <div className="w-14 h-14 rounded-2xl bg-orange-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Swords className="w-7 h-7 text-orange-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Birebir Düellolar</h3>
              <p className="text-sm text-slate-600 leading-relaxed">Gerçek öğrencilerle eşleşerek zamana ve bilgiye karşı yarışın. Kazandıkça puan toplayın ve sıralamanızı yükseltin.</p>
            </div>
            
            <div className="bg-slate-50 border border-slate-200 p-8 rounded-3xl hover:bg-white hover:shadow-xl transition-all group">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Trophy className="w-7 h-7 text-amber-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Ulusal Lig Sistemi</h3>
              <p className="text-sm text-slate-600 leading-relaxed">Bronz, Gümüş, Altın ve Elmas Ligleri. Türkiye genelindeki yüz binlerce öğrenci arasındaki gerçek yerinizi görün.</p>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-8 rounded-3xl hover:bg-white hover:shadow-xl transition-all group">
              <div className="w-14 h-14 rounded-2xl bg-indigo-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <BrainCircuit className="w-7 h-7 text-indigo-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Akıllı Eksik Analizi</h3>
              <p className="text-sm text-slate-600 leading-relaxed">Yapay zeka destekli altyapımız, çözdüğünüz sorulardan yola çıkarak eksik konularınızı tespit eder ve size özel testler hazırlar.</p>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-8 rounded-3xl hover:bg-white hover:shadow-xl transition-all group">
              <div className="w-14 h-14 rounded-2xl bg-cyan-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Gamepad2 className="w-7 h-7 text-cyan-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Tarihi Kahramanlar</h3>
              <p className="text-sm text-slate-600 leading-relaxed">Mete Han, Sultan Alparslan, Fatih, Yavuz ve Kanuni gibi ecdadımızı avatar olarak seçin. Onların mirasıyla gücünüze güç katın.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Target Audiences / Exams */}
      <section id="sinavlar" className="py-24 relative overflow-hidden bg-slate-50">
        <div className="absolute top-1/2 left-0 w-[40%] h-[40%] bg-indigo-200 blur-[120px] rounded-full pointer-events-none opacity-50" />
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="flex flex-col lg:flex-row gap-16 items-center">
            
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold uppercase tracking-widest mb-6">
                Müfredata %100 Uyumlu
              </div>
              <h2 className="text-4xl md:text-5xl font-black text-slate-900 leading-tight mb-6">
                Senin için tasarlandı, <br/><span className="text-indigo-600">akıllı altyapı.</span>
              </h2>
              <p className="text-lg text-slate-600 mb-8">
                Tüm sınav gruplarına özel olarak hazırlanmış içerikler, zengin soru havuzu ve detaylı rehberlik.
              </p>
              
              <ul className="space-y-4">
                <li className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center"><CheckCircle2 className="w-4 h-4 text-emerald-600" /></div>
                  <span className="font-semibold text-slate-800">YKS (TYT - AYT) Sayısal & Eşit Ağırlık</span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center"><CheckCircle2 className="w-4 h-4 text-emerald-600" /></div>
                  <span className="font-semibold text-slate-800">LGS (8. Sınıf Lise Geçiş Sınavı)</span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center"><CheckCircle2 className="w-4 h-4 text-emerald-600" /></div>
                  <span className="font-semibold text-slate-800">5, 6, 7 ve 9, 10, 11. Sınıf Müfredat Takviyeleri</span>
                </li>
              </ul>
            </div>

            <div className="flex-1 grid grid-cols-2 gap-4">
              <div className="bg-white border border-slate-200 rounded-3xl p-6 aspect-square flex flex-col items-center justify-center text-center transform translate-y-8 shadow-md hover:shadow-xl transition-all">
                <Globe className="w-10 h-10 text-indigo-600 mb-4" />
                <h4 className="font-bold text-lg text-slate-900 mb-1">Coğrafya</h4>
                <span className="text-xs text-slate-500 font-bold uppercase">3,500+ Soru</span>
              </div>
              <div className="bg-white border border-cyan-200 rounded-3xl p-6 aspect-square flex flex-col items-center justify-center text-center shadow-lg hover:shadow-xl transition-all">
                <Activity className="w-10 h-10 text-cyan-600 mb-4" />
                <h4 className="font-bold text-lg text-slate-900 mb-1">Matematik</h4>
                <span className="text-xs text-cyan-600 font-bold uppercase">8,000+ Soru</span>
              </div>
              <div className="bg-white border border-orange-200 rounded-3xl p-6 aspect-square flex flex-col items-center justify-center text-center transform translate-y-8 shadow-md hover:shadow-xl transition-all">
                <BookOpen className="w-10 h-10 text-orange-500 mb-4" />
                <h4 className="font-bold text-lg text-slate-900 mb-1">Tarih</h4>
                <span className="text-xs text-orange-600 font-bold uppercase">4,200+ Soru</span>
              </div>
              <div className="bg-white border border-slate-200 rounded-3xl p-6 aspect-square flex flex-col items-center justify-center text-center shadow-md hover:shadow-xl transition-all">
                <Activity className="w-10 h-10 text-emerald-600 mb-4" />
                <h4 className="font-bold text-lg text-slate-900 mb-1">Fen Bilimleri</h4>
                <span className="text-xs text-slate-500 font-bold uppercase">6,000+ Soru</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="fiyatlandirma" className="py-24 bg-white relative border-t border-slate-200 overflow-hidden">
        {/* Decorative background glow for pricing section */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-7xl h-[600px] pointer-events-none opacity-20">
          <div className="absolute top-[20%] left-[10%] w-[30%] h-[30%] bg-indigo-300 blur-[130px] rounded-full" />
          <div className="absolute bottom-[20%] right-[10%] w-[35%] h-[35%] bg-cyan-200 blur-[130px] rounded-full" />
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 border border-indigo-150 text-indigo-600 text-xs font-black uppercase tracking-widest mb-4 shadow-sm animate-pulse">
              <Zap className="w-4 h-4" /> UYGUN FİYAT - MAKSİMUM BAŞARI
            </div>
            <h2 className="text-4xl md:text-6xl font-black text-slate-900 uppercase tracking-tight mb-4">
              Abonelik & Paket Planları
            </h2>
            <p className="text-slate-650 max-w-2xl mx-auto text-lg md:text-xl font-medium">
              Platformumuza katılın. Hedeflerinize en uygun paketi seçerek YKS ve LGS başarınızı şansa bırakmayın.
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
                  {/* Decorative Glow inside highlighted cards */}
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
                        <span className="px-3.5 py-1 bg-slate-100 border border-slate-200 text-slate-650 text-[10px] font-bold uppercase tracking-wider rounded-full">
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
                    <p className={`text-sm leading-relaxed mb-6 min-h-[48px] relative z-10 ${isHighlighted ? 'text-slate-350' : 'text-slate-550'}`}>
                      {plan.description}
                    </p>
                    
                    {/* Price Tag */}
                    <div className={`rounded-2xl p-5 border flex flex-col mb-8 relative z-10 transition-all duration-300 group-hover:scale-[1.02] ${
                      isHighlighted 
                        ? "bg-slate-900/80 border-white/5 shadow-inner" 
                        : "bg-slate-50 border-slate-150 shadow-sm"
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
                        Kredi Kartı / Taksit İmkanı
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
                      {isHighlighted ? "Hemen Başla & Yüksel" : "Paketi Satın Al"}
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
          <div className="text-center mb-16">
            <h2 className="text-3xl font-black text-slate-900 uppercase tracking-wider mb-4">Sisteme Giriş Portalları</h2>
            <p className="text-slate-600 text-lg">Rolünüze uygun paneli seçin ve hemen giriş yapın.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-5xl mx-auto">
            <Link href="/login" className="group p-6 rounded-3xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-lg transition-all text-left relative overflow-hidden">
              <div className="absolute -right-4 -top-4 opacity-5 group-hover:scale-110 transition-transform">
                <GraduationCap className="w-32 h-32 text-emerald-500" />
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center mb-4">
                <GraduationCap className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Öğrenci</h3>
              <p className="text-sm text-slate-500 font-medium flex items-center gap-2 group-hover:text-emerald-600 transition-colors">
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
              <h3 className="text-xl font-bold text-slate-900 mb-2">Öğretmen</h3>
              <p className="text-sm text-slate-500 font-medium flex items-center gap-2 group-hover:text-cyan-600 transition-colors">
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
              <h3 className="text-xl font-bold text-slate-900 mb-2">Veli</h3>
              <p className="text-sm text-slate-500 font-medium flex items-center gap-2 group-hover:text-amber-600 transition-colors">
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
              <h3 className="text-xl font-bold text-slate-900 mb-2">Yönetim</h3>
              <p className="text-sm text-slate-500 font-medium flex items-center gap-2 group-hover:text-rose-600 transition-colors">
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
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-md">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            <span className="font-black uppercase tracking-widest text-slate-900">Bilinir</span>
          </div>
          
          <div className="flex flex-wrap justify-center gap-6 text-sm text-slate-600 font-medium">
            <Link href="/hakkimizda" className="hover:text-indigo-600 transition-colors">Hakkımızda</Link>
            <Link href="/iletisim" className="hover:text-indigo-600 transition-colors">İletişim</Link>
            <Link href="/gizlilik-politikasi" className="hover:text-indigo-600 transition-colors">Gizlilik Politikası</Link>
            <Link href="/kvkk" className="hover:text-indigo-600 transition-colors">KVKK Aydınlatma Metni</Link>
          </div>
          
          <div className="text-slate-500 text-xs font-semibold">
            &copy; 2026 Bilinir Eğitim Teknolojileri. Tüm hakları saklıdır.
          </div>
        </div>
      </footer>

    </main>
  );
}
