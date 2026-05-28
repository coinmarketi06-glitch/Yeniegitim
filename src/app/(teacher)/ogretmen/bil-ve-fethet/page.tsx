"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  Map, 
  Trophy, 
  Users, 
  Gamepad2, 
  Swords, 
  Plus, 
  Search, 
  Brain, 
  Sparkles, 
  TrendingUp, 
  ShieldAlert, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  Award, 
  Play, 
  Flame, 
  Clock, 
  Star, 
  BookOpen, 
  User, 
  ChevronRight,
  ThumbsUp,
  RotateCcw,
  Compass,
  Crown,
  ShieldCheck,
  Zap,
  Info
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";

// Types
interface Question {
  id: string;
  text: string;
  options: string[];
  correct: string;
  category: string;
  difficulty: "Kolay" | "Orta" | "Zor";
  grade: string;
}

interface StudentPerformance {
  id: string;
  name: string;
  grade: string;
  conquerScore: number;
  regionsConquered: number;
  matchesPlayed: number;
  winRate: number;
  activeCharacter: string;
  wrongAnswers: { topic: string; count: number }[];
}

// Initial Mock Data
const INITIAL_QUESTIONS: Question[] = [
  {
    id: "q-1",
    text: "Bir tabakta 5 elma vardı. 2 tanesini yersek tabakta kaç elma kalır?",
    options: ["2 elma", "3 elma", "4 elma", "5 elma"],
    correct: "3 elma",
    category: "Matematik",
    difficulty: "Kolay",
    grade: "İlkokul 1. Sınıf"
  },
  {
    id: "q-2",
    text: "Hangi kelimenin yazımı doğrudur?",
    options: ["Kıral", "Tren", "Sıpor", "Pırasa"],
    correct: "Tren",
    category: "Türkçe",
    difficulty: "Orta",
    grade: "İlkokul 2. Sınıf"
  },
  {
    id: "q-3",
    text: "Günde 2 defa diş fırçalayan Ela, bir haftada kaç kez diş fırçalar?",
    options: ["10 kez", "12 kez", "14 kez", "16 kez"],
    correct: "14 kez",
    category: "Matematik",
    difficulty: "Zor",
    grade: "İlkokul 2. Sınıf"
  },
  {
    id: "q-4",
    text: "Aşağıdakilerden hangisi bir duyu organımız değildir?",
    options: ["Göz", "Kulak", "Kalp", "Burun"],
    correct: "Kalp",
    category: "Hayat Bilgisi",
    difficulty: "Kolay",
    grade: "İlkokul 1. Sınıf"
  },
  {
    id: "q-5",
    text: "Cumhuriyet kaç yılında ilan edilmiştir?",
    options: ["1919", "1920", "1923", "1938"],
    correct: "1923",
    category: "Sosyal Bilgiler",
    difficulty: "Kolay",
    grade: "İlkokul 4. Sınıf"
  },
  {
    id: "q-6",
    text: "Hangi sayı asal sayıdır?",
    options: ["9", "15", "17", "21"],
    correct: "17",
    category: "Matematik",
    difficulty: "Orta",
    grade: "Ortaokul 6. Sınıf"
  },
  {
    id: "q-7",
    text: "Osmanlı Devleti'nde ilk altın parayı bastıran padişah hangisidir?",
    options: ["Orhan Bey", "I. Murat", "Fatih Sultan Mehmet", "Kanuni Sultan Süleyman"],
    correct: "Fatih Sultan Mehmet",
    category: "Tarih",
    difficulty: "Zor",
    grade: "12. Sınıf"
  }
];

const STUDENTS_PERFORMANCE: StudentPerformance[] = [
  {
    id: "s-1",
    name: "Alperen Yılmaz",
    grade: "İlkokul 1. Sınıf",
    conquerScore: 1840,
    regionsConquered: 8,
    matchesPlayed: 42,
    winRate: 78,
    activeCharacter: "Mete Han",
    wrongAnswers: [
      { topic: "Çıkarma İşlemi", count: 4 },
      { topic: "Duyu Organları", count: 3 }
    ]
  },
  {
    id: "s-2",
    name: "Zeynep Kaya",
    grade: "İlkokul 2. Sınıf",
    conquerScore: 2450,
    regionsConquered: 14,
    matchesPlayed: 56,
    winRate: 85,
    activeCharacter: "Sultan Alparslan",
    wrongAnswers: [
      { topic: "Saat Okuma", count: 5 },
      { topic: "Yazım Kuralları", count: 2 }
    ]
  },
  {
    id: "s-3",
    name: "Mustafa Demir",
    grade: "Ortaokul 8. Sınıf",
    conquerScore: 1250,
    regionsConquered: 5,
    matchesPlayed: 28,
    winRate: 64,
    activeCharacter: "Mete Han",
    wrongAnswers: [
      { topic: "Onluk Bloklar", count: 6 },
      { topic: "Okuma Kuralları", count: 1 }
    ]
  },
  {
    id: "s-4",
    name: "Elif Şahin",
    grade: "12. Sınıf",
    conquerScore: 2980,
    regionsConquered: 19,
    matchesPlayed: 68,
    winRate: 91,
    activeCharacter: "Fatih Sultan Mehmet",
    wrongAnswers: [
      { topic: "Çarpma Tablosu", count: 3 },
      { topic: "Mevsimler", count: 2 }
    ]
  }
];

const MAP_REGIONS = [
  { id: "reg-1", name: "Altın Vadi", desc: "Matematik & Sayısal Arenası", flagPos: { x: 135, y: 80 } },
  { id: "reg-2", name: "Alp Dağları", desc: "Fen & Doğa Bölgesi", flagPos: { x: 370, y: 95 } },
  { id: "reg-3", name: "Zeka Kalesi", desc: "Sözel & Mantık Külliyesi", flagPos: { x: 580, y: 120 } },
  { id: "reg-4", name: "Bilge Ormanı", desc: "Dil & Edebiyat Kanyonu", flagPos: { x: 145, y: 240 } },
  { id: "reg-5", name: "Okyanus Geçidi", desc: "Genel Kültür Takımadaları", flagPos: { x: 325, y: 260 } }
];

