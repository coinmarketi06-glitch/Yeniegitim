"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  Map as MapIcon, 
  Trophy, 
  Users, 
  Gamepad2, 
  Swords, 
  Sparkles, 
  Activity, 
  Trophy as TrophyIcon, 
  ShieldAlert, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  Award, 
  Play, 
  Flame, 
  Clock, 
  Star, 
  User, 
  ChevronRight,
  RotateCcw,
  Coins,
  ShieldCheck,
  Zap,
  Info,
  Compass,
  Crown
} from "lucide-react";
import { useProgressionStore, useProgressionData, useSyncProgression } from "@/features/progression";
import { createClient } from "@/utils/supabase/client";

// Types
interface Question {
  id: string;
  text: string;
  options: string[];
  correct: string;
  category: string;
}

// Grade-specific questions to support ALL subscription packages
const GRADE_QUESTIONS: Record<string, Question[]> = {
  "İlkokul 1. Sınıf": [
    { id: "q1", text: "Bir tabakta 5 elma vardı. 2 tanesini yersek tabakta kaç elma kalır?", options: ["2 elma", "3 elma", "4 elma", "5 elma"], correct: "3 elma", category: "Matematik" },
    { id: "q2", text: "Aşağıdakilerden hangisi bir duyu organımız değildir?", options: ["Göz", "Kulak", "Kalp", "Burun"], correct: "Kalp", category: "Hayat Bilgisi" },
    { id: "q3", text: "'Balık' kelimesi kaç heceden oluşur?", options: ["1 hece", "2 hece", "3 hece", "4 hece"], correct: "2 hece", category: "Türkçe" }
  ],
  "İlkokul 2. Sınıf": [
    { id: "q1", text: "Günde 2 defa diş fırçalayan Ela, bir haftada kaç kez diş fırçalar?", options: ["10 kez", "12 kez", "14 kez", "16 kez"], correct: "14 kez", category: "Matematik" },
    { id: "q2", text: "Hangi kelimenin yazımı doğrudur?", options: ["Kıral", "Tren", "Sıpor", "Pırasa"], correct: "Tren", category: "Türkçe" },
    { id: "q3", text: "Aşağıdakilerden hangisi sağlıklı bir kahvaltı yiyeceğidir?", options: ["Cips", "Yumurta", "Çikolata", "Kola"], correct: "Yumurta", category: "Hayat Bilgisi" }
  ],
  "İlkokul 3. Sınıf": [
    { id: "q1", text: "3 basamaklı en küçük sayı hangisidir?", options: ["99", "100", "101", "110"], correct: "100", category: "Matematik" },
    { id: "q2", text: "Hangi kelime zıt anlamlıdır? (Taze - ...)", options: ["Yeni", "Bayat", "Eski", "Güzel"], correct: "Bayat", category: "Türkçe" }
  ],
  "İlkokul 4. Sınıf": [
    { id: "q1", text: "Çevresi 20 cm olan bir karenin bir kenarı kaç cm'dir?", options: ["4 cm", "5 cm", "6 cm", "10 cm"], correct: "5 cm", category: "Matematik" },
    { id: "q2", text: "Cumhuriyet kaç yılında ilan edilmiştir?", options: ["1919", "1920", "1923", "1938"], correct: "1923", category: "Sosyal Bilgiler" }
  ],
  "Ortaokul 5. Sınıf": [
    { id: "q1", text: "Bir bölme işleminde bölen 7 ise kalan en fazla kaç olabilir?", options: ["5", "6", "7", "8"], correct: "6", category: "Matematik" },
    { id: "q2", text: "Hangi seçenekteki kelimede ünlü düşmesi vardır?", options: ["Burun", "Boynu", "Gözlük", "Çiçekler"], correct: "Boynu", category: "Türkçe" }
  ],
  "Ortaokul 6. Sınıf": [
    { id: "q1", text: "Hangi sayı asal sayıdır?", options: ["9", "15", "17", "21"], correct: "17", category: "Matematik" },
    { id: "q2", text: "Güneş sistemindeki en büyük gezegen hangisidir?", options: ["Dünya", "Mars", "Jüpiter", "Satürn"], correct: "Jüpiter", category: "Fen Bilimleri" }
  ],
  "Ortaokul 7. Sınıf": [
    { id: "q1", text: "3x - 5 = 10 ise x kaçtır?", options: ["3", "4", "5", "6"], correct: "5", category: "Matematik" },
    { id: "q2", text: "Aşağıdakilerden hangisi bir karışım değildir?", options: ["Hava", "Tuzlu su", "Saf su", "Salata"], correct: "Saf su", category: "Fen Bilimleri" }
  ],
  "Ortaokul 8. Sınıf": [
    { id: "q1", text: "4x² - 9 cebirsel ifadesinin çarpanlarına ayrılmış şekli hangisidir?", options: ["(2x-3)(2x-3)", "(2x-3)(2x+3)", "(4x-3)(x+3)", "(4x-9)(x+1)"], correct: "(2x-3)(2x+3)", category: "Matematik" },
    { id: "q2", text: "Aşağıdakilerden hangisi kimyasal bir değişimdir?", options: ["Buzun erimesi", "Demirin paslanması", "Kağıdın yırtılması", "Şekerin suda çözünmesi"], correct: "Demirin paslanması", category: "Fen Bilimleri" },
    { id: "q3", text: "Mustafa Kemal Atatürk'ün doğduğu şehir hangisidir?", options: ["Ankara", "İstanbul", "Selanik", "Manastır"], correct: "Selanik", category: "Tarih (LGS)" }
  ],
  "9. Sınıf": [
    { id: "q1", text: "Hücrenin enerji santrali olan organel hangisidir?", options: ["Ribozom", "Lizozom", "Mitokondri", "Kloroplast"], correct: "Mitokondri", category: "Biyoloji" },
    { id: "q2", text: "Hangi elementin sembolü Fe'dir?", options: ["Flor", "Fosfor", "Demir", "Çinko"], correct: "Demir", category: "Kimya" }
  ],
  "10. Sınıf": [
    { id: "q1", text: "Hücre bölünmesinde krossing-over hangi evrede gerçekleşir?", options: ["Profaz I", "Metafaz I", "Anafaz II", "Telofaz I"], correct: "Profaz I", category: "Biyoloji" },
    { id: "q2", text: "Fatih Sultan Mehmet'in fethettiği Trabzon İmparatorluğu'na hangi yıl son verilmiştir?", options: ["1453", "1461", "1473", "1480"], correct: "1461", category: "Tarih" }
  ],
  "11. Sınıf": [
    { id: "q1", text: "Kalbin sol karıncığından çıkan temiz kanı tüm vücuda taşıyan ana damar hangisidir?", options: ["Aort", "Akciğer atardamarı", "Üst ana toplardamar", "Kapı toplardamarı"], correct: "Aort", category: "Biyoloji" },
    { id: "q2", text: "Limit, türev ve integral konularının temelini oluşturan matematik disiplini nedir?", options: ["Cebir", "Kalkülüs", "Geometri", "Trigonometri"], correct: "Kalkülüs", category: "Matematik" }
  ],
  "12. Sınıf": [
    { id: "q1", text: "f(x) = x² - 4x + 5 parabolünün tepe noktasının koordinatları nedir?", options: ["(2, 1)", "(2, 5)", "(4, 5)", "(1, 2)"], correct: "(2, 1)", category: "Matematik" },
    { id: "q2", text: "Osmanlı Devleti'nde ilk altın parayı bastıran padişah hangisidir?", options: ["Orhan Bey", "I. Murat", "Fatih Sultan Mehmet", "Kanuni Sultan Süleyman"], correct: "Fatih Sultan Mehmet", category: "Tarih" },
    { id: "q3", text: "Aşağıdakilerden hangisi bir logaritma özelliğidir?", options: ["log(x.y) = log(x) + log(y)", "log(x+y) = log(x).log(y)", "log(x/y) = log(x)/log(y)", "log(x^y) = x^log(y)"], correct: "log(x.y) = log(x) + log(y)", category: "Matematik (YKS)" }
  ],
  "Mezun": [
    { id: "q1", text: "Türevlenebilir bir fonksiyonun yerel ekstremum noktalarında türevi neye eşittir?", options: ["1", "0", "-1", "Tanımsızdır"], correct: "0", category: "Matematik" },
    { id: "q2", text: "Divan edebiyatında 'Şairler Sultanı' olarak bilinen sanatçı kimdir?", options: ["Fuzuli", "Baki", "Nedim", "Nef'i"], correct: "Baki", category: "Edebiyat" }
  ],
  "default": [
    { id: "qd1", text: "Türkiye'nin başkenti neresidir?", options: ["İstanbul", "Ankara", "İzmir", "Bursa"], correct: "Ankara", category: "Coğrafya" },
    { id: "qd2", text: "KapasiteMax UEP platformu hangi akıllı özelliğe sahiptir?", options: ["Geleneksel ezber", "Yapay zeka antrenörü", "Sadece PDF okuma", "Sıkıcı test kartları"], correct: "Yapay zeka antrenörü", category: "Genel Kültür" }
  ]
};