export default function BilVeFethetPage() {
  const [questions, setQuestions] = useState<Question[]>(INITIAL_QUESTIONS);
  const [students, setStudents] = useState<StudentPerformance[]>(STUDENTS_PERFORMANCE);
  const [selectedStudent, setSelectedStudent] = useState<StudentPerformance | null>(null);
  
  // Tab states: 'questions', 'performance', 'simulation'
  const [activeTab, setActiveTab] = useState<"questions" | "performance" | "simulation">("questions");

  // New Question Form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newQuestionText, setNewQuestionText] = useState("");
  const [newOptions, setNewOptions] = useState(["", "", "", ""]);
  const [newCorrect, setNewCorrect] = useState("");
  const [newCategory, setNewCategory] = useState("Matematik");
  const [newDifficulty, setNewDifficulty] = useState<"Kolay" | "Orta" | "Zor">("Orta");
  const [newGrade, setNewGrade] = useState<string>("İlkokul 1. Sınıf");

  // Simulation States
  const [simState, setSimState] = useState<"idle" | "matchmaking" | "battle" | "finished">("idle");
  const [matchStep, setMatchStep] = useState(0);
  const [simQuestionIdx, setSimQuestionIdx] = useState(0);
  const [simTimer, setSimTimer] = useState(60);
  const [simScore1, setSimScore1] = useState(0);
  const [simScore2, setSimScore2] = useState(0);
  const score1Ref = useRef(0);
  const score2Ref = useRef(0);
  const [simCombo1, setSimCombo1] = useState(0);
  const [simCombo2, setSimCombo2] = useState(0);
  const [simActiveHero, setSimActiveHero] = useState("Mete Han");
  const [simOpponent, setSimOpponent] = useState({ name: "MiniKaşif", avatar: "🤖", grade: "1. Sınıf", isBot: true });
  const [simLog, setSimLog] = useState<string[]>([]);
  const [simCurrentQuestion, setSimCurrentQuestion] = useState<Question | null>(null);

  // Map States
  const [conqueredRegions, setConqueredRegions] = useState<string[]>(["reg-1"]);
  const [mapMessage, setMapMessage] = useState("Fethetmek için haritadaki kilitli bölgelere tıklayın!");

  // Character States
  const [characters, setCharacters] = useState([
    { name: "Mete Han", title: "Büyük Hun İmparatoru", level: 1, xp: 40, maxXP: 100, unlocked: true, condition: "Başlangıç Karakteri", aura: "Altın Tozu", bonus: "Yanlış yapıldığında ilk combo kaybını engeller." },
    { name: "Sultan Alparslan", title: "Selçuklu Aslanı", level: 1, xp: 0, maxXP: 100, unlocked: false, condition: "10 Galibiyet al", progress: 6, target: 10, bonus: "Hızlı cevaplarda +%10 ek puan sağlar." },
    { name: "Fatih Sultan Mehmet", title: "İstanbul'un Fatihi", level: 1, xp: 0, maxXP: 100, unlocked: false, condition: "5 Bölge fethet", progress: 1, target: 5, bonus: "Düello sonunda kazanılan puanı %15 artırır." },
    { name: "Yavuz Sultan Selim", title: "Çöl Aslanı", level: 1, xp: 0, maxXP: 100, unlocked: false, condition: "15 Hızlı cevap yap", progress: 4, target: 15, bonus: "Botlar karşısında doğru cevap olasılığını düşürür." },
    { name: "Kanuni Sultan Süleyman", title: "Muhteşem Süleyman", level: 1, xp: 0, maxXP: 100, unlocked: false, condition: "Elmas Ligine Yüksel", progress: 0, target: 1, bonus: "Tüm combo serilerini 2 kat puanlandırır." }
  ]);

  // Daily Tasks
  const [dailyTasks, setDailyTasks] = useState([
    { text: "3 Düello Kazan", done: 1, target: 3, reward: "50 Coin + 20 XP" },
    { text: "10 Soru Çöz", done: 7, target: 10, reward: "30 Coin" },
    { text: "1 Bölge Fethet", done: 0, target: 1, reward: "Özel Profil Çerçevesi" },
    { text: "Düelloda 5 Combo Yap", done: 1, target: 1, reward: "100 Coin" }
  ]);

  // Handle Matchmaking Simulation
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (simState === "matchmaking") {
      if (matchStep < 4) {
        timer = setTimeout(() => {
          setMatchStep(prev => prev + 1);
        }, 1200);
      } else {
        // Match found! Start Battle
        setSimState("battle");
        setSimTimer(60);
        setSimQuestionIdx(0);
        setSimScore1(0);
        setSimScore2(0);
        score1Ref.current = 0;
        score2Ref.current = 0;
        setSimCombo1(0);
        setSimCombo2(0);
        setSimCurrentQuestion(questions[Math.floor(Math.random() * questions.length)]);
        setSimLog(["Eşleşme başarıyla kuruldu!", `${simOpponent.name} düelloya katıldı.`]);
      }
    }
    return () => clearTimeout(timer);
  }, [simState, matchStep]);

  const finishBattle = (finalScore1: number, finalScore2: number) => {
    setSimState("finished");
    if (finalScore1 > finalScore2) {
      // Conquer new region simulation
      setConqueredRegions(prev => {
        const unConquered = MAP_REGIONS.filter(r => !prev.includes(r.id));
        if (unConquered.length > 0) {
          const newReg = unConquered[0].id;
          setMapMessage(`Zafer kazandın! Yeni bölge ${unConquered[0].name} fetholundu!`);
          return [...prev, newReg];
        }
        setMapMessage("Tebrikler! Tüm haritayı fethettiniz şanlı komutan!");
        return prev;
      });
    } else {
      setMapMessage("Simüle edilen düello kaybedildi. Öğrenci telafi testlerine yönlendiriliyor.");
    }
  };

  // Handle Battle Simulation Loop
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (simState === "battle") {
      if (simTimer > 0) {
        timer = setTimeout(() => {
          setSimTimer(prev => prev - 1);
          
          // Randomly trigger opponent responses during battle
          if (simTimer % 6 === 0) {
            const isCorrect = Math.random() > 0.3;
            if (isCorrect) {
              const speedBonus = Math.floor(Math.random() * 30);
              const points = 100 + speedBonus;
              setSimScore2(prev => {
                const next = prev + points;
                score2Ref.current = next;
                return next;
              });
              setSimCombo2(prev => prev + 1);
              setSimLog(prev => [`${simOpponent.name} doğru cevap verdi! (+${points} Puan, Combo x${simCombo2 + 1})`, ...prev]);
            } else {
              setSimCombo2(0);
              setSimLog(prev => [`${simOpponent.name} yanlış cevap verdi! (Combo sıfırlandı)`, ...prev]);
            }
          }
        }, 1000);
      } else {
        // Battle finished via timeout
        finishBattle(score1Ref.current, score2Ref.current);
      }
    }
    return () => clearTimeout(timer);
  }, [simState, simTimer]);

  // Handle Add Question
  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionText || !newCorrect) return;

    const newQ: Question = {
      id: `q-${questions.length + 1}`,
      text: newQuestionText,
      options: newOptions,
      correct: newCorrect,
      category: newCategory,
      difficulty: newDifficulty,
      grade: newGrade
    };

    setQuestions([...questions, newQ]);
    setNewQuestionText("");
    setNewOptions(["", "", "", ""]);
    setNewCorrect("");
    setShowAddForm(false);
  };

  // Simulate Student Answer
  const handleSimulateAnswer = (isCorrect: boolean) => {
    if (simState !== "battle" || !simCurrentQuestion) return;

    let gained = 0;
    if (isCorrect) {
      const speed = Math.floor(Math.random() * 30); // Simulated response speed
      const basePoints = 100;
      const heroBonus = simActiveHero === "Sultan Alparslan" ? 15 : 0;
      const comboMult = simCombo1 >= 3 ? 1.5 : 1;
      gained = Math.floor((basePoints + speed + heroBonus) * comboMult);

      setSimScore1(prev => {
        const next = prev + gained;
        score1Ref.current = next;
        return next;
      });
      setSimCombo1(prev => prev + 1);
      setSimLog(prev => [`Sen doğru cevap verdin! (+${gained} Puan, Combo x${simCombo1 + 1})`, ...prev]);
    } else {
      setSimCombo1(0);
      setSimLog(prev => [`Yanlış cevap verdin! (Combo sıfırlandı)`, ...prev]);
    }

    // Check if this was the last question (10th question is index 9)
    if (simQuestionIdx >= 9) {
      finishBattle(score1Ref.current, score2Ref.current);
    } else {
      // Get next question
      setSimQuestionIdx(prev => prev + 1);
      setSimCurrentQuestion(questions[Math.floor(Math.random() * questions.length)]);
    }
  };

  // Start Duel Simulation
  const startSimulation = () => {
    setSimState("matchmaking");
    setMatchStep(0);
    const botNames = ["MiniKaşif", "KaptanBilge", "GökSavaşçı", "BilgeÇocuk"];
    const chosenBot = botNames[Math.floor(Math.random() * botNames.length)];
    const targetGrade = selectedStudent ? selectedStudent.grade : "İlkokul 1. Sınıf";
    setSimOpponent({ name: chosenBot, avatar: "🤖", grade: targetGrade, isBot: true });
    setSimLog(["Eşleşme aranıyor...", `1. Sınıf Kontrolü sorgulanıyor... (${targetGrade} sınıfı)`]);
  };

  // Interactive SVG Map Click Handler
  const handleRegionClick = (regId: string, regName: string) => {
    if (conqueredRegions.includes(regId)) {
      setMapMessage(`${regName} zaten fethedilmiş! Kendi şanlı sancağın burada dalgalanıyor.`);
    } else {
      // Simulate conquer validation
      setMapMessage(`${regName} bölgesine sefer düzenlendi! Soru çözdükçe bu bölgeyi fethedeceksin.`);
      // Add visual trigger
      setConqueredRegions(prev => [...prev, regId]);
    }
  };

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth bg-[#040713] text-slate-100 font-sans pb-32">
      
      {/* Decorative Turkish Motifs Aura Background */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-500/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-500/10 blur-[130px] rounded-full pointer-events-none" />

      {/* Main Inner Wrapper */}
      <div className="px-4 md:px-8 py-8 md:py-10 max-w-[1550px] mx-auto w-full relative z-10 space-y-8">

        {/* Premium Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-[#0a0f1c]/80 border border-white/5 p-6 rounded-3xl backdrop-blur-xl shadow-2xl">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-amber-500 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Swords className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black uppercase tracking-widest text-slate-50">
                BİL VE FETHET <span className="text-cyan-400 font-light">/ Oyun Dünyası</span>
              </h1>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">
                TÜM ABONELİK PAKETLERİ İÇİN DÜNYA FETHİ VE PEDAGOJİK DÜELLO ALTYAPISI
              </p>
            </div>
          </div>
        </div>

        {/* Action Tabs Menu */}
        <div className="flex bg-slate-900 border border-slate-800 p-1.5 rounded-2xl gap-1">
          <button 
            onClick={() => setActiveTab("questions")}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "questions" ? "bg-cyan-600 text-white shadow-md shadow-cyan-600/20" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <BookOpen className="w-4 h-4 inline-block mr-2" /> Soru Bankası
          </button>
          <button 
            onClick={() => setActiveTab("performance")}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "performance" ? "bg-cyan-600 text-white shadow-md shadow-cyan-600/20" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Users className="w-4 h-4 inline-block mr-2" /> Öğrenci Takibi
          </button>
          <button 
            onClick={() => setActiveTab("simulation")}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "simulation" ? "bg-cyan-600 text-white shadow-md shadow-cyan-600/20" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Gamepad2 className="w-4 h-4 inline-block mr-2" /> Savaş Simülatörü
          </button>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* TAB 1: Soru Bankası */}
          {activeTab === "questions" && (
            <div className="bg-slate-900 border border-slate-800/80 rounded-3xl p-6 shadow-xl relative overflow-hidden">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-xl font-black uppercase text-slate-100">Öğretmen Soru Paneli</h3>
                  <p className="text-xs text-slate-400 mt-1">Sınıfa özel fetih soruları tanımlayın.</p>
                </div>
                <button 
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-indigo-650 hover:brightness-110 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-lg shadow-cyan-500/10 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Yeni Soru Ekle
                </button>
              </div>

              {/* Add Question Form Modal Overlay */}
              {showAddForm && (
                <form onSubmit={handleAddQuestion} className="bg-slate-950 border border-slate-850 p-6 rounded-2xl mb-8 space-y-4 animate-in fade-in duration-300">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                    <h4 className="text-sm font-black uppercase tracking-wider text-cyan-400">Yeni Soru Oluşturucu</h4>
                    <button type="button" onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-white cursor-pointer"><X className="w-4 h-4" /></button>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Soru Metni</label>
                    <textarea 
                      required
                      value={newQuestionText}
                      onChange={(e) => setNewQuestionText(e.target.value)}
                      placeholder="1. veya 2. sınıf düzeyine uygun kısa ve anlaşılır soru metni..."
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:border-cyan-500 outline-none text-slate-200"
                      rows={2}
                    />
                  </div>

                  {/* Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {newOptions.map((opt, idx) => (
                      <div key={idx} className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{idx + 1}. Seçenek ({["A", "B", "C", "D"][idx]})</label>
                        <input 
                          type="text" 
                          required
                          value={opt}
                          onChange={(e) => {
                            const updated = [...newOptions];
                            updated[idx] = e.target.value;
                            setNewOptions(updated);
                          }}
                          placeholder={`Şık ${idx + 1}`}
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs focus:border-cyan-500 outline-none text-slate-200"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Correct answer, difficulty, category, grade */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Doğru Cevap</label>
                      <select 
                        required
                        value={newCorrect}
                        onChange={(e) => setNewCorrect(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-850 rounded-xl px-3 py-2 text-xs focus:border-cyan-500 outline-none text-slate-350 cursor-pointer"
                      >
                        <option value="">Seçin</option>
                        {newOptions.map((opt, i) => (
                          <option key={i} value={opt}>{["A", "B", "C", "D"][i]}: {opt || `Boş (${i+1})`}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Sınıf Kademesi</label>
                      <select 
                        value={newGrade}
                        onChange={(e) => setNewGrade(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-850 rounded-xl px-3 py-2 text-xs focus:border-cyan-500 outline-none text-slate-350 cursor-pointer"
                      >
                        <option value="İlkokul 1. Sınıf">İlkokul 1. Sınıf</option>
                        <option value="İlkokul 2. Sınıf">İlkokul 2. Sınıf</option>
                        <option value="İlkokul 3. Sınıf">İlkokul 3. Sınıf</option>
                        <option value="İlkokul 4. Sınıf">İlkokul 4. Sınıf</option>
                        <option value="Ortaokul 5. Sınıf">Ortaokul 5. Sınıf</option>
                        <option value="Ortaokul 6. Sınıf">Ortaokul 6. Sınıf</option>
                        <option value="Ortaokul 7. Sınıf">Ortaokul 7. Sınıf</option>
                        <option value="Ortaokul 8. Sınıf">Ortaokul 8. Sınıf</option>
                        <option value="9. Sınıf">9. Sınıf</option>
                        <option value="10. Sınıf">10. Sınıf</option>
                        <option value="11. Sınıf">11. Sınıf</option>
                        <option value="12. Sınıf">12. Sınıf</option>
                        <option value="Mezun">Mezun</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Kategori</label>
                      <select 
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-850 rounded-xl px-3 py-2 text-xs focus:border-cyan-500 outline-none text-slate-350 cursor-pointer"
                      >
                        <option value="Matematik">Matematik</option>
                        <option value="Türkçe">Türkçe</option>
                        <option value="Hayat Bilgisi">Hayat Bilgisi</option>
                        <option value="Genel Kültür">Genel Kültür</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Zorluk</label>
                      <select 
                        value={newDifficulty}
                        onChange={(e) => setNewDifficulty(e.target.value as any)}
                        className="w-full bg-slate-900 border border-slate-850 rounded-xl px-3 py-2 text-xs focus:border-cyan-500 outline-none text-slate-350 cursor-pointer"
                      >
                        <option value="Kolay">Kolay</option>
                        <option value="Orta">Orta</option>
                        <option value="Zor">Zor</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                    <button type="button" onClick={() => setShowAddForm(false)} className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-slate-300 rounded-xl text-xs font-bold uppercase transition-all cursor-pointer">Vazgeç</button>
                    <button type="submit" className="px-4 py-2 bg-cyan-600 hover:brightness-110 text-white rounded-xl text-xs font-black uppercase transition-all cursor-pointer">Soru Kaydet</button>
                  </div>
                </form>
              )}

              {/* Questions List */}
              <div className="space-y-4">
                {questions.map((q) => (
                  <div key={q.id} className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 hover:border-slate-750 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4 group">
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-2 items-center">
                        <span className="text-[9px] font-black uppercase bg-slate-800 border border-slate-750 px-2 py-0.5 rounded text-slate-300">{q.category}</span>
                        <span className="text-[9px] font-black uppercase bg-cyan-900/40 border border-cyan-800/40 px-2 py-0.5 rounded text-cyan-300">{q.grade}</span>
                        
                        <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded border ${
                          q.difficulty === "Kolay" 
                            ? "bg-emerald-950/40 border-emerald-800/40 text-emerald-400" 
                            : q.difficulty === "Orta"
                            ? "bg-amber-950/40 border-amber-800/40 text-amber-400"
                            : "bg-rose-950/40 border-rose-800/40 text-rose-400"
                        }`}>{q.difficulty}</span>
                      </div>
                      <p className="text-sm font-bold text-slate-100 group-hover:text-cyan-400 transition-colors">{q.text}</p>
                      
                      {/* Display options */}
                      <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs text-slate-400 pt-1">
                        {q.options.map((opt, i) => (
                          <div key={i} className={opt === q.correct ? "text-emerald-400 font-bold" : ""}>
                            {["A", "B", "C", "D"][i]}) {opt} {opt === q.correct && "✓"}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={() => {
                          setQuestions(questions.filter(item => item.id !== q.id));
                        }}
                        className="p-2 bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
                        title="Soruyu Sil"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: Öğrenci Takibi & Performans */}
          {activeTab === "performance" && (
            <div className="space-y-8">
              
              {/* Leaderboard Card */}
              <div className="bg-slate-900 border border-slate-800/80 rounded-3xl p-6 shadow-xl">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-xl font-black uppercase text-slate-100">Bil ve Fethet Sınıf Sıralaması</h3>
                    <p className="text-xs text-slate-400 mt-1">Öğrencilerin harita fetih puanlarına göre anlık liderlik tablosu.</p>
                  </div>
                  <Trophy className="w-6 h-6 text-amber-500" />
                </div>

                <div className="space-y-3">
                  {students.sort((a,b) => b.conquerScore - a.conquerScore).map((std, idx) => (
                    <div 
                      key={std.id}
                      onClick={() => setSelectedStudent(selectedStudent?.id === std.id ? null : std)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
                        selectedStudent?.id === std.id
                          ? "bg-slate-950 border-cyan-500 shadow-[0_4px_20px_rgba(6,182,212,0.1)]"
                          : "bg-slate-950/80 border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm ${
                          idx === 0 
                            ? "bg-amber-500 text-slate-950 animate-bounce" 
                            : idx === 1 
                            ? "bg-slate-300 text-slate-950" 
                            : idx === 2 
                            ? "bg-amber-700 text-white" 
                            : "bg-slate-850 text-slate-400"
                        }`}>
                          #{idx + 1}
                        </div>

                        <div>
                          <h4 className="font-bold text-slate-100 text-sm">{std.name}</h4>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[9px] font-black uppercase bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">{std.grade}</span>
                            <span className="text-[10px] font-semibold text-slate-500">Seçili Kahraman: <strong className="text-cyan-400">{std.activeCharacter}</strong></span>
                          </div>
                        </div>
                      </div>

                      {/* Performance Metrikleri */}
                      <div className="flex items-center gap-8 text-xs font-mono">
                        <div className="text-right">
                          <span className="text-[9px] block text-slate-500 font-sans font-bold uppercase tracking-wider">Fetih Puanı</span>
                          <strong className="text-cyan-400 font-black">{std.conquerScore} Puan</strong>
                        </div>
                        <div className="text-right">
                          <span className="text-[9px] block text-slate-500 font-sans font-bold uppercase tracking-wider">Bölgeler</span>
                          <strong className="text-amber-500 font-black">{std.regionsConquered} Bölge</strong>
                        </div>
                        <div className="text-right">
                          <span className="text-[9px] block text-slate-500 font-sans font-bold uppercase tracking-wider">Galibiyet Oranı</span>
                          <strong className="text-emerald-400 font-black">%{std.winRate}</strong>
                        </div>
                        <ChevronRight className={`w-4 h-4 text-slate-500 transition-transform ${selectedStudent?.id === std.id ? 'rotate-90 text-cyan-400' : ''}`} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Student Detailed Breakdown Drawer */}
              {selectedStudent && (
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl animate-in slide-in-from-bottom duration-300">
                  <div className="flex justify-between items-start border-b border-slate-800 pb-4 mb-6">
                    <div>
                      <h4 className="text-lg font-black uppercase text-slate-100">{selectedStudent.name} Detaylı Analizi</h4>
                      <p className="text-xs text-slate-400 mt-1">Sistem tarafından tespit edilen zayıf konular ve telafi hedefleri.</p>
                    </div>
                    <button onClick={() => setSelectedStudent(null)} className="p-1 text-slate-400 hover:text-white bg-slate-850 hover:bg-slate-800 rounded-lg cursor-pointer"><X className="w-4 h-4" /></button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    
                    {/* Wrong Answer Analysis */}
                    <div className="space-y-4">
                      <h5 className="text-xs font-black uppercase tracking-wider text-rose-500 flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4" /> En Sık Hata Yapılan Konular
                      </h5>

                      <div className="space-y-3">
                        {selectedStudent.wrongAnswers.map((w, i) => (
                          <div key={i} className="p-3 bg-slate-950/80 border border-slate-850 rounded-xl flex justify-between items-center">
                            <span className="text-xs font-bold text-slate-200">{w.topic}</span>
                            <span className="text-xs font-mono font-black text-rose-500 bg-rose-500/10 px-2.5 py-1 rounded-md">{w.count} Hata</span>
                          </div>
                        ))}
                      </div>

                      <div className="p-4 bg-cyan-950/30 border border-cyan-900/30 rounded-xl flex items-start gap-3 mt-4">
                        <Brain className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <h6 className="text-xs font-bold text-slate-200">AI Pedagojik Telafi Reçetesi</h6>
                          <p className="text-[11px] text-slate-400 leading-relaxed">
                            Öğrenci 3 düelloda üst üste bölge kaybetti. Yapay zeka telafi için yarınki günlük görev havuzuna otomatik olarak <strong>Saat Okuma</strong> testleri atadı.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Historical character performance */}
                    <div className="space-y-4">
                      <h5 className="text-xs font-black uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                        <Award className="w-4 h-4" /> Oyuncu ve Karakter Karnesi
                      </h5>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-slate-950/80 border border-slate-850 rounded-2xl text-center">
                          <span className="text-[9px] block text-slate-500 font-bold uppercase tracking-wider mb-1">Toplam Düello</span>
                          <strong className="text-xl font-black text-slate-200">{selectedStudent.matchesPlayed} Maç</strong>
                        </div>
                        <div className="p-4 bg-slate-950/80 border border-slate-850 rounded-2xl text-center">
                          <span className="text-[9px] block text-slate-500 font-bold uppercase tracking-wider mb-1">Başarı Karnesi</span>
                          <strong className="text-xl font-black text-emerald-400">%{selectedStudent.winRate} Win</strong>
                        </div>
                      </div>

                      <div className="p-4 bg-slate-950/80 border border-slate-850 rounded-2xl flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-2xl shadow-inner">
                          ⚔️
                        </div>
                        <div className="space-y-1">
                          <span className="text-[9px] block text-slate-500 font-bold uppercase tracking-wider">Aktif Kullanılan Ecdad</span>
                          <strong className="text-sm font-black text-slate-200">{selectedStudent.activeCharacter}</strong>
                          <span className="text-[10px] block text-slate-400">Karakter Seviyesi: <strong className="text-amber-500">Seviye 2</strong></span>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              )}

            </div>
          )}

          {/* TAB 3: 1v1 Düello & Bot Simülatörü */}
          {activeTab === "simulation" && (
            <div className="bg-slate-900 border border-slate-800/80 rounded-3xl p-6 shadow-xl relative overflow-hidden">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-xl font-black uppercase text-slate-100">1v1 Düello & Bot Simülatörü</h3>
                  <p className="text-xs text-slate-400 mt-1">Eşleşme, bot sistemleri ve fetih mekaniklerini anlık test edin.</p>
                </div>
                {simState === "idle" && (
                  <button 
                    onClick={startSimulation}
                    className="px-5 py-3 bg-gradient-to-r from-cyan-600 via-indigo-650 to-amber-500 hover:brightness-110 text-white rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-xl shadow-cyan-500/10 cursor-pointer flex items-center gap-2"
                  >
                    <Play className="w-4 h-4 fill-white" /> Düello Başlat
                  </button>
                )}
                {simState !== "idle" && (
                  <button 
                    onClick={() => setSimState("idle")}
                    className="px-3 py-1.5 bg-slate-950 border border-slate-850 text-slate-400 hover:text-white rounded-xl text-xs font-bold uppercase tracking-wide cursor-pointer flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Sıfırla
                  </button>
                )}
              </div>

              {/* IDLE STATE */}
              {simState === "idle" && (
                <div className="py-12 border-2 border-dashed border-slate-800 rounded-2xl text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-slate-950 border border-slate-850 flex items-center justify-center text-4xl mx-auto shadow-inner">
                    ⚔️
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-200">Canlı Savaş Simülatörü Hazır</h4>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      Öğrencilerin oyunlaştırılmış 1v1 sınav deneyimini simüle edin. Eşleşme öncelikleri ve bot algoritmalarını test edin.
                    </p>
                  </div>
                </div>
              )}

              {/* MATCHMAKING STATE */}
              {simState === "matchmaking" && (
                <div className="py-12 border border-slate-800 rounded-2xl text-center space-y-6 bg-slate-950/40">
                  <div className="relative w-20 h-20 mx-auto">
                    <div className="absolute inset-0 rounded-full border-4 border-cyan-500/20 animate-ping" />
                    <div className="absolute inset-0 rounded-full border-t-4 border-cyan-500 animate-spin" />
                    <div className="absolute inset-2 rounded-full bg-slate-950 border border-slate-850 flex items-center justify-center text-2xl font-black">
                      🔍
                    </div>
                  </div>

                  <div className="space-y-3 max-w-sm mx-auto">
                    <h4 className="font-bold text-slate-200 uppercase tracking-widest text-xs">Eşleşme Havuzu Aranıyor</h4>
                    
                    {/* Steps indicators */}
                    <div className="space-y-2 text-xs text-left bg-slate-950 border border-slate-850 p-4 rounded-xl font-mono text-slate-400">
                      <div className="flex items-center gap-2">
                        <span className={matchStep >= 1 ? "text-emerald-400" : "text-slate-600 animate-pulse"}>{matchStep >= 1 ? "✓" : "⚡"}</span>
                        <span className={matchStep >= 1 ? "text-slate-200" : ""}>1. Aynı Sınıf Kontrolü ({simOpponent.grade} Havuzu)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={matchStep >= 2 ? "text-emerald-400" : "text-slate-600"}>{matchStep >= 2 ? "✓" : matchStep === 1 ? "⚡ animate-pulse" : "○"}</span>
                        <span className={matchStep >= 2 ? "text-slate-200" : ""}>2. Yakın Güç Puanı Sorgusu (1500-2000 GP)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={matchStep >= 3 ? "text-emerald-400" : "text-slate-600"}>{matchStep >= 3 ? "✓" : matchStep === 2 ? "⚡ animate-pulse" : "○"}</span>
                        <span className={matchStep >= 3 ? "text-slate-200" : ""}>3. Yakın Cevap Hızı Karşılaştırması</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={matchStep >= 4 ? "text-emerald-400" : "text-slate-600"}>{matchStep >= 4 ? "✓" : matchStep === 3 ? "⚡ animate-pulse" : "○"}</span>
                        <span className={matchStep >= 4 ? "text-slate-200" : ""}>4. Rakip Bulunamadı, AI Bot Eşleşti: {simOpponent.name}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* BATTLE STATE */}
              {simState === "battle" && simCurrentQuestion && (
                <div className="space-y-6">
                  
                  {/* Duel Header */}
                  <div className="flex justify-between items-center bg-slate-950 border border-slate-850 p-4 rounded-2xl">
                    {/* Player 1 */}
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-cyan-600 flex items-center justify-center text-xl shadow-lg shadow-cyan-500/20">
                        🛡️
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-100 text-xs">Sen ({simActiveHero})</h4>
                        <strong className="text-sm font-black text-cyan-400">{simScore1} Puan</strong>
                        <span className="text-[10px] block text-slate-500">Combo: x{simCombo1}</span>
                      </div>
                    </div>

                    {/* Timer */}
                    <div className="text-center bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl">
                      <span className="text-[9px] block text-slate-500 font-bold uppercase tracking-widest">Kalan Süre</span>
                      <strong className="text-xl font-black font-mono text-rose-500 flex items-center gap-1.5 justify-center">
                        <Clock className="w-4 h-4 shrink-0" /> {simTimer}s
                      </strong>
                    </div>

                    {/* Player 2 (Bot) */}
                    <div className="flex items-center gap-3 text-right">
                      <div>
                        <h4 className="font-bold text-slate-100 text-xs">{simOpponent.name}</h4>
                        <strong className="text-sm font-black text-amber-500">{simScore2} Puan</strong>
                        <span className="text-[10px] block text-slate-500">Combo: x{simCombo2}</span>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-rose-600 flex items-center justify-center text-xl shadow-lg shadow-rose-500/20">
                        {simOpponent.avatar}
                      </div>
                    </div>
                  </div>

                  {/* Simulated Question Board */}
                  <div className="p-6 bg-slate-950 border border-slate-850 rounded-3xl text-center space-y-6 relative overflow-hidden">
                    <span className="text-[10px] font-black bg-cyan-900/40 border border-cyan-800/40 text-cyan-400 px-3 py-1 rounded-md uppercase tracking-wider">
                      SORU #{simQuestionIdx + 1} ({simCurrentQuestion.category})
                    </span>

                    <h4 className="text-base font-black text-slate-100 leading-snug">
                      {simCurrentQuestion.text}
                    </h4>

                    {/* Interactive answers simulation */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto">
                      {simCurrentQuestion.options.map((opt, i) => {
                        const isCorrect = opt === simCurrentQuestion.correct;
                        return (
                          <button
                            key={i}
                            onClick={() => handleSimulateAnswer(isCorrect)}
                            className="p-3 bg-slate-900 border border-slate-800 hover:border-cyan-500 rounded-2xl text-xs font-bold text-slate-300 hover:text-slate-100 text-left transition-all active:scale-[0.98] cursor-pointer"
                          >
                            <span className="text-cyan-500 inline-block mr-2 font-mono uppercase">{["a", "b", "c", "d"][i]})</span> {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Battle Logs */}
                  <div className="p-4 bg-slate-950/80 border border-slate-850 rounded-2xl max-h-32 overflow-y-auto text-xs font-mono text-slate-400 space-y-1.5 custom-scrollbar">
                    {simLog.map((log, index) => (
                      <div key={index} className="flex gap-2">
                        <span className="text-slate-600">[{simTimer}s]</span>
                        <span>{log}</span>
                      </div>
                    ))}
                  </div>

                </div>
              )}

              {/* FINISHED STATE */}
              {simState === "finished" && (
                <div className="py-8 text-center space-y-6 animate-in zoom-in-95 duration-300">
                  <div className="w-20 h-20 rounded-full bg-slate-950 border border-slate-850 flex items-center justify-center text-5xl mx-auto shadow-inner animate-bounce">
                    {simScore1 > simScore2 ? "👑" : "💀"}
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xl font-black uppercase tracking-wider text-slate-50">
                      {simScore1 > simScore2 ? "ZAFER! BÖLGE FETHEDİLDİ" : "YENİLGİ! BÖLGE SAVUNULAMADI"}
                    </h4>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto">
                      {simScore1 > simScore2 
                        ? `Tebrikler, ecdadın şanına layık bir düello oldu. Yeni bölge fethettin!` 
                        : `AI Bot ${simOpponent.name} hızlı cevap bonuslarıyla seni mağlup etti. Tekrar dene!`
                      }
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto text-xs font-mono bg-slate-950 border border-slate-850 p-4 rounded-2xl">
                    <div className="text-left border-r border-slate-800 pr-2">
                      <span className="text-[9px] block text-slate-500 font-bold uppercase">Sen</span>
                      <strong className="text-cyan-400 text-sm font-black">{simScore1} Puan</strong>
                    </div>
                    <div className="text-right pl-2">
                      <span className="text-[9px] block text-slate-500 font-bold uppercase">{simOpponent.name}</span>
                      <strong className="text-amber-500 text-sm font-black">{simScore2} Puan</strong>
                    </div>
                  </div>

                  <div className="flex justify-center gap-3 pt-3">
                    <button 
                      onClick={() => setSimState("idle")}
                      className="px-4 py-2.5 bg-slate-900 border border-slate-850 text-slate-300 rounded-xl text-xs font-bold uppercase hover:bg-slate-850 transition-all cursor-pointer"
                    >
                      Ana Menüye Dön
                    </button>
                    <button 
                      onClick={startSimulation}
                      className="px-4 py-2.5 bg-cyan-600 hover:brightness-110 text-white rounded-xl text-xs font-black uppercase transition-all cursor-pointer"
                    >
                      Yeniden Düello
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

            {/* SVG İnteraktif Dünya Fetih Haritası (Conquest Map Mockup) */}
          <div className="bg-[#0a0f1c]/90 border border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden backdrop-blur-xl">
            {/* Background topological grid visual element */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-10 pointer-events-none" />

            <div className="flex justify-between items-center mb-6 border-b border-white/5 pb-4 relative z-10">
              <div>
                <h3 className="text-xl font-black uppercase text-slate-100 flex items-center gap-2">
                  <Compass className="w-5 h-5 text-cyan-400" /> İnteraktif UEP Fetih Haritası
                </h3>
                <p className="text-xs text-slate-400 mt-1">SVG tabanlı, mobil uyumlu canlı fetih durum paneli.</p>
              </div>
              <Map className="w-5 h-5 text-cyan-400 animate-pulse" />
            </div>

            {/* Harita İlerleme Çubuğu - Sleek Segmented Conquest Progress */}
            <div className="mb-6 bg-slate-950/60 border border-white/5 p-4 rounded-2xl relative overflow-hidden z-10 animate-in fade-in duration-500">
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] block text-slate-500 font-bold uppercase tracking-widest">Genel Fetih İlerlemesi</span>
                  <strong className="text-base text-slate-100 font-black tracking-wide flex items-center gap-2">
                    <Crown className="w-4 h-4 text-amber-400" />
                    {Math.round((conqueredRegions.length / MAP_REGIONS.length) * 100)}% Toprak Fetholundu
                  </strong>
                </div>
                
                {/* Segmented indicators for each region */}
                <div className="flex flex-wrap gap-2 flex-1 max-w-md md:justify-end">
                  {MAP_REGIONS.map((r, index) => {
                    const active = conqueredRegions.includes(r.id);
                    return (
                      <div key={r.id} className="flex-1 min-w-[70px] space-y-1.5">
                        <div className={`h-2 rounded-full transition-all duration-500 shadow-sm ${
                          active 
                            ? "bg-gradient-to-r from-cyan-400 to-indigo-500 shadow-cyan-500/20" 
                            : "bg-slate-900 border border-white/5"
                        }`} />
                        <div className="flex justify-between items-center px-1">
                          <span className={`text-[9px] font-bold uppercase tracking-wider ${active ? "text-cyan-400" : "text-slate-500"}`}>
                            {r.name.split(" ")[0]}
                          </span>
                          <span className="text-[8px] font-mono text-slate-500">
                            {active ? "✓" : "Kilitli"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Conquest SVG Map Display - Stylized neon borders and professional landmarks */}
            <div className="w-full aspect-[2/1] rounded-3xl bg-[#02040a] border border-white/10 relative overflow-hidden flex items-center justify-center p-4 shadow-inner group [perspective:1400px]">
              <svg 
                viewBox="0 0 800 400" 
                className="w-full h-full select-none relative z-10 transition-all duration-700 ease-out group-hover:rotate-x-[15deg] group-hover:rotate-y-[-2deg] group-hover:scale-[1.03]"
                style={{ 
                  transform: "rotateX(22deg) rotateY(-5deg) rotateZ(0.5deg)", 
                  transformStyle: "preserve-3d",
                  filter: "drop-shadow(0 30px 45px rgba(0, 0, 0, 0.8))"
                }}
              >
                
                {/* Grid Lines for tactical feel */}
                <defs>
                  <radialGradient id="glow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
                  </radialGradient>
                  
                  {/* Earthen Physical Terrain Gradients - Active */}
                  <linearGradient id="vadi-active" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#854d0e" stopOpacity="0.75"/>
                    <stop offset="50%" stopColor="#ca8a04" stopOpacity="0.6"/>
                    <stop offset="100%" stopColor="#fef08a" stopOpacity="0.45"/>
                  </linearGradient>
                  <linearGradient id="vadi-locked" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#1e1b4b" stopOpacity="0.85"/>
                    <stop offset="100%" stopColor="#312e81" stopOpacity="0.7"/>
                  </linearGradient>

                  <linearGradient id="dag-active" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#1e1e2d" stopOpacity="0.8"/>
                    <stop offset="50%" stopColor="#4a4d66" stopOpacity="0.65"/>
                    <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.5"/>
                  </linearGradient>
                  <linearGradient id="dag-locked" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#1e1b4b" stopOpacity="0.85"/>
                    <stop offset="100%" stopColor="#312e81" stopOpacity="0.7"/>
                  </linearGradient>

                  <linearGradient id="kale-active" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#701a75" stopOpacity="0.75"/>
                    <stop offset="50%" stopColor="#a21caf" stopOpacity="0.6"/>
                    <stop offset="100%" stopColor="#f0abfc" stopOpacity="0.45"/>
                  </linearGradient>
                  <linearGradient id="kale-locked" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#1e1b4b" stopOpacity="0.85"/>
                    <stop offset="100%" stopColor="#312e81" stopOpacity="0.7"/>
                  </linearGradient>

                  <linearGradient id="orman-active" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#064e3b" stopOpacity="0.75"/>
                    <stop offset="50%" stopColor="#0f766e" stopOpacity="0.6"/>
                    <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0.45"/>
                  </linearGradient>
                  <linearGradient id="orman-locked" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#1e1b4b" stopOpacity="0.85"/>
                    <stop offset="100%" stopColor="#312e81" stopOpacity="0.7"/>
                  </linearGradient>

                  <linearGradient id="okyanus-active" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#164e63" stopOpacity="0.75"/>
                    <stop offset="50%" stopColor="#0891b2" stopOpacity="0.6"/>
                    <stop offset="100%" stopColor="#67e8f9" stopOpacity="0.45"/>
                  </linearGradient>
                  <linearGradient id="okyanus-locked" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#1e1b4b" stopOpacity="0.85"/>
                    <stop offset="100%" stopColor="#312e81" stopOpacity="0.7"/>
                  </linearGradient>

                  {/* Topographical Contour Gradients */}
                  <linearGradient id="contour-vadi" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fef08a" stopOpacity="0.2"/>
                    <stop offset="100%" stopColor="#eab308" stopOpacity="0.05"/>
                  </linearGradient>
                  <linearGradient id="contour-dag" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#cbd5e1" stopOpacity="0.2"/>
                    <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.05"/>
                  </linearGradient>
                  <linearGradient id="contour-kale" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f0abfc" stopOpacity="0.2"/>
                    <stop offset="100%" stopColor="#d946ef" stopOpacity="0.05"/>
                  </linearGradient>
                  <linearGradient id="contour-orman" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#99f6e4" stopOpacity="0.2"/>
                    <stop offset="100%" stopColor="#0d9488" stopOpacity="0.05"/>
                  </linearGradient>
                  <linearGradient id="contour-okyanus" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#a5f3fc" stopOpacity="0.2"/>
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.05"/>
                  </linearGradient>

                  <linearGradient id="flag-glow" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#f43f5e" />
                    <stop offset="100%" stopColor="#fda4af" />
                  </linearGradient>
                </defs>

                {/* Sea wave details inside water/background */}
                <g opacity="0.12">
                  <path d="M 280 320 Q 290 317 300 320 Q 310 323 320 320" fill="none" stroke="#22d3ee" strokeWidth="1.5" />
                  <path d="M 370 330 Q 380 327 390 330 Q 400 333 410 330" fill="none" stroke="#22d3ee" strokeWidth="1.5" />
                  <path d="M 600 340 Q 610 337 620 340 Q 630 343 640 340" fill="none" stroke="#22d3ee" strokeWidth="1.5" />
                </g>

                {/* Sea Monster Silhouette in background */}
                <path d="M 450 310 C 460 305 470 310 475 320 C 480 310 490 305 500 310 L 495 315 C 488 312 482 315 478 322 C 473 315 467 312 460 315 Z" fill="#06b6d4" opacity="0.05" />

                {/* Tactical Web Route Connections showing 3D paths between region flags */}
                <g>
                  {/* Path 1: reg-1 to reg-2 */}
                  <path 
                    d="M 135 80 Q 252 70 370 95" 
                    fill="none" 
                    stroke={conqueredRegions.includes("reg-1") && conqueredRegions.includes("reg-2") ? "#38bdf8" : "#334155"} 
                    strokeWidth={conqueredRegions.includes("reg-1") && conqueredRegions.includes("reg-2") ? "3.5" : "1.5"} 
                    strokeDasharray={conqueredRegions.includes("reg-1") && conqueredRegions.includes("reg-2") ? "none" : "6,6"} 
                    className="transition-all duration-500"
                    opacity={conqueredRegions.includes("reg-1") && conqueredRegions.includes("reg-2") ? "0.85" : "0.3"}
                    style={conqueredRegions.includes("reg-1") && conqueredRegions.includes("reg-2") ? { filter: "drop-shadow(0 0 6px #0ea5e9)" } : {}}
                  />

                  {/* Path 2: reg-2 to reg-3 */}
                  <path 
                    d="M 370 95 Q 475 100 580 120" 
                    fill="none" 
                    stroke={conqueredRegions.includes("reg-2") && conqueredRegions.includes("reg-3") ? "#e879f9" : "#334155"} 
                    strokeWidth={conqueredRegions.includes("reg-2") && conqueredRegions.includes("reg-3") ? "3.5" : "1.5"} 
                    strokeDasharray={conqueredRegions.includes("reg-2") && conqueredRegions.includes("reg-3") ? "none" : "6,6"} 
                    className="transition-all duration-500"
                    opacity={conqueredRegions.includes("reg-2") && conqueredRegions.includes("reg-3") ? "0.85" : "0.3"}
                    style={conqueredRegions.includes("reg-2") && conqueredRegions.includes("reg-3") ? { filter: "drop-shadow(0 0 6px #d946ef)" } : {}}
                  />

                  {/* Path 3: reg-1 to reg-4 */}
                  <path 
                    d="M 135 80 Q 130 160 145 240" 
                    fill="none" 
                    stroke={conqueredRegions.includes("reg-1") && conqueredRegions.includes("reg-4") ? "#34d399" : "#334155"} 
                    strokeWidth={conqueredRegions.includes("reg-1") && conqueredRegions.includes("reg-4") ? "3.5" : "1.5"} 
                    strokeDasharray={conqueredRegions.includes("reg-1") && conqueredRegions.includes("reg-4") ? "none" : "6,6"} 
                    className="transition-all duration-500"
                    opacity={conqueredRegions.includes("reg-1") && conqueredRegions.includes("reg-4") ? "0.85" : "0.3"}
                    style={conqueredRegions.includes("reg-1") && conqueredRegions.includes("reg-4") ? { filter: "drop-shadow(0 0 6px #10b981)" } : {}}
                  />

                  {/* Path 4: reg-4 to reg-5 */}
                  <path 
                    d="M 145 240 Q 235 250 325 260" 
                    fill="none" 
                    stroke={conqueredRegions.includes("reg-4") && conqueredRegions.includes("reg-5") ? "#22d3ee" : "#334155"} 
                    strokeWidth={conqueredRegions.includes("reg-4") && conqueredRegions.includes("reg-5") ? "3.5" : "1.5"} 
                    strokeDasharray={conqueredRegions.includes("reg-4") && conqueredRegions.includes("reg-5") ? "none" : "6,6"} 
                    className="transition-all duration-500"
                    opacity={conqueredRegions.includes("reg-4") && conqueredRegions.includes("reg-5") ? "0.85" : "0.3"}
                    style={conqueredRegions.includes("reg-4") && conqueredRegions.includes("reg-5") ? { filter: "drop-shadow(0 0 6px #06b6d4)" } : {}}
                  />

                  {/* Path 5: reg-5 to reg-3 */}
                  <path 
                    d="M 325 260 Q 452 200 580 120" 
                    fill="none" 
                    stroke={conqueredRegions.includes("reg-5") && conqueredRegions.includes("reg-3") ? "#818cf8" : "#334155"} 
                    strokeWidth={conqueredRegions.includes("reg-5") && conqueredRegions.includes("reg-3") ? "3.5" : "1.5"} 
                    strokeDasharray={conqueredRegions.includes("reg-5") && conqueredRegions.includes("reg-3") ? "none" : "6,6"} 
                    className="transition-all duration-500"
                    opacity={conqueredRegions.includes("reg-5") && conqueredRegions.includes("reg-3") ? "0.85" : "0.3"}
                    style={conqueredRegions.includes("reg-5") && conqueredRegions.includes("reg-3") ? { filter: "drop-shadow(0 0 6px #6366f1)" } : {}}
                  />
                </g>

                {/* Region 1: Altın Vadi (Desert/Plains Relief) */}
                <g>
                  {/* Outer Landmass Layer 1 (Base elevation) */}
                  <path 
                    d="M 50 100 Q 150 50 250 100 L 250 220 Q 150 250 50 220 Z" 
                    onClick={() => handleRegionClick("reg-1", "Altın Vadi")}
                    fill={conqueredRegions.includes("reg-1") ? "url(#vadi-active)" : "url(#vadi-locked)"}
                    className={`transition-all duration-300 stroke-[2.5] cursor-pointer hover:brightness-125 hover:stroke-white ${
                      conqueredRegions.includes("reg-1") ? "stroke-amber-400 [filter:drop-shadow(0_0_10px_rgba(245,158,11,0.6))]" : "stroke-slate-800"
                    }`} 
                  />
                  
                  {/* 3D Terrain Contour Elevation Layer 2 */}
                  <path 
                    d="M 75 115 Q 150 75 225 115 L 225 195 Q 150 220 75 195 Z" 
                    fill="url(#contour-vadi)" 
                    className="pointer-events-none stroke-amber-300/10 stroke-[1]"
                  />

                  {/* 3D Terrain Contour Elevation Layer 3 */}
                  <path 
                    d="M 100 130 Q 150 100 200 130 L 200 170 Q 150 190 100 170 Z" 
                    fill="url(#contour-vadi)" 
                    className="pointer-events-none stroke-amber-300/20 stroke-[1]"
                  />
                  
                  {/* 3D Shadow for gold stacks */}
                  <g opacity="0.3" className="pointer-events-none transform translate-x-[2px] translate-y-[3px]">
                    <circle cx="100" cy="150" r="3" fill="#000" />
                    <circle cx="106" cy="152" r="3" fill="#000" />
                    <circle cx="102" cy="147" r="3.5" fill="#000" />
                    <circle cx="150" cy="160" r="2.5" fill="#000" />
                  </g>
                  {/* Visual assets for Altın Vadi: Tiny gold coins stacks */}
                  <g opacity="0.6" className="pointer-events-none">
                    <circle cx="100" cy="150" r="3" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.5" />
                    <circle cx="106" cy="152" r="3" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.5" />
                    <circle cx="102" cy="147" r="3.5" fill="#fbbf24" stroke="#d97706" strokeWidth="0.5" />
                    <circle cx="150" cy="160" r="2.5" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.5" />
                    <circle cx="154" cy="162" r="2.5" fill="#fbbf24" stroke="#d97706" strokeWidth="0.5" />
                  </g>
                  <text x="140" y="130" className="fill-slate-350 text-[10px] font-black pointer-events-none uppercase tracking-widest font-sans drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">Altın Vadi</text>
                </g>

                {/* Region 2: Alp Dağları (Rugged Mountain Relief) */}
                <g>
                  {/* Outer Landmass Layer 1 */}
                  <path 
                    d="M 250 100 Q 380 70 500 120 L 450 240 Q 350 280 250 220 Z" 
                    onClick={() => handleRegionClick("reg-2", "Alp Dağları")}
                    fill={conqueredRegions.includes("reg-2") ? "url(#dag-active)" : "url(#dag-locked)"}
                    className={`transition-all duration-300 stroke-[2.5] cursor-pointer hover:brightness-125 hover:stroke-white ${
                      conqueredRegions.includes("reg-2") ? "stroke-cyan-400 [filter:drop-shadow(0_0_10px_rgba(34,211,238,0.6))]" : "stroke-slate-800"
                    }`} 
                  />

                  {/* 3D Terrain Contour Elevation Layer 2 */}
                  <path 
                    d="M 275 120 Q 380 95 475 140 L 430 215 Q 350 245 275 215 Z" 
                    fill="url(#contour-dag)" 
                    className="pointer-events-none stroke-slate-300/10 stroke-[1]"
                  />

                  {/* 3D Terrain Contour Elevation Layer 3 */}
                  <path 
                    d="M 300 140 Q 380 120 450 160 L 410 190 Q 350 210 300 190 Z" 
                    fill="url(#contour-dag)" 
                    className="pointer-events-none stroke-slate-300/20 stroke-[1]"
                  />

                  {/* 3D Isometric Shadows for Snowy Mountains */}
                  <g opacity="0.45" className="pointer-events-none transform translate-x-[3px] translate-y-[4px] fill-black">
                    <polygon points="280,180 300,140 320,180" />
                    <polygon points="310,200 335,150 360,200" />
                    <polygon points="350,180 370,145 390,180" />
                  </g>
                  {/* Visual assets for Alp Dağları: Snowy Mountains */}
                  <g opacity="0.55" className="pointer-events-none">
                    <polygon points="280,180 300,140 320,180" fill="#334155" stroke="#475569" strokeWidth="0.75" />
                    <polygon points="295,150 300,140 305,150" fill="#ffffff" />
                    <polygon points="310,200 335,150 360,200" fill="#334155" stroke="#475569" strokeWidth="0.75" />
                    <polygon points="328,164 335,150 342,164" fill="#ffffff" />
                    <polygon points="350,180 370,145 390,180" fill="#334155" stroke="#475569" strokeWidth="0.75" />
                    <polygon points="364,156 370,145 376,156" fill="#ffffff" />
                  </g>
                  <text x="360" y="135" className="fill-slate-300 text-[10px] font-black pointer-events-none uppercase tracking-widest font-sans drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">Alp Dağları</text>
                </g>

                {/* Region 3: Zeka Kalesi (Medieval Highland Relief) */}
                <g>
                  {/* Outer Landmass Layer 1 */}
                  <path 
                    d="M 500 120 Q 620 90 750 150 L 720 280 Q 600 320 450 240 Z" 
                    onClick={() => handleRegionClick("reg-3", "Zeka Kalesi")}
                    fill={conqueredRegions.includes("reg-3") ? "url(#kale-active)" : "url(#kale-locked)"}
                    className={`transition-all duration-300 stroke-[2.5] cursor-pointer hover:brightness-125 hover:stroke-white ${
                      conqueredRegions.includes("reg-3") ? "stroke-pink-400 [filter:drop-shadow(0_0_10px_rgba(236,72,153,0.6))]" : "stroke-slate-800"
                    }`} 
                  />

                  {/* 3D Terrain Contour Elevation Layer 2 */}
                  <path 
                    d="M 525 140 Q 620 115 725 170 L 700 255 Q 600 285 475 225 Z" 
                    fill="url(#contour-kale)" 
                    className="pointer-events-none stroke-pink-300/10 stroke-[1]"
                  />

                  {/* 3D Terrain Contour Elevation Layer 3 */}
                  <path 
                    d="M 550 160 Q 620 140 700 190 L 680 230 Q 600 250 500 210 Z" 
                    fill="url(#contour-kale)" 
                    className="pointer-events-none stroke-pink-300/20 stroke-[1]"
                  />

                  {/* 3D Shadow for Castle Fortress */}
                  <g opacity="0.5" className="pointer-events-none transform translate-x-[4px] translate-y-[5px] fill-black">
                    <rect x="635" y="210" width="30" height="22" rx="1" />
                    <rect x="630" y="195" width="8" height="20" />
                    <rect x="662" y="195" width="8" height="20" />
                  </g>
                  {/* Visual assets for Zeka Kalesi: Castle Fortress */}
                  <g opacity="0.65" className="pointer-events-none">
                    <rect x="635" y="210" width="30" height="22" fill="#701a75" stroke="#f472b6" strokeWidth="1" rx="1" />
                    <rect x="630" y="195" width="8" height="20" fill="#701a75" stroke="#f472b6" strokeWidth="1" />
                    <rect x="662" y="195" width="8" height="20" fill="#701a75" stroke="#f472b6" strokeWidth="1" />
                    <polygon points="634,195 630,195 634,188" fill="#f472b6" />
                    <polygon points="666,195 662,195 666,188" fill="#f472b6" />
                    <rect x="646" y="220" width="8" height="12" fill="#1e1b4b" stroke="#f472b6" rx="1.5" />
                  </g>
                  <text x="590" y="170" className="fill-slate-300 text-[10px] font-black pointer-events-none uppercase tracking-widest font-sans drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">Zeka Kalesi</text>
                </g>

                {/* Region 4: Bilge Ormanı (Valley/Forest Relief) */}
                <g>
                  {/* Outer Landmass Layer 1 */}
                  <path 
                    d="M 50 220 Q 150 250 250 220 L 220 350 Q 120 380 50 350 Z" 
                    onClick={() => handleRegionClick("reg-4", "Bilge Ormanı")}
                    fill={conqueredRegions.includes("reg-4") ? "url(#orman-active)" : "url(#orman-locked)"}
                    className={`transition-all duration-300 stroke-[2.5] cursor-pointer hover:brightness-125 hover:stroke-white ${
                      conqueredRegions.includes("reg-4") ? "stroke-emerald-400 [filter:drop-shadow(0_0_10px_rgba(16,185,129,0.6))]" : "stroke-slate-800"
                    }`} 
                  />

                  {/* 3D Terrain Contour Elevation Layer 2 */}
                  <path 
                    d="M 75 240 Q 150 265 225 240 L 200 325 Q 120 350 75 325 Z" 
                    fill="url(#contour-orman)" 
                    className="pointer-events-none stroke-emerald-300/10 stroke-[1]"
                  />

                  {/* 3D Terrain Contour Elevation Layer 3 */}
                  <path 
                    d="M 100 260 Q 150 280 200 260 L 180 300 Q 120 320 100 300 Z" 
                    fill="url(#contour-orman)" 
                    className="pointer-events-none stroke-emerald-300/20 stroke-[1]"
                  />

                  {/* 3D Shadows for Pine Trees */}
                  <g opacity="0.5" className="pointer-events-none transform translate-x-[2px] translate-y-[3px] fill-black">
                    <polygon points="90,300 85,290 95,290" />
                    <polygon points="90,292 87,282 93,282" />
                    
                    <polygon points="170,310 165,300 175,300" />
                    <polygon points="170,302 167,292 173,292" />

                    <polygon points="200,280 195,270 205,270" />
                    <polygon points="200,272 197,262 203,262" />
                  </g>
                  {/* Visual assets for Bilge Ormanı: Pine Trees */}
                  <g opacity="0.6" className="pointer-events-none">
                    <polygon points="90,300 85,290 95,290" fill="#064e3b" stroke="#34d399" strokeWidth="0.75" />
                    <polygon points="90,292 87,282 93,282" fill="#064e3b" stroke="#34d399" strokeWidth="0.75" />
                    <rect x="89" y="300" width="2" height="4" fill="#78350f" />
                    
                    <polygon points="170,310 165,300 175,300" fill="#064e3b" stroke="#34d399" strokeWidth="0.75" />
                    <polygon points="170,302 167,292 173,292" fill="#064e3b" stroke="#34d399" strokeWidth="0.75" />
                    <rect x="169" y="310" width="2" height="4" fill="#78350f" />

                    <polygon points="200,280 195,270 205,270" fill="#064e3b" stroke="#34d399" strokeWidth="0.75" />
                    <polygon points="200,272 197,262 203,262" fill="#064e3b" stroke="#34d399" strokeWidth="0.75" />
                    <rect x="199" y="280" width="2" height="4" fill="#78350f" />
                  </g>
                  <text x="130" y="260" className="fill-slate-300 text-[10px] font-black pointer-events-none uppercase tracking-widest font-sans drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">Bilge Ormanı</text>
                </g>

                {/* Region 5: Okyanus Geçidi (Aquatic/Coastal Relief) */}
                <g>
                  {/* Outer Landmass Layer 1 */}
                  <path 
                    d="M 250 220 Q 350 280 450 240 L 420 360 Q 320 380 220 350 Z" 
                    onClick={() => handleRegionClick("reg-5", "Okyanus Geçidi")}
                    fill={conqueredRegions.includes("reg-5") ? "url(#okyanus-active)" : "url(#okyanus-locked)"}
                    className={`transition-all duration-300 stroke-[2.5] cursor-pointer hover:brightness-125 hover:stroke-white ${
                      conqueredRegions.includes("reg-5") ? "stroke-indigo-400 [filter:drop-shadow(0_0_10px_rgba(99,102,241,0.6))]" : "stroke-slate-800"
                    }`} 
                  />

                  {/* 3D Terrain Contour Elevation Layer 2 */}
                  <path 
                    d="M 275 240 Q 350 290 425 260 L 400 335 Q 320 350 250 325 Z" 
                    fill="url(#contour-okyanus)" 
                    className="pointer-events-none stroke-cyan-300/10 stroke-[1]"
                  />

                  {/* 3D Terrain Contour Elevation Layer 3 */}
                  <path 
                    d="M 300 260 Q 350 300 400 280 L 380 310 Q 320 320 280 300 Z" 
                    fill="url(#contour-okyanus)" 
                    className="pointer-events-none stroke-cyan-300/20 stroke-[1]"
                  />

                  {/* 3D Shadow for sailing boat */}
                  <g opacity="0.4" className="pointer-events-none transform translate-x-[2px] translate-y-[3px] fill-black">
                    <path d="M 330 305 L 350 305 L 345 312 L 333 312 Z" />
                  </g>
                  {/* Visual assets for Okyanus Geçidi: Sailing boat */}
                  <g opacity="0.65" className="pointer-events-none">
                    <path d="M 330 305 L 350 305 L 345 312 L 333 312 Z" fill="#78350f" stroke="#0891b2" strokeWidth="0.75" />
                    <polygon points="340,305 340,290 348,300" fill="#ffffff" stroke="#0891b2" strokeWidth="0.5" />
                  </g>
                  <text x="310" y="280" className="fill-slate-300 text-[10px] font-black pointer-events-none uppercase tracking-widest font-sans drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">Okyanus Geçidi</text>
                </g>

                {/* Decorative 3D Tactical Compass Rose */}
                <g transform="translate(735, 65)" className="opacity-70 pointer-events-none">
                  <circle cx="0" cy="0" r="30" fill="none" stroke="#22d3ee" strokeWidth="0.75" strokeDasharray="3,3" className="animate-[spin_60s_linear_infinite]" />
                  <circle cx="0" cy="0" r="24" fill="none" stroke="#22d3ee" strokeWidth="0.5" />
                  {/* 3D Shadow drop */}
                  <path d="M 0 -28 L 4 -7 L 21 -7 L 7 4 L 13 20 L 0 9 L -13 20 L -7 4 L -21 -7 L -4 -7 Z" fill="#02040a" stroke="#000" strokeWidth="2" />
                  <path d="M 0 -28 L 4 -7 L 21 -7 L 7 4 L 13 20 L 0 9 L -13 20 L -7 4 L -21 -7 L -4 -7 Z" fill="#1e1b4b" stroke="#22d3ee" strokeWidth="0.75" />
                  <polygon points="0,-28 0,0 4,-7" fill="#22d3ee" />
                  <polygon points="0,28 0,0 -4,7" fill="#22d3ee" />
                  <polygon points="28,0 0,0 7,4" fill="#22d3ee" />
                  <polygon points="-28,0 0,0 -7,-4" fill="#22d3ee" />
                  <text x="-3.5" y="-31" fill="#22d3ee" fontSize="7" fontWeight="black" fontFamily="sans-serif">N</text>
                </g>

                {/* Interactive Region Banners / Flags */}
                {MAP_REGIONS.map((region) => {
                  const isConquered = conqueredRegions.includes(region.id);
                  return (
                    <g key={region.id} className="pointer-events-none">
                      {isConquered ? (
                        // CONQUERED REGION GLORIOUS FLAG
                        <g className="animate-in zoom-in-50 duration-500">
                          {/* 3D Shadow flagpole */}
                          <line x1={region.flagPos.x + 2} y1={region.flagPos.y + 2} x2={region.flagPos.x + 2} y2={region.flagPos.y + 26} stroke="#000000" strokeWidth="2.5" opacity="0.4" />
                          
                          {/* Waving Glowing Vector Flag */}
                          <line x1={region.flagPos.x} y1={region.flagPos.y} x2={region.flagPos.x} y2={region.flagPos.y + 24} stroke="#e2e8f0" strokeWidth="2.5" strokeLinecap="round" />
                          <circle cx={region.flagPos.x} cy={region.flagPos.y} r="3" fill="#fbbf24" />
                          <path 
                            d={`M ${region.flagPos.x} ${region.flagPos.y} 
                               Q ${region.flagPos.x + 12} ${region.flagPos.y - 4} ${region.flagPos.x + 24} ${region.flagPos.y + 2} 
                               Q ${region.flagPos.x + 12} ${region.flagPos.y + 12} ${region.flagPos.x} ${region.flagPos.y + 8} Z`}
                            fill="url(#flag-glow)"
                            stroke="#fbbf24"
                            strokeWidth="1"
                            className="animate-pulse"
                            style={{ filter: "drop-shadow(0 0 5px rgba(244,63,94,0.6))" }}
                          />
                          <text x={region.flagPos.x + 4} y={region.flagPos.y + 7} fill="#ffffff" fontSize="6.5" fontWeight="black" fontFamily="sans-serif">✓</text>
                        </g>
                      ) : (
                        // LOCKED REGION standard placeholder
                        <g className="opacity-40">
                          {/* Locked Flagpole */}
                          <line x1={region.flagPos.x} y1={region.flagPos.y} x2={region.flagPos.x} y2={region.flagPos.y + 24} stroke="#475569" strokeWidth="1.5" strokeDasharray="2,2" />
                          {/* Dark standard locked circle shield indicator */}
                          <circle cx={region.flagPos.x} cy={region.flagPos.y + 5} r="7" fill="#0f172a" stroke="#475569" strokeWidth="1" />
                          <text x={region.flagPos.x - 2.5} y={region.flagPos.y + 7.5} fill="#94a3b8" fontSize="7" fontWeight="bold" fontFamily="sans-serif">?</text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Conquest Status Floating Banner */}
              <div className="absolute bottom-3 left-3 bg-[#0a0f1c]/90 backdrop-blur-md border border-white/10 px-4 py-2.5 rounded-xl shadow-lg z-20">
                <span className="text-[9px] block text-slate-500 font-bold uppercase tracking-wider">Harita Sunucusu</span>
                <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" /> {conqueredRegions.length} / 5 Toplam Bölge Fethedildi.
                </span>
              </div>
            </div>

            <div className="p-4 bg-slate-950/80 border border-slate-850 rounded-2xl mt-4 flex items-center gap-3 text-xs">
              <AlertCircle className="w-5 h-5 text-cyan-400 shrink-0" />
              <p className="text-slate-400 font-semibold">{mapMessage}</p>
            </div>
          </div>

        </div>

        {/* Right Sidebar Columns (Characters, tasks & rewards) */}
        <div className="space-y-8">
          
          {/* Ecdad Kahramanlar & Karakter Gelişimi */}
          <div className="bg-slate-900 border border-slate-800/80 rounded-3xl p-6 shadow-xl relative overflow-hidden">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-black uppercase text-slate-100">Destansı Kahramanlar</h3>
                <p className="text-xs text-slate-400 mt-0.5">Tarihi karakterler ve seviye sistemi.</p>
              </div>
              <Sparkles className="w-5 h-5 text-cyan-400 animate-pulse" />
            </div>

            <div className="space-y-4">
              {characters.map((char, idx) => (
                <div 
                  key={idx} 
                  className={`p-4 rounded-2xl border transition-all relative overflow-hidden ${
                    char.unlocked 
                      ? "bg-slate-950 border-slate-800 hover:border-slate-750" 
                      : "bg-slate-950/50 border-slate-900/60 opacity-60"
                  }`}
                >
                  <div className="flex items-center gap-3.5 relative z-10">
                    <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-2xl shadow-inner relative">
                      {char.name === "Mete Han" ? "⚔️" : char.name === "Sultan Alparslan" ? "🦁" : char.name === "Fatih Sultan Mehmet" ? "🏰" : char.name === "Yavuz Sultan Selim" ? "🏜️" : "👑"}
                      {char.unlocked && (
                        <span className="absolute -bottom-1 -right-1 bg-amber-500 text-slate-950 text-[8px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center shadow-sm">
                          L{char.level}
                        </span>
                      )}
                    </div>

                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between items-start">
                        <h4 className="text-xs font-black text-slate-100 uppercase tracking-wide">{char.name}</h4>
                        {!char.unlocked && (
                          <span className="text-[8px] font-black uppercase bg-slate-900 border border-slate-800/80 px-2 py-0.5 rounded text-rose-400">KİLİTLİ</span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 leading-tight">{char.title}</p>
                      
                      {/* XP Bar or Unlock Conditions */}
                      {char.unlocked ? (
                        <div className="space-y-1 pt-1.5">
                          <div className="flex justify-between text-[8px] font-bold text-slate-500">
                            <span>Gelişim Gücü</span>
                            <span>{char.xp} / {char.maxXP} XP</span>
                          </div>
                          <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-cyan-500 h-full transition-all duration-500" style={{ width: `${(char.xp/char.maxXP)*100}%` }} />
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-1.5 pt-1.5">
                          <div className="flex justify-between text-[8px] font-bold text-slate-500">
                            <span>Görev: {char.condition}</span>
                            <span>{char.progress} / {char.target}</span>
                          </div>
                          <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-rose-500 h-full transition-all duration-500" style={{ width: `${((char.progress ?? 0) / (char.target ?? 1)) * 100}%` }} />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Character Aura stats on hover */}
                  {char.unlocked && (
                    <div className="mt-3 pt-3 border-t border-slate-900 text-[10px] text-slate-400 leading-relaxed font-sans relative z-10 flex flex-col gap-1">
                      <span className="block">🌟 Aura Ekti: <strong className="text-cyan-400">{char.aura}</strong></span>
                      <span className="block">⚡ Bonus Etki: <strong>{char.bonus}</strong></span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Günlük Görevler & Ödüller */}
          <div className="bg-slate-900 border border-slate-800/80 rounded-3xl p-6 shadow-xl relative overflow-hidden">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-black uppercase text-slate-100">Günlük Görev Havuzu</h3>
                <p className="text-xs text-slate-400 mt-0.5">Öğrencilerin günlük motivasyon hedefleri.</p>
              </div>
              <Flame className="w-5 h-5 text-amber-500 animate-pulse" />
            </div>

            <div className="space-y-4">
              {dailyTasks.map((task, idx) => {
                const percent = (task.done / task.target) * 100;
                return (
                  <div key={idx} className="p-4 bg-slate-950/80 border border-slate-850 rounded-2xl flex items-start gap-3">
                    <div className="pt-0.5">
                      <CheckCircle2 className={`w-5 h-5 ${task.done >= task.target ? 'text-emerald-400' : 'text-slate-700'}`} />
                    </div>
                    
                    <div className="flex-1 space-y-1.5">
                      <h4 className={`text-xs font-bold ${task.done >= task.target ? 'text-slate-400 line-through' : 'text-slate-100'}`}>
                        {task.text}
                      </h4>
                      
                      <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-500 ${task.done >= task.target ? 'bg-emerald-400' : 'bg-amber-500'}`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>

                      <div className="flex justify-between items-center text-[9px] text-slate-500 font-bold uppercase">
                        <span>Hedef: {task.done} / {task.target}</span>
                        <span className="text-cyan-400">Hediye: {task.reward}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>
    </main>
  );
}