const MAP_REGIONS = [
  { id: "reg-1", name: "Altın Vadi", desc: "Matematik & Sayısal Arenası", flagPos: { x: 135, y: 80 } },
  { id: "reg-2", name: "Alp Dağları", desc: "Fen & Doğa Bölgesi", flagPos: { x: 370, y: 95 } },
  { id: "reg-3", name: "Zeka Kalesi", desc: "Sözel & Mantık Külliyesi", flagPos: { x: 580, y: 120 } },
  { id: "reg-4", name: "Bilge Ormanı", desc: "Dil & Edebiyat Kanyonu", flagPos: { x: 145, y: 240 } },
  { id: "reg-5", name: "Okyanus Geçidi", desc: "Genel Kültür Takımadaları", flagPos: { x: 325, y: 260 } }
];

export default function BilVeFethetStudentPage() {
  // Pull student progression info from Zustand Store
  useProgressionData();
  const fullName = useProgressionStore((state) => state.fullName) || "Şanlı Kâşif";
  const userGrade = useProgressionStore((state) => state.grade) || "Ortaokul 8. Sınıf";

  // Extract dynamic values and actions from the official store
  const xp = useProgressionStore((state) => state.xp) || 0;
  const leaguePoints = useProgressionStore((state) => state.leaguePoints) || 0;
  const addXP = useProgressionStore((state) => state.addXP);
  const addLeaguePoints = useProgressionStore((state) => state.addLeaguePoints);

  // Initialize Database profile synchronizer mutation
  const syncMutation = useSyncProgression();

  // Helper for dynamic League Rank
  const getLeagueRank = (lp: number) => {
    if (lp < 100) return "Bronz #3";
    if (lp < 200) return "Bronz #2";
    if (lp < 300) return "Bronz #1";
    if (lp < 500) return "Gümüş #3";
    if (lp < 700) return "Gümüş #2";
    if (lp < 1000) return "Gümüş #1";
    if (lp < 1500) return "Altın #3";
    if (lp < 2000) return "Altın #2";
    if (lp < 2500) return "Altın #1";
    return "Elmas #1";
  };

  // Game states (completely isolated from the rest of the platform) loaded safely from localStorage
  const [conquerScore, setConquerScore] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("bv_conquerScore");
      if (saved) return parseInt(saved, 10);
    }
    return 1500;
  });

  const [coins, setCoins] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("bv_coins");
      if (saved) return parseInt(saved, 10);
    }
    return 120;
  });

  const [unlockedLevel, setUnlockedLevel] = useState(1);

  const [matchesPlayed, setMatchesPlayed] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("bv_matchesPlayed");
      if (saved) return parseInt(saved, 10);
    }
    return 0;
  });

  const [conqueredRegions, setConqueredRegions] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("bv_conqueredRegions");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        } catch (e) {}
      }
    }
    return ["reg-1"];
  });

  const [beginnerProtection, setBeginnerProtection] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("bv_beginnerProtection");
      if (saved) return saved === "true";
    }
    return true;
  });

  const [consecutiveDefeats, setConsecutiveDefeats] = useState(0);

  // Save state to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("bv_conquerScore", conquerScore.toString());
    }
  }, [conquerScore]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("bv_coins", coins.toString());
    }
  }, [coins]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("bv_conqueredRegions", JSON.stringify(conqueredRegions));
    }
  }, [conqueredRegions]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("bv_matchesPlayed", matchesPlayed.toString());
    }
  }, [matchesPlayed]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("bv_beginnerProtection", beginnerProtection.toString());
    }
  }, [beginnerProtection]);
  
  const [selectedHero, setSelectedHero] = useState("Mete Han");
  const [gameMessage, setGameMessage] = useState("Düelloya katılmak için savaşa başlama butonuna basın!");
  
  // Simulation states
  const [simState, setSimState] = useState<"idle" | "matchmaking" | "battle" | "finished">("idle");
  const [matchStep, setMatchStep] = useState(0);
  const [simTimer, setSimTimer] = useState(60);
  const [simQuestionIdx, setSimQuestionIdx] = useState(0);
  
  // Battle scores
  const [simScore1, setSimScore1] = useState(0);
  const [simScore2, setSimScore2] = useState(0);
  const score1Ref = useRef(0);
  const score2Ref = useRef(0);
  const [simCombo1, setSimCombo1] = useState(0);
  const [simCombo2, setSimCombo2] = useState(0);
  const [simOpponent, setSimOpponent] = useState({ name: "KaptanBilge", avatar: "🤖", grade: userGrade, isBot: true });
  const [simLog, setSimLog] = useState<string[]>([]);
  const [simQuestions, setSimQuestions] = useState<Question[]>([]);
  const [simCurrentQuestion, setSimCurrentQuestion] = useState<Question | null>(null);

  // Load questions based on Student's actual Grade level
  useEffect(() => {
    const questionsList = GRADE_QUESTIONS[userGrade] || GRADE_QUESTIONS["default"];
    setSimQuestions(questionsList);
  }, [userGrade]);

  // Matchmaking Cycle Loop
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (simState === "matchmaking") {
      if (matchStep < 4) {
        timer = setTimeout(() => {
          setMatchStep(prev => prev + 1);
        }, 1200);
      } else {
        // Battle matched! Starts Battle
        setSimState("battle");
        setSimTimer(60);
        setSimQuestionIdx(0);
        setSimScore1(0);
        setSimScore2(0);
        score1Ref.current = 0;
        score2Ref.current = 0;
        setSimCombo1(0);
        setSimCombo2(0);
        
        const qList = GRADE_QUESTIONS[userGrade] || GRADE_QUESTIONS["default"];
        setSimCurrentQuestion(qList[0]);
        setSimLog(["Savaş başladı! Rakipler eşleşti.", `${simOpponent.name} seninle aynı sınıfta (${userGrade})!`]);
      }
    }
    return () => clearTimeout(timer);
  }, [simState, matchStep]);

  const finishBattle = (finalScore1: number, finalScore2: number) => {
    setSimState("finished");
    setMatchesPlayed(prev => {
      const nextMatches = prev + 1;
      if (nextMatches >= 3) {
        setBeginnerProtection(false);
      }
      return nextMatches;
    });

    const activeXP = useProgressionStore.getState().xp;
    const activeLP = useProgressionStore.getState().leaguePoints;

    if (finalScore1 > finalScore2) {
      // Win rewards: 200 XP (Gelişim Gücü) + 30 LP (Lig Derecesi) + 120 GP + 50 Altın
      const gainedXP = 200;
      const gainedLP = 30;

      setConquerScore(prev => prev + 120);
      setCoins(prev => prev + 50);
      setConsecutiveDefeats(0);

      addXP(gainedXP);
      addLeaguePoints(gainedLP);

      // Save database profiles values
      syncMutation.mutate({
        xp: activeXP + gainedXP,
        league_points: activeLP + gainedLP
      });

      // Conquer region
      setConqueredRegions(prev => {
        const unConquered = MAP_REGIONS.filter(r => !prev.includes(r.id));
        if (unConquered.length > 0) {
          const newReg = unConquered[0].id;
          setGameMessage(`Zafer kazandın! Yeni bölge ${unConquered[0].name} fetholundu!`);
          return [...prev, newReg];
        }
        setGameMessage("Zafer kazandın! Tüm haritayı fethettin şanlı komutan!");
        return prev;
      });
    } else {
      // Loss rewards/penalties: 50 XP (Gelişim Gücü) and -10 LP (if not beginner protection)
      const gainedXP = 50;
      const isProtected = beginnerProtection || (matchesPlayed < 3);
      const gainedLP = isProtected ? 0 : -10;

      setConquerScore(prev => Math.max(1000, prev - 80));

      addXP(gainedXP);
      addLeaguePoints(gainedLP);

      // Save database profiles values
      syncMutation.mutate({
        xp: activeXP + gainedXP,
        league_points: Math.max(0, activeLP + gainedLP)
      });

      if (!isProtected) {
        setConsecutiveDefeats(prev => {
          const nextVal = prev + 1;
          if (nextVal >= 3) {
            // Lose a region on 3 consecutive defeats
            setConqueredRegions(prevReg => {
              if (prevReg.length > 1) {
                const updated = [...prevReg];
                const removed = updated.pop();
                setGameMessage("3 kez üst üste mağlup oldun ve bir bölgene sancak düştü!");
                return updated;
              }
              return prevReg;
            });
            return 0; // reset defeats
          }
          return nextVal;
        });
      } else {
        setGameMessage("Mağlup oldun, fakat başlangıç koruma kalkanın aktif olduğundan bölge kaybın yok!");
      }
    }
  };

  // Battle loop count
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (simState === "battle") {
      if (simTimer > 0) {
        timer = setTimeout(() => {
          setSimTimer(prev => prev - 1);
          
          // Bot answer probability
          if (simTimer % 7 === 0) {
            const isCorrect = Math.random() > 0.35;
            if (isCorrect) {
              const speed = Math.floor(Math.random() * 30);
              const pts = 100 + speed;
              setSimScore2(prev => {
                const next = prev + pts;
                score2Ref.current = next;
                return next;
              });
              setSimCombo2(prev => prev + 1);
              setSimLog(prev => [`${simOpponent.name} doğru cevap verdi! (+${pts} Puan, Combo x${simCombo2 + 1})`, ...prev]);
            } else {
              setSimCombo2(0);
              setSimLog(prev => [`${simOpponent.name} hata yaptı! (Combo sıfırlandı)`, ...prev]);
            }
          }
        }, 1000);
      } else {
        // Finished via timeout
        finishBattle(score1Ref.current, score2Ref.current);
      }
    }
    return () => clearTimeout(timer);
  }, [simState, simTimer]);

  // Characters List
  const [characters, setCharacters] = useState([
    { name: "Mete Han", title: "Büyük Hun İmparatoru", level: 1, xp: 60, maxXP: 100, unlocked: true, bonus: "Savunma anında yanlış cevapta combo korur." },
    { name: "Sultan Alparslan", title: "Selçuklu Aslanı", level: 1, xp: 0, maxXP: 100, unlocked: false, condition: "10 Galibiyet al", progress: 6, target: 10, bonus: "+15 Hız cevap bonusu ekler." },
    { name: "Fatih Sultan Mehmet", title: "İstanbul'un Fatihi", level: 1, xp: 0, maxXP: 100, unlocked: false, condition: "5 Bölge fethet", progress: 1, target: 5, bonus: "Kazanılan düello puanını %15 artırır." },
    { name: "Yavuz Sultan Selim", title: "Çöl Aslanı", level: 1, xp: 0, maxXP: 100, unlocked: false, condition: "15 Hızlı cevap yap", progress: 4, target: 15, bonus: "Rakiplerin doğru yapma oranını düşürür." },
    { name: "Kanuni Sultan Süleyman", title: "Muhteşem Süleyman", level: 1, xp: 0, maxXP: 100, unlocked: false, condition: "Elmas Ligine Yüksel", progress: 0, target: 1, bonus: "Combo puanlarını 2 katına çıkarır." }
  ]);

  // Tasks List
  const [tasks, setTasks] = useState([
    { text: "Seviyene Göre 3 Düello Kazan", done: 1, target: 3, reward: "50 Coin + 20 XP" },
    { text: "10 Soru Doğru Çöz", done: 7, target: 10, reward: "30 Coin" },
    { text: "1 Bölge Fethet", done: 0, target: 1, reward: "Özel Profil Çerçevesi" }
  ]);

  const startMatchmaking = () => {
    setSimState("matchmaking");
    setMatchStep(0);
    const botNames = ["MiniKaşif", "KaptanBilge", "GökSavaşçı", "BilgeÇocuk"];
    const chosenBot = botNames[Math.floor(Math.random() * botNames.length)];
    setSimOpponent({ name: chosenBot, avatar: "🤖", grade: userGrade, isBot: true });
    setSimLog(["Eşleşme kuyruğuna girildi...", `Sınıf seviyen olan ${userGrade} rakipleri aranıyor...`]);
  };

  const handleStudentAnswer = (isCorrect: boolean) => {
    if (simState !== "battle" || !simCurrentQuestion) return;

    let points = 0;
    if (isCorrect) {
      const speed = Math.floor(Math.random() * 30);
      const base = 100;
      const heroGlow = selectedHero === "Sultan Alparslan" ? 15 : 0;
      const comboMult = simCombo1 >= 3 ? 1.5 : 1;
      points = Math.floor((base + speed + heroGlow) * comboMult);

      setSimScore1(prev => {
        const next = prev + points;
        score1Ref.current = next;
        return next;
      });
      setSimCombo1(prev => prev + 1);
      setSimLog(prev => [`Doğru cevap verdin! (+${points} Puan, Combo x${simCombo1 + 1})`, ...prev]);
    } else {
      setSimCombo1(0);
      setSimLog(prev => [`Yanlış cevap verdin! (Combo sıfırlandı)`, ...prev]);
    }

    // Check if this was the last question (10th question is index 9)
    if (simQuestionIdx >= 9) {
      // End the battle immediately!
      finishBattle(score1Ref.current, score2Ref.current);
    } else {
      // Load next question
      setSimQuestionIdx(prev => prev + 1);
      const questionsList = GRADE_QUESTIONS[userGrade] || GRADE_QUESTIONS["default"];
      setSimCurrentQuestion(questionsList[Math.floor(Math.random() * questionsList.length)]);
    }
  };

  const handleRegionMapClick = (regId: string, regName: string) => {
    if (conqueredRegions.includes(regId)) {
      setGameMessage(`${regName} bölgesi senin şanlı sancağınla korunuyor!`);
    } else {
      setGameMessage(`${regName} bölgesine sefer ilan etmek için düello başlatıp kazanmalısın!`);
    }
  };

  return (
    // Fixed: Changed top div container to match general student page layout and resolved double scrollbar
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth bg-[#040713] text-slate-100 font-sans pb-32">
      
      {/* Dynamic Radial Auras */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-500/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-500/10 blur-[130px] rounded-full pointer-events-none" />

      {/* Main Inner Wrapper */}
      <div className="px-4 md:px-8 py-8 md:py-10 max-w-[1550px] mx-auto w-full relative z-10 space-y-8">
        
        {/* Isolated Game Dashboard Header */}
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
                Kendi Sınıf Seviyen ({userGrade}) İle Rakiplerini Alt Et, Dünyayı Fethet!
              </p>
            </div>
          </div>

          {/* Metrics displaying Isolated game values */}
          <div className="flex flex-wrap gap-4 font-mono">
            <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-3 text-center min-w-[100px]">
              <TrophyIcon className="w-5 h-5 text-amber-400 mx-auto mb-1" />
              <span className="text-[9px] block text-slate-500 uppercase font-sans font-black">Fetih Gücü</span>
              <strong className="text-sm text-cyan-400 font-black">{conquerScore} GP</strong>
            </div>

            <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-3 text-center min-w-[100px]">
              <Coins className="w-5 h-5 text-amber-500 mx-auto mb-1" />
              <span className="text-[9px] block text-slate-500 uppercase font-sans font-black">Fetih Altını</span>
              <strong className="text-sm text-amber-400 font-black">{coins} Altın</strong>
            </div>

            <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-3 text-center min-w-[100px]">
              <ShieldCheck className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
              <span className="text-[9px] block text-slate-500 uppercase font-sans font-black">Lig Derecesi</span>
              <strong className="text-sm text-emerald-400 font-black">{getLeagueRank(leaguePoints)}</strong>
            </div>

            <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-3 text-center min-w-[100px]">
              <Sparkles className="w-5 h-5 text-indigo-400 mx-auto mb-1 animate-pulse" />
              <span className="text-[9px] block text-slate-500 uppercase font-sans font-black">Gelişim Gücü</span>
              <strong className="text-sm text-indigo-300 font-black">{xp} XP</strong>
            </div>
          </div>
        </div>

        {/* Info pill description of Level based Matchmaking */}
        <div className="bg-cyan-950/20 border border-cyan-850 p-4 rounded-2xl flex items-start gap-3">
          <Info className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-200">Seviyelere Göre Adil Eşleşme Sistemi</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Bu oyundaki tüm düellolar ve soru havuzu **{userGrade}** düzeyinize göre otomatik filtrelenir. Eşleşme sistemi yalnızca sizinle aynı sınıf düzeyindeki gerçek rakipleri veya botları arar, adil ve eğitici bir kapışma sunar!
            </p>
          </div>
        </div>

        {/* Dual Layout grids */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main game board / Maps (Span 2) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Simulation Battle Panel - Enlarged Savaş Ekranı */}
            <div className="bg-[#0a0f1c]/90 border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden backdrop-blur-xl">
              
              <div className="flex justify-between items-center mb-6 border-b border-white/5 pb-4">
                <div>
                  <h3 className="text-xl font-black uppercase text-slate-100 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-amber-400 animate-pulse" /> CANLI SAVAŞ ARENASI
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Simüle edilmiş düelloya katılarak haritayı fethedecek puanları kazanın.</p>
                </div>

                {simState === "idle" && (
                  <button 
                    onClick={startMatchmaking}
                    className="px-6 py-3.5 bg-gradient-to-r from-cyan-600 via-indigo-650 to-amber-500 hover:brightness-110 text-white rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-xl shadow-cyan-500/20 cursor-pointer flex items-center gap-2"
                  >
                    <Play className="w-4 h-4 fill-white" /> Düelloya Katıl
                  </button>
                )}

                {simState !== "idle" && (
                  <button 
                    onClick={() => setSimState("idle")}
                    className="px-4 py-2 bg-slate-950 border border-white/5 text-slate-400 hover:text-white rounded-xl text-xs font-bold uppercase cursor-pointer flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Sıfırla
                  </button>
                )}
              </div>

              {/* IDLE */}
              {simState === "idle" && (
                <div className="py-16 border-2 border-dashed border-white/10 rounded-3xl text-center space-y-4 bg-slate-950/20">
                  <div className="w-20 h-20 rounded-full bg-slate-950 border border-white/5 flex items-center justify-center text-5xl mx-auto shadow-inner animate-pulse">
                    ⚔️
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-lg font-black text-slate-200 uppercase">Savaşa Hazır mısın Şanlı Kahraman?</h4>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                      Düello butonuna tıklayarak kendi sınıf seviyendeki rakiplerinle karşılaş. 10 yeni nesil soruyu en hızlı sen çöz, bölgeleri feth et!
                    </p>
                  </div>
                </div>
              )}

              {/* MATCHMAKING */}
              {simState === "matchmaking" && (
                <div className="py-16 border border-white/5 rounded-3xl text-center space-y-6 bg-slate-950/40">
                  <div className="relative w-24 h-24 mx-auto">
                    <div className="absolute inset-0 rounded-full border-4 border-cyan-500/20 animate-ping" />
                    <div className="absolute inset-0 rounded-full border-t-4 border-cyan-500 animate-spin" />
                    <div className="absolute inset-2 rounded-full bg-slate-950 border border-white/5 flex items-center justify-center text-3xl font-black">
                      🔍
                    </div>
                  </div>

                  <div className="space-y-3 max-w-md mx-auto">
                    <h4 className="font-black text-slate-200 uppercase tracking-widest text-xs">Seviyene Uygun Eşleşme Sürdürülüyor</h4>
                    
                    {/* Console progress logs */}
                    <div className="space-y-2.5 text-xs text-left bg-slate-950 border border-white/5 p-5 rounded-2xl font-mono text-slate-400">
                      <div className="flex items-center gap-2">
                        <span className={matchStep >= 1 ? "text-emerald-400" : "text-slate-600 animate-pulse"}>{matchStep >= 1 ? "✓" : "⚡"}</span>
                        <span className={matchStep >= 1 ? "text-slate-200 animate-fade-in" : ""}>Sınıf Kontrolü: <strong>{userGrade}</strong></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={matchStep >= 2 ? "text-emerald-400" : "text-slate-600"}>{matchStep >= 2 ? "✓" : matchStep === 1 ? "⚡ animate-pulse" : "○"}</span>
                        <span className={matchStep >= 2 ? "text-slate-200" : ""}>GP Kontrolü: <strong>{conquerScore} Güç Puanı</strong></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={matchStep >= 3 ? "text-emerald-400" : "text-slate-600"}>{matchStep >= 3 ? "✓" : matchStep === 2 ? "⚡ animate-pulse" : "○"}</span>
                        <span className={matchStep >= 3 ? "text-slate-200" : ""}>Cevap Hızı Dengelemesi</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={matchStep >= 4 ? "text-emerald-400" : "text-slate-600"}>{matchStep >= 4 ? "✓" : matchStep === 3 ? "⚡ animate-pulse" : "○"}</span>
                        <span className={matchStep >= 4 ? "text-slate-200" : ""}>Eşleşme Kuruldu, Bot Bağlantısı Aktif: <strong>{simOpponent.name}</strong></span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* BATTLE - Enlarged Board */}
              {simState === "battle" && simCurrentQuestion && (
                <div className="space-y-8 animate-in fade-in duration-300">
                  
                  {/* Duel stats header */}
                  <div className="flex justify-between items-center bg-slate-950 border border-white/5 p-5 rounded-2xl">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-cyan-600/20 border border-cyan-500/30 flex items-center justify-center text-2xl shadow-lg shadow-cyan-500/10">
                        ⚔️
                      </div>
                      <div>
                        <h4 className="font-black text-slate-300 text-xs">Sen ({selectedHero})</h4>
                        <strong className="text-base font-black text-cyan-400">{simScore1} Puan</strong>
                        <span className="text-[10px] block text-slate-500 font-mono mt-0.5">Combo: x{simCombo1}</span>
                      </div>
                    </div>

                    <div className="text-center bg-slate-900/80 border border-white/10 px-5 py-2.5 rounded-2xl min-w-[120px]">
                      <span className="text-[9px] block text-slate-500 font-bold uppercase tracking-widest mb-1">Kalan Süre</span>
                      <strong className="text-2xl font-black font-mono text-rose-500 flex items-center gap-2 justify-center">
                        <Clock className="w-5 h-5 shrink-0 animate-pulse" /> {simTimer}s
                      </strong>
                    </div>

                    <div className="flex items-center gap-4 text-right">
                      <div>
                        <h4 className="font-black text-slate-300 text-xs">{simOpponent.name}</h4>
                        <strong className="text-base font-black text-amber-500">{simScore2} Puan</strong>
                        <span className="text-[10px] block text-slate-500 font-mono mt-0.5">Combo: x{simCombo2}</span>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-rose-600/20 border border-rose-500/30 flex items-center justify-center text-2xl shadow-lg shadow-rose-500/10">
                        {simOpponent.avatar}
                      </div>
                    </div>
                  </div>

                  {/* Soru Sorma Ekranı - Enlarged Question Box */}
                  <div className="p-8 md:p-10 bg-gradient-to-b from-slate-950 to-slate-900 border-2 border-cyan-500/30 rounded-[32px] text-center space-y-8 relative overflow-hidden shadow-[0_0_50px_rgba(6,182,212,0.05)]">
                    
                    {/* Visual dynamic question progress bar */}
                    <div className="absolute top-0 left-0 right-0 h-1 bg-slate-900">
                      <div className="bg-cyan-500 h-full transition-all duration-300" style={{ width: `${((simQuestionIdx)/10)*100}%` }} />
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black bg-cyan-950/60 border border-cyan-800/40 text-cyan-400 px-3.5 py-1.5 rounded-lg uppercase tracking-wider">
                        SORU #{simQuestionIdx + 1}
                      </span>
                      <span className="text-[10px] font-black bg-slate-900 border border-white/5 text-slate-400 px-3 py-1 rounded-md uppercase tracking-wider font-mono">
                        {simCurrentQuestion.category}
                      </span>
                    </div>

                    <h4 className="text-xl md:text-2xl font-black text-white leading-snug tracking-tight max-w-2xl mx-auto py-4">
                      {simCurrentQuestion.text}
                    </h4>

                    {/* Options list - Enlarged & High Contrast */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto pt-4">
                      {simCurrentQuestion.options.map((opt, i) => {
                        const isCorrect = opt === simCurrentQuestion.correct;
                        return (
                          <button
                            key={i}
                            onClick={() => handleStudentAnswer(isCorrect)}
                            className="p-5 bg-slate-950 border border-white/5 hover:border-cyan-500/80 rounded-2xl text-xs md:text-sm font-extrabold text-slate-300 hover:text-white text-left transition-all active:scale-[0.98] cursor-pointer flex items-center gap-3 group/opt hover:bg-cyan-950/10"
                          >
                            <span className="w-7 h-7 rounded-lg bg-slate-900 border border-white/10 flex items-center justify-center text-cyan-400 font-mono font-black uppercase text-xs shrink-0 group-hover/opt:bg-cyan-500 group-hover/opt:text-slate-950 transition-colors">
                              {["a", "b", "c", "d"][i]}
                            </span> 
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Battle Logs */}
                  <div className="p-4 bg-slate-950/80 border border-white/5 rounded-2xl max-h-32 overflow-y-auto text-xs font-mono text-slate-400 space-y-1.5 custom-scrollbar">
                    {simLog.map((log, index) => (
                      <div key={index} className="flex gap-2">
                        <span className="text-slate-600">[{simTimer}s]</span>
                        <span>{log}</span>
                      </div>
                    ))}
                  </div>

                </div>
              )}

              {/* FINISHED */}
              {simState === "finished" && (
                <div className="py-8 text-center space-y-6 animate-in zoom-in-95 duration-300">
                  <div className="w-24 h-24 rounded-full bg-slate-950 border-2 border-white/5 flex items-center justify-center text-6xl mx-auto shadow-2xl animate-bounce">
                    {simScore1 > simScore2 ? "🏆" : "💀"}
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-2xl font-black uppercase tracking-wider text-slate-50">
                      {simScore1 > simScore2 ? "ZAFER! SEFER BAŞARIYLA TAMAMLANDI" : "MAĞLUBİYET! SAVAŞ KAYBEDİLDİ"}
                    </h4>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto">
                      {simScore1 > simScore2 
                        ? `Mükemmel bir düelloydu! Kazandığın fetih puanları sayesinde haritada yeni bir sancak açtın.` 
                        : `Opponent ${simOpponent.name} daha hızlı cevaplarla galip geldi. Pes etme, ecdadın mirasını yeniden ayağa kaldır!`
                      }
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto text-xs font-mono bg-slate-950 border border-white/5 p-4 rounded-2xl">
                    <div className="text-left border-r border-white/5 pr-2">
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
                      className="px-5 py-3 bg-slate-900 border border-white/5 text-slate-300 rounded-xl text-xs font-bold uppercase hover:bg-slate-850 transition-all cursor-pointer"
                    >
                      Ana Ekran
                    </button>
                    <button 
                      onClick={startMatchmaking}
                      className="px-5 py-3 bg-cyan-600 hover:brightness-110 text-white rounded-xl text-xs font-black uppercase transition-all shadow-md shadow-cyan-600/20 cursor-pointer"
                    >
                      Yeniden Düello
                    </button>
                  </div>
                </div>
              )}

            </div>

            {/* SVG İnteraktif Dünya Fetih Haritası - Styled to feel highly Professional & Tactical */}
            <div className="bg-[#0a0f1c]/90 border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden backdrop-blur-xl">
              
              {/* Background topological grid visual element */}
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-10 pointer-events-none" />

              <div className="flex justify-between items-center mb-6 border-b border-white/5 pb-4 relative z-10">
                <div>
                  <h3 className="text-lg font-black uppercase text-slate-100 flex items-center gap-2">
                    <Compass className="w-5 h-5 text-cyan-400" /> Taktik Fetih Haritası
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Soru çözüp düellolar kazandıkça kendi sancaklarını dik.</p>
                </div>
                
                {/* Safety Shield Indicator */}
                <div className="flex items-center gap-2 bg-emerald-950/50 border border-emerald-900/30 text-emerald-400 px-3.5 py-2 rounded-xl">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span className="text-[10px] font-black uppercase tracking-wider">
                    {beginnerProtection ? "Başlangıç Kalkanı Aktif" : "Bölge Kaybı Aktif"}
                  </span>
                </div>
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
                      onClick={() => handleRegionMapClick("reg-1", "Altın Vadi")}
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
                      onClick={() => handleRegionMapClick("reg-2", "Alp Dağları")}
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
                      onClick={() => handleRegionMapClick("reg-3", "Zeka Kalesi")}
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
                      onClick={() => handleRegionMapClick("reg-4", "Bilge Ormanı")}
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
                      onClick={() => handleRegionMapClick("reg-5", "Okyanus Geçidi")}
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

                {/* Conquest details overlay */}
                <div className="absolute bottom-3 left-3 bg-[#0a0f1c]/90 backdrop-blur-md border border-white/10 px-4 py-2.5 rounded-xl shadow-lg z-20">
                  <span className="text-[9px] block text-slate-500 font-bold uppercase tracking-wider">Fethedilen Toprak</span>
                  <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" /> {conqueredRegions.length} / 5 Toplam Bölge Sancağında!
                  </span>
                </div>
              </div>

              <div className="p-4 bg-slate-950 border border-white/5 rounded-2xl mt-4 flex items-center gap-3 text-xs relative z-10">
                <AlertCircle className="w-5 h-5 text-cyan-400 shrink-0" />
                <p className="text-slate-400 font-semibold">{gameMessage}</p>
              </div>
            </div>

          </div>

          {/* Sidebar grids (Span 1) */}
          <div className="space-y-8">
            
            {/* Ecdad Kahramanlar Selection list */}
            <div className="bg-[#0a0f1c]/80 border border-white/5 rounded-3xl p-6 shadow-xl backdrop-blur-xl relative overflow-hidden">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-black uppercase text-slate-100">Destansı Kahramanlar</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Seferlerinde sana eşlik edecek ecdad.</p>
                </div>
                <Sparkles className="w-5 h-5 text-cyan-400 animate-pulse" />
              </div>

              <div className="space-y-4">
                {characters.map((char, idx) => (
                  <div 
                    key={idx} 
                    onClick={() => {
                      if (char.unlocked) {
                        setSelectedHero(char.name);
                        setGameMessage(`Aktif komutan ${char.name} olarak seçildi! Savaş yeteneği aktif: ${char.bonus}`);
                      } else {
                        setGameMessage(`Karakter kilitli! Kilidi açmak için görevi tamamla: ${char.condition}`);
                      }
                    }}
                    className={`p-4 rounded-2xl border transition-all relative overflow-hidden cursor-pointer ${
                      selectedHero === char.name
                        ? "bg-slate-950 border-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.15)]"
                        : char.unlocked
                        ? "bg-slate-950/60 border-white/5 hover:border-white/10"
                        : "bg-slate-950/30 border-white/5 opacity-50 cursor-not-allowed"
                    }`}
                  >
                    <div className="flex items-center gap-3 relative z-10">
                      <div className="w-12 h-12 rounded-xl bg-slate-900 border border-white/5 flex items-center justify-center text-2xl shadow-inner relative">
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
                            <span className="text-[8px] font-black uppercase bg-slate-900 border border-white/5 px-2 py-0.5 rounded text-rose-450">KİLİTLİ</span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-500 leading-tight">{char.title}</p>
                        
                        {char.unlocked ? (
                          <div className="space-y-1 pt-1">
                            <div className="flex justify-between text-[8px] font-bold text-slate-500">
                              <span>Gelişim Gücü</span>
                              <span>{char.xp} / {char.maxXP} XP</span>
                            </div>
                            <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-cyan-500 h-full transition-all" style={{ width: `${(char.xp/char.maxXP)*100}%` }} />
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-1 pt-1">
                            <div className="flex justify-between text-[8px] font-bold text-slate-500">
                              <span>Görev: {char.condition}</span>
                              <span>{char.progress} / {char.target}</span>
                            </div>
                            <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-rose-500 h-full transition-all" style={{ width: `${((char.progress ?? 0) / (char.target ?? 1)) * 100}%` }} />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {char.unlocked && selectedHero === char.name && (
                      <div className="mt-3 pt-3 border-t border-slate-900 text-[10px] text-slate-400 leading-relaxed font-sans relative z-10 flex flex-col gap-0.5">
                        <span className="block text-cyan-400 font-bold">✨ Karakter Yeteneği Aktif:</span>
                        <span className="block">{char.bonus}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Daily Tasks panel */}
            <div className="bg-[#0a0f1c]/80 border border-white/5 rounded-3xl p-6 shadow-xl backdrop-blur-xl">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-black uppercase text-slate-100">Günlük Sefer Görevleri</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Her gün yenilenen ekstra hedefler.</p>
                </div>
                <Flame className="w-5 h-5 text-amber-500 animate-pulse" />
              </div>

              <div className="space-y-4">
                {tasks.map((task, idx) => {
                  const percent = (task.done / task.target) * 100;
                  return (
                    <div key={idx} className="p-4 bg-slate-950/80 border border-white/5 rounded-2xl flex items-start gap-3">
                      <div className="pt-0.5">
                        <CheckCircle2 className={`w-5 h-5 ${task.done >= task.target ? 'text-emerald-400' : 'text-slate-700'}`} />
                      </div>
                      
                      <div className="flex-1 space-y-1.5">
                        <h4 className={`text-xs font-bold ${task.done >= task.target ? 'text-slate-400 line-through' : 'text-slate-100'}`}>
                          {task.text}
                        </h4>
                        
                        <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all ${task.done >= task.target ? 'bg-emerald-400' : 'bg-amber-500'}`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>

                        <div className="flex justify-between items-center text-[9px] text-slate-500 font-bold uppercase font-mono">
                          <span>Hedef: {task.done} / {task.target}</span>
                          <span className="text-cyan-400">{task.reward}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

        </div>

      </div>
    </main>
  );
}
