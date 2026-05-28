"use client";

import { useState, useEffect, useRef } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  CalendarDays, 
  Clock, 
  Video, 
  User, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  Star, 
  Zap, 
  Send, 
  Loader2, 
  MessageSquare, 
  BrainCircuit, 
  GraduationCap 
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { createClient } from "@/utils/supabase/client";
import { AccessGate } from "@/components/subscription/AccessGate";


const mentors = [
  {
    id: 1,
    name: "Mustafa K.",
    subject: "Tarih & Rehberlik",
    rating: 4.9,
    avatar: "MK",
    availableSlots: ["Yarın, 15:00", "Yarın, 16:30", "Cuma, 14:00"],
    tags: ["Sınav Stresi", "Program Yapma", "Motivasyon"]
  },
  {
    id: 2,
    name: "Ayşe Y.",
    subject: "Matematik",
    rating: 4.8,
    avatar: "AY",
    availableSlots: ["Bugün, 19:00", "Perşembe, 18:00"],
    tags: ["Soru Çözümü", "Konu Eksiği Kapatma"]
  },
  {
    id: 3,
    name: "Dr. Selim T.",
    subject: "Fizik & Fen",
    rating: 5.0,
    avatar: "ST",
    availableSlots: ["Cumartesi, 10:00", "Cumartesi, 11:00"],
    tags: ["Deney Analizi", "Tyt-Ayt Hazırlık"]
  }
];

const BASELINE_SUBJECTS = [
  { name: "Tarih", score: 85, color: "bg-emerald-500", icon: "📜", id: "tarih" },
  { name: "Coğrafya", score: 72, color: "bg-cyan-500", icon: "🌍", id: "cografya" },
  { name: "Matematik", score: 45, color: "bg-orange-500", icon: "📐", id: "matematik" },
  { name: "Edebiyat", score: 90, color: "bg-indigo-500", icon: "📚", id: "edebiyat" },
  { name: "Fizik", score: 30, color: "bg-red-500", icon: "⚡", id: "fizik" },
];

function getSubjectMeta(catName: string) {
  const nameLower = catName.toLowerCase();
  if (nameLower.includes("tarih")) {
    return { color: "bg-emerald-500", icon: "📜", defaultScore: 85 };
  } else if (nameLower.includes("coğrafya") || nameLower.includes("cografya")) {
    return { color: "bg-cyan-500", icon: "🌍", defaultScore: 72 };
  } else if (nameLower.includes("matematik")) {
    return { color: "bg-orange-500", icon: "📐", defaultScore: 45 };
  } else if (nameLower.includes("edebiyat")) {
    return { color: "bg-indigo-500", icon: "📚", defaultScore: 90 };
  } else if (nameLower.includes("fizik")) {
    return { color: "bg-red-500", icon: "⚡", defaultScore: 30 };
  }
  return { color: "bg-slate-500", icon: "🧠", defaultScore: 50 };
}

// Slot time parser helper
function parseSlotToDate(slot: string): Date {
  const now = new Date();
  const slotLower = slot.toLowerCase();
  
  if (slotLower.includes("bugün") || slotLower.includes("bugun")) {
    const timePart = slot.split(",")[1]?.trim() || "19:00";
    const [hours, minutes] = timePart.split(":").map(Number);
    now.setHours(hours, minutes, 0, 0);
    return now;
  }
  
  if (slotLower.includes("yarın") || slotLower.includes("yarin")) {
    const tomorrow = new Date();
    tomorrow.setDate(now.getDate() + 1);
    const timePart = slot.split(",")[1]?.trim() || "12:00";
    const [hours, minutes] = timePart.split(":").map(Number);
    tomorrow.setHours(hours, minutes, 0, 0);
    return tomorrow;
  }
  
  let daysToAdd = 1;
  if (slotLower.includes("pazartesi")) daysToAdd = (1 + 7 - now.getDay()) % 7;
  else if (slotLower.includes("salı") || slotLower.includes("sali")) daysToAdd = (2 + 7 - now.getDay()) % 7;
  else if (slotLower.includes("çarşamba") || slotLower.includes("carsamba")) daysToAdd = (3 + 7 - now.getDay()) % 7;
  else if (slotLower.includes("perşembe") || slotLower.includes("persembe")) daysToAdd = (4 + 7 - now.getDay()) % 7;
  else if (slotLower.includes("cuma")) daysToAdd = (5 + 7 - now.getDay()) % 7;
  else if (slotLower.includes("cumartesi")) daysToAdd = (6 + 7 - now.getDay()) % 7;
  else if (slotLower.includes("pazar")) daysToAdd = (7 + 7 - now.getDay()) % 7;
  
  if (daysToAdd === 0) daysToAdd = 7;
  
  const futureDate = new Date();
  futureDate.setDate(now.getDate() + daysToAdd);
  const timePart = slot.split(",")[1]?.trim() || "12:00";
  const [hours, minutes] = timePart.split(":").map(Number);
  futureDate.setHours(hours, minutes, 0, 0);
  return futureDate;
}

export default function MentorshipPage() {
  const supabase = createClient();
  
  const [activeTab, setActiveTab] = useState<"mentorship" | "ai_counselor">("mentorship");
  const [mentorsList, setMentorsList] = useState<any[]>([]);
  const [selectedMentor, setSelectedMentor] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [bookingStatus, setBookingStatus] = useState<"idle" | "success" | "loading" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  
  // Student info & analytics states
  const [profileData, setProfileData] = useState<any>(null);
  const [weakestSubject, setWeakestSubject] = useState<{ name: string; score: number }>({ name: "Matematik", score: 45 });
  const [allSubjects, setAllSubjects] = useState<any[]>([]);
  const [credits, setCredits] = useState<number>(2);
  const [isDataLoading, setIsDataLoading] = useState<boolean>(true);

  // Chatbot states
  const [chatMessages, setChatMessages] = useState<any[]>([
    {
      sender: "counselor",
      text: "Selam! Ben senin Yapay Zeka Rehberlik Koçunum. Sınav stresi, zaman yönetimi veya ders çalışma stratejileri hakkında konuşabiliriz. Bugün sana nasıl yardımcı olabilirim? 🎯",
      timestamp: new Date()
    }
  ]);
  const [chatInput, setChatInput] = useState<string>("");
  const [isThinking, setIsThinking] = useState<boolean>(false);
  const [thinkingText, setThinkingText] = useState<string>("");

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isThinking]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch Student data on mount
  useEffect(() => {
    async function loadStudentData() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setIsDataLoading(false);
          return;
        }

        // 1. Fetch Profile
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        
        if (profile) {
          setProfileData(profile);
        }

        // 2. Fetch quiz attempts & answers for AI counselor context
        const [
          { data: quizAttempts },
          { data: categories },
          { data: topics },
          { data: quizzes },
          { data: questions }
        ] = await Promise.all([
          supabase.from('quiz_attempts').select('*').eq('user_id', user.id),
          supabase.from('categories').select('id, name'),
          supabase.from('topics').select('id, category_id'),
          supabase.from('quizzes').select('id, topic_id'),
          supabase.from('questions').select('id, quiz_id')
        ]);

        if (quizAttempts && quizAttempts.length > 0 && categories && topics && quizzes && questions) {
          const attemptIds = quizAttempts.map(a => a.id);
          const { data: answers } = await supabase
            .from('answers')
            .select('is_correct, question_id')
            .in('attempt_id', attemptIds);

          if (answers && answers.length > 0) {
            // Map quiz & questions to Category
            const quizToCategoryId = quizzes.reduce((acc: any, q: any) => {
              const topic = topics.find((t: any) => t.id === q.topic_id);
              acc[q.id] = topic ? topic.category_id : null;
              return acc;
            }, {});

            const questionToCategory = questions.reduce((acc: any, q: any) => {
              const catId = quizToCategoryId[q.quiz_id];
              const cat = categories.find((c: any) => c.id === catId);
              acc[q.id] = cat ? { name: cat.name, id: cat.id } : { name: 'Genel', id: null };
              return acc;
            }, {});

            const categoryStats: any = {};
            answers.forEach((ans: any) => {
              const catMeta = questionToCategory[ans.question_id] || { name: 'Genel', id: null };
              if (!categoryStats[catMeta.name]) {
                categoryStats[catMeta.name] = { correct: 0, total: 0 };
              }
              categoryStats[catMeta.name].total += 1;
              if (ans.is_correct) {
                categoryStats[catMeta.name].correct += 1;
              }
            });

            const computedSubjects = categories.map((cat: any) => {
              const meta = getSubjectMeta(cat.name);
              const stats = categoryStats[cat.name];
              let score = meta.defaultScore;
              if (stats && stats.total > 0) {
                score = Math.round((stats.correct / stats.total) * 100);
              }
              return { name: cat.name, score };
            });

            setAllSubjects(computedSubjects);
            
            const weakest = computedSubjects.reduce((min: any, s: any) => s.score < min.score ? s : min, computedSubjects[0]);
            if (weakest) {
              setWeakestSubject(weakest);
            }
          } else {
            setAllSubjects(BASELINE_SUBJECTS);
            const weakest = BASELINE_SUBJECTS.reduce((min: any, s: any) => s.score < min.score ? s : min, BASELINE_SUBJECTS[0]);
            setWeakestSubject(weakest);
          }
        } else {
          setAllSubjects(BASELINE_SUBJECTS);
          const weakest = BASELINE_SUBJECTS.reduce((min: any, s: any) => s.score < min.score ? s : min, BASELINE_SUBJECTS[0]);
          setWeakestSubject(weakest);
        }

        // 3. Fetch Teachers and their Classes to build dynamic mentorsList
        const { data: teachers } = await supabase
          .from('profiles')
          .select('*')
          .in('role', ['teacher', 'ogretmen', 'Öğretmen']);

        const { data: classesData } = await supabase
          .from('classes')
          .select('teacher_id, subject');

        if (teachers) {
          const mappedMentors = teachers.map((t: any) => {
            // Find teacher's subjects from classes
            const teacherClasses = classesData?.filter((c: any) => c.teacher_id === t.id) || [];
            const subjects = Array.from(new Set(teacherClasses.map((c: any) => c.subject))).filter(Boolean);
            const subjectStr = subjects.length > 0 ? subjects.join(" & ") : "Rehberlik & Eğitim";
            
            // Get initials
            const initials = t.full_name
              ? t.full_name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
              : "ÖG";

            // Generate deterministic slots and tags based on name to keep UI consistent
            const availableSlots = (t.full_name || "").length % 2 === 0
              ? ["Yarın, 15:00", "Yarın, 16:30", "Cuma, 14:00"]
              : ["Bugün, 19:00", "Perşembe, 18:00", "Cumartesi, 11:00"];

            const tags = (t.full_name || "").length % 2 === 0
              ? ["Sınav Stresi", "Program Yapma", "Motivasyon"]
              : ["Soru Çözümü", "Konu Eksiği Kapatma", "Hızlı Tekrar"];

            return {
              id: t.id,
              name: t.full_name,
              subject: subjectStr,
              rating: (4.7 + ((t.full_name || "").length % 4) * 0.1).toFixed(1),
              avatar: initials,
              availableSlots,
              tags
            };
          });
          setMentorsList(mappedMentors);
        }
      } catch (err) {
        console.error("Error loading student details:", err);
      } finally {
        setIsDataLoading(false);
      }
    }

    loadStudentData();
  }, [supabase]);

  // Handle human mentor booking
  const handleBook = async () => {
    if (!selectedMentor || !selectedSlot) return;

    setBookingStatus("loading");
    setErrorMessage(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Giriş yapılmış bir kullanıcı bulunamadı.");

      const mentorObj = mentorsList.find(m => m.id === selectedMentor);
      if (!mentorObj) throw new Error("Seçili öğretmen bilgisi bulunamadı.");

      // Fetch student's class_id from class_students to associate the request with their classroom/teacher
      const { data: studentClassData } = await supabase
        .from('class_students')
        .select('class_id')
        .eq('student_id', user.id)
        .limit(1);

      let classId = studentClassData && studentClassData.length > 0 ? studentClassData[0].class_id : null;

      if (!classId) {
        const { data: teacherClasses } = await supabase
          .from('classes')
          .select('id')
          .eq('teacher_id', selectedMentor)
          .limit(1);
        if (teacherClasses && teacherClasses.length > 0) {
          classId = teacherClasses[0].id;
        }
      }

      const eventDate = parseSlotToDate(selectedSlot);
      const studentName = profileData?.full_name || user.email || "Bilinmeyen Öğrenci";
      const studentGrade = profileData?.grade || "9. Sınıf / Sayısal";

      // 1. Insert into events table
      let { error: insertError } = await supabase
        .from('events')
        .insert({
          creator_id: user.id,
          title: `${mentorObj.subject} Görüşmesi - ${mentorObj.name}`,
          type: 'meeting',
          event_date: eventDate.toISOString(),
          student_name: studentName,
          grade: studentGrade,
          status: 'pending',
          class_id: classId
        });

      // Fallback if the database events table is missing columns (schema mismatch)
      if (insertError && (insertError.code === 'PGRST204' || insertError.message.includes('column'))) {
        console.warn("Retrying student booking without extra schema columns...");
        const retryResult = await supabase
          .from('events')
          .insert({
            creator_id: user.id,
            title: `${mentorObj.subject} Görüşmesi - ${mentorObj.name}`,
            type: 'meeting',
            event_date: eventDate.toISOString(),
            class_id: classId
          });
        insertError = retryResult.error;
      }

      if (insertError) throw insertError;

      // 2. Successful booking
      setBookingStatus("success");
      setCredits(prev => Math.max(0, prev - 1));

      // Reset selection after 4 seconds
      setTimeout(() => {
        setBookingStatus("idle");
        setSelectedMentor(null);
        setSelectedSlot(null);
      }, 4000);

    } catch (err: any) {
      console.error("Booking error:", err);
      setBookingStatus("error");
      setErrorMessage(err.message || "Randevu kaydı sırasında beklenmeyen bir hata oluştu.");
    }
  };

  // Chatbot response generator
  const handleSendMessage = async (textToSend?: string) => {
    const messageText = textToSend || chatInput;
    if (!messageText.trim()) return;

    // Add user message
    const userMessage = {
      sender: "user",
      text: messageText,
      timestamp: new Date()
    };

    setChatMessages(prev => [...prev, userMessage]);
    if (!textToSend) setChatInput("");

    // Simulate Counselor thinking
    setIsThinking(true);
    
    // Choose thinking text based on question keyword
    const lowerText = messageText.toLowerCase();
    if (lowerText.includes("stres") || lowerText.includes("heyecan") || lowerText.includes("korku")) {
      setThinkingText("Rehber Koç stres yönetimi ve zihinsel odaklanma tekniklerini hazırlıyor...");
    } else if (lowerText.includes("program") || lowerText.includes("plan") || lowerText.includes("pomodoro")) {
      setThinkingText("Rehber Koç sana özel haftalık ders çalışma şablonu tasarlıyor...");
    } else if (lowerText.includes("odak") || lowerText.includes("zayıf") || lowerText.includes("başarı") || lowerText.includes("hangi ders")) {
      setThinkingText("Rehber Koç Supabase performans raporlarını ve ders başarı istatistiklerini inceliyor...");
    } else {
      setThinkingText("Yapay Zeka Rehber Koç konuyu analiz ediyor...");
    }

    setTimeout(() => {
      let aiResponseText = "";
      
      if (lowerText.includes("stres") || lowerText.includes("heyecan") || lowerText.includes("korku")) {
        aiResponseText = `Sınav stresi ve heyecan tamamen doğal bir durumdur kahraman! KapasiteMax evreninde unutma ki stres, gücünü odaklamak için bir enerjidir. 🧘‍♂️\n\nSana tavsiyem:\n1. **Pomodoro ve Derin Nefes:** Her 45 dakikalık çalışmanın ardından 10 dakika derin nefes egzersizi yap.\n2. **Kalkanları Temizle:** Çalışma alanını dikkat dağıtıcı tüm unsurlardan arındır.\n3. **Günü Yaşa:** Sınavın nihai sonucunu değil, sadece bugünkü günlük hedeflerini tamamlamaya odaklan. \n\nSen bu potansiyele sahipsin, kendine inan! ✨`;
      } else if (lowerText.includes("program") || lowerText.includes("plan") || lowerText.includes("pomodoro")) {
        aiResponseText = `Mükemmel bir haftalık program hazırlamak bir strateji işidir! 📅\n\nŞu adımları takip edelim:\n1. **Zayıf Cepheye Öncelik:** Haftalık en zayıf olduğun ders olan **${weakestSubject.name}** dersine programda geniş yer ver.\n2. **Altın Saat:** Günün en enerjik olduğun vaktini en zorlandığın konuya ayır.\n3. **Aktif Tekrar:** Her gün mutlaka 30 sayfa kitap oku veya paragraf sorusu çöz. Bu zihnini dinç tutacaktır! 📚\n\nEğer istersen program hazırlama sürecinde öğretmenlerimizden de birebir mentorluk alabilirsin!`;
      } else if (lowerText.includes("odak") || lowerText.includes("zayıf") || lowerText.includes("başarı") || lowerText.includes("hangi ders")) {
        aiResponseText = `Harika bir soru! Supabase veritabanındaki başarı raporlarını incelediğimde, son zamanlarda **${weakestSubject.name}** cephesinde kalkanlarının biraz sarsıldığını görüyorum. Başarı yüzden bu alanda **%${weakestSubject.score}** seviyesinde. 🛡️\n\nBu alandaki eksikleri kapatmak için bu hafta her gün en az 15-20 soru çözerek başlamanı öneririm. Sana özel hazırlanan telafi görevlerine odaklanarak hızlıca toparlanabilirsin! Ne dersin, bu meydan okumayı kabul ediyor musun? 🚀`;
      } else {
        aiResponseText = `Seni çok iyi anlıyorum! Akademik yolculuğunda en güçlü versiyonuna ulaşman için buradayım. \n\nGenel performans analizlerine göre şu an **${weakestSubject.name}** (%${weakestSubject.score} başarı) dersine odaklanmak senin için en verimli adım olacaktır. \n\nSınav maratonunda motivasyonunu yüksek tut ve her gün küçük bir adım at. Unutma, başarıya giden yol istikrardan geçer! 🌟 Başka bir konuda yardıma ihtiyacın var mı?`;
      }

      setChatMessages(prev => [...prev, {
        sender: "counselor",
        text: aiResponseText,
        timestamp: new Date()
      }]);
      setIsThinking(false);
    }, 2000);
  };

  return (
    <AccessGate requiredEntitlement="club">
      <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth scrollbar-hide bg-[#050505]">
      <TopHeader role="student" />

      <div className="max-w-7xl mx-auto w-full p-4 md:p-12 flex flex-col gap-8 pb-32">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-2">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.3)]">
              <Sparkles className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider">Rehberlik & Özel Ders</h1>
              <p className="text-slate-400 text-sm">Uzman öğretmenlerden randevu al veya akıllı Yapay Zeka Rehberin ile görüş.</p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-slate-900/80 backdrop-blur-xl border border-white/5 p-3 rounded-2xl">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
              <Zap className="w-5 h-5 text-amber-400 animate-pulse" />
            </div>
            <div>
              <span className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Kalan Hakkın</span>
              <span className="text-lg font-black text-white">{credits} Görüşme</span>
            </div>
          </div>
        </div>

        {/* Warning if credits are low */}
        {credits === 0 ? (
          <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 flex items-start gap-4 animate-pulse">
            <AlertTriangle className="w-6 h-6 text-red-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-red-400">Görüşme Hakkınız Tükendi</h4>
              <p className="text-sm text-slate-300 mt-1">
                Aylık aboneliğiniz kapsamındaki görüşme hakkınız tamamlanmıştır. Veliniz Veli Paneli üzerinden ek paket tanımlayabilir.
                <span className="font-bold text-cyan-400 block mt-1">Geliştirici Modu: Tanıtım amaçlı ek rezervasyon yapabilirsiniz!</span>
              </p>
            </div>
          </div>
        ) : credits <= 2 && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-start gap-4">
            <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-amber-400">Görüşme Hakkınız Azaldı</h4>
              <p className="text-sm text-slate-300 mt-1">
                Aylık planınız kapsamında kalan {credits} görüşme hakkınız bulunmaktadır. Hakkınız bittiğinde Veli panelinden ek paket alabilirsiniz.
              </p>
            </div>
          </div>
        )}

        {/* Dynamic Dual-Tab Buttons */}
        <div className="flex border-b border-white/5 gap-2 p-1 bg-slate-950/80 backdrop-blur-xl rounded-2xl max-w-lg self-start w-full">
          <button
            onClick={() => setActiveTab("mentorship")}
            className={`flex-1 py-3 px-4 rounded-xl font-bold uppercase tracking-wider text-xs transition-all flex items-center justify-center gap-2 ${
              activeTab === "mentorship"
                ? "bg-gradient-to-r from-indigo-500 to-indigo-600 text-white shadow-lg shadow-indigo-500/20"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <CalendarDays className="w-4 h-4" /> Birebir Özel Ders
          </button>
          
          <button
            onClick={() => setActiveTab("ai_counselor")}
            className={`flex-1 py-3 px-4 rounded-xl font-bold uppercase tracking-wider text-xs transition-all flex items-center justify-center gap-2 ${
              activeTab === "ai_counselor"
                ? "bg-gradient-to-r from-violet-500 to-indigo-600 text-white shadow-lg shadow-violet-500/20 border border-violet-400/20"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <Sparkles className="w-4 h-4 text-violet-400 animate-pulse" /> Yapay Zeka Rehberi
          </button>
        </div>

        {/* Tab Contents */}
        {activeTab === "mentorship" ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Mentors List */}
            <div className="lg:col-span-2 space-y-6">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Müsait Öğretmenler & Uzmanlar</h3>
              
              {mentorsList.map((mentor) => (
                <div 
                  key={mentor.id} 
                  className={`glass-card p-6 border-2 transition-all cursor-pointer relative overflow-hidden group ${
                    selectedMentor === mentor.id 
                      ? 'border-indigo-500 shadow-[0_0_30px_rgba(99,102,241,0.25)] scale-[1.01]' 
                      : 'border-white/5 hover:border-slate-700 hover:scale-[1.005]'
                  }`}
                  onClick={() => {
                    setSelectedMentor(mentor.id);
                    setSelectedSlot(null);
                  }}
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl group-hover:bg-indigo-500/10 transition-all duration-300" />
                  
                  <div className="flex items-start gap-6 relative z-10">
                    <Avatar fallbackInitials={mentor.avatar} size="lg" />
                    <div className="flex-1">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <h4 className="text-xl font-bold text-white mb-1">{mentor.name}</h4>
                          <span className="text-xs font-bold uppercase tracking-widest text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-md border border-indigo-500/20">
                            {mentor.subject}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 bg-slate-900/90 px-3 py-1.5 rounded-xl border border-white/10 shrink-0">
                          <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                          <span className="text-sm font-bold text-white">{mentor.rating}</span>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-2 mt-5">
                        {mentor.tags.map((tag: string, idx: number) => (
                          <span key={idx} className="text-xs font-semibold text-slate-300 bg-slate-950/80 px-3 py-1 rounded-lg border border-white/5">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Booking Form Card */}
            <div className="lg:col-span-1">
              <div className="glass-card p-6 sticky top-24 border border-white/10">
                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                  <CalendarDays className="w-5 h-5 text-indigo-400" /> Rezervasyon Masası
                </h3>

                {!selectedMentor ? (
                  <div className="text-center p-8 bg-slate-950/50 rounded-2xl border border-white/5 border-dashed flex flex-col items-center justify-center">
                    <User className="w-12 h-12 text-slate-700 mb-4 animate-bounce-subtle" />
                    <p className="text-sm text-slate-400 font-medium">Lütfen sol taraftaki uzman listesinden bir öğretmen seçin.</p>
                  </div>
                ) : (
                  <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                    {bookingStatus === "success" ? (
                      <div className="text-center p-8 bg-emerald-950/20 border border-emerald-500/30 rounded-2xl">
                        <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto mb-4" />
                        <h4 className="text-xl font-bold text-emerald-400 mb-2">Randevu İletildi!</h4>
                        <p className="text-xs text-emerald-300 leading-relaxed">
                          Talebiniz başarıyla oluşturuldu ve öğretmene iletildi. Onay durumu öğretmeniniz tarafından güncellendiğinde anında bildirim alacaksınız.
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="bg-slate-950/90 p-4 rounded-xl border border-white/5">
                          <span className="block text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Seçili Eğitmen</span>
                          <span className="text-white font-extrabold text-base block">{mentorsList.find(m => m.id === selectedMentor)?.name}</span>
                          <span className="text-indigo-400 text-xs font-semibold">{mentorsList.find(m => m.id === selectedMentor)?.subject}</span>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">
                            Müsait Saat Slotları
                          </label>
                          <div className="flex flex-col gap-2">
                            {mentorsList.find(m => m.id === selectedMentor)?.availableSlots.map((slot: string, idx: number) => (
                              <button
                                key={idx}
                                onClick={() => setSelectedSlot(slot)}
                                className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${
                                  selectedSlot === slot 
                                    ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.2)]' 
                                    : 'bg-slate-950/60 border-white/5 text-slate-400 hover:border-slate-600 hover:bg-slate-900/60'
                                }`}
                              >
                                <Clock className="w-4 h-4 text-indigo-400" />
                                <span className="font-semibold text-sm">{slot}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {bookingStatus === "error" && (
                          <div className="p-3 bg-red-950/30 border border-red-500/30 rounded-xl flex gap-2 items-start">
                            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
                            <span className="text-xs text-red-300 font-medium leading-relaxed">{errorMessage}</span>
                          </div>
                        )}

                        <Button 
                          onClick={handleBook}
                          disabled={!selectedSlot || bookingStatus === "loading"}
                          className={`w-full h-14 rounded-xl text-sm font-black tracking-widest transition-all ${
                            selectedSlot 
                              ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white shadow-lg shadow-indigo-500/30 hover:brightness-110 active:scale-[0.98]' 
                              : 'bg-slate-900 text-slate-600 cursor-not-allowed border border-white/5'
                          }`}
                        >
                          {bookingStatus === "loading" ? (
                            <span className="flex items-center gap-2">
                              <Loader2 className="w-5 h-5 animate-spin" /> İletiliyor...
                            </span>
                          ) : (
                            <>
                              <Video className="w-4 h-4 mr-2" /> Randevuyu Onayla
                            </>
                          )}
                        </Button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

          </div>
        ) : (
          /* Tab 2: AI Counselor Chat UI */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: AI Advisor Logs & Insights */}
            <div className="lg:col-span-1 space-y-6">
              <div className="glass-card p-6 border border-white/10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center border border-violet-500/40">
                    <BrainCircuit className="w-5 h-5 text-violet-400 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white uppercase tracking-widest">Akademik Durum</h3>
                    <span className="text-slate-400 text-xs">Yapay zeka teşhis raporu</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="bg-slate-950/60 p-4 rounded-xl border border-white/5">
                    <span className="text-slate-500 text-xs font-bold uppercase tracking-wider block mb-1">Destek Gereken En Zayıf Ders</span>
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-white">{weakestSubject.name}</span>
                      <span className="text-xs font-bold text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded-full border border-orange-500/20">
                        Başarı: %{weakestSubject.score}
                      </span>
                    </div>
                  </div>

                  <div className="bg-slate-950/60 p-4 rounded-xl border border-white/5">
                    <span className="text-slate-500 text-xs font-bold uppercase tracking-wider block mb-2">Konu Hakimiyeti Dağılımı</span>
                    <div className="space-y-3">
                      {allSubjects.slice(0, 3).map((sub, idx) => (
                        <div key={idx} className="space-y-1">
                          <div className="flex justify-between text-xs font-medium">
                            <span className="text-slate-300">{sub.name}</span>
                            <span className="text-slate-400">% {sub.score}</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${sub.score < 50 ? 'bg-orange-500 shadow-[0_0_8px_#f97316]' : sub.score < 75 ? 'bg-cyan-500' : 'bg-emerald-500'}`}
                              style={{ width: `${sub.score}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-indigo-950/20 p-4 rounded-xl border border-indigo-500/20 flex gap-3 items-start">
                    <GraduationCap className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                    <p className="text-xs text-slate-300 leading-relaxed">
                      AI Koçun, derslerinde çözdüğün quiz sonuçlarını anlık takip eder. Chat ekranında <strong>"Hangi derse odaklanmalıyım?"</strong> butonuna basarak doğrudan kişiselleştirilmiş rehberlik önerisi alabilirsin.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Chat Console */}
            <div className="lg:col-span-2 flex flex-col h-[600px] glass-card border border-white/10 overflow-hidden relative">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-500" />
              
              {/* Chat Header */}
              <div className="p-4 border-b border-white/5 bg-slate-950/60 backdrop-blur-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-violet-600 flex items-center justify-center border border-white/10 shadow-[0_0_15px_rgba(139,92,246,0.3)]">
                      <Sparkles className="w-5 h-5 text-violet-200" />
                    </div>
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-slate-950" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-white">Yapay Zeka Rehber Koçu</h4>
                    <span className="text-slate-400 text-xs">Aktif ve Çevrimiçi</span>
                  </div>
                </div>

                <div className="text-slate-400 text-xs font-semibold bg-white/5 px-3 py-1 rounded-full border border-white/5">
                  AI Counselor v1.2
                </div>
              </div>

              {/* Chat Messages List */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
                {chatMessages.map((msg, idx) => (
                  <div key={idx} className={`flex items-start gap-3 ${msg.sender === "user" ? "flex-row-reverse" : ""}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border border-white/10 ${
                      msg.sender === "user" 
                        ? "bg-indigo-600 text-white font-bold text-xs" 
                        : "bg-violet-900/60 text-violet-200"
                    }`}>
                      {msg.sender === "user" ? "Ö" : <Sparkles className="w-4 h-4 text-violet-300" />}
                    </div>
                    
                    <div className={`flex flex-col gap-1 max-w-[80%] ${msg.sender === "user" ? "items-end" : ""}`}>
                      <div className={`p-4 rounded-2xl text-sm leading-relaxed border shadow-md ${
                        msg.sender === "user"
                          ? "bg-indigo-600/90 border-indigo-500/30 text-white rounded-tr-none"
                          : "bg-slate-900/90 border-white/5 text-slate-200 rounded-tl-none"
                      }`}>
                        {msg.text.split("\n").map((para: string, pIdx: number) => (
                          <p key={pIdx} className={pIdx > 0 ? "mt-2" : ""}>
                            {para}
                          </p>
                        ))}
                      </div>
                      <span className="text-[10px] text-slate-500 font-semibold px-1">
                        {mounted ? msg.timestamp.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }) : ""}
                      </span>
                    </div>
                  </div>
                ))}

                {isThinking && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-violet-900/60 flex items-center justify-center border border-white/10 shrink-0">
                      <Sparkles className="w-4 h-4 text-violet-300 animate-spin" />
                    </div>
                    
                    <div className="flex flex-col gap-1 max-w-[80%]">
                      <div className="p-4 rounded-2xl rounded-tl-none bg-slate-900/40 border border-white/5 text-slate-400 text-xs flex items-center gap-3 shadow-md animate-pulse">
                        <Loader2 className="w-4 h-4 text-violet-400 animate-spin" />
                        <span>{thinkingText}</span>
                      </div>
                    </div>
                  </div>
                )}
                
                <div ref={chatEndRef} />
              </div>

              {/* Preset Prompts (Hazır Yönlendiriciler) */}
              <div className="p-3 bg-slate-950/40 border-t border-white/5 flex flex-wrap gap-2">
                <button
                  onClick={() => handleSendMessage("Hangi derse odaklanmalıyım?")}
                  disabled={isThinking}
                  className="text-xs font-bold text-slate-300 bg-slate-900 hover:bg-slate-800 hover:text-white px-3 py-2 rounded-xl border border-white/5 transition-all flex items-center gap-1.5 disabled:opacity-50"
                >
                  <BrainCircuit className="w-3.5 h-3.5 text-orange-400" /> Zayıf Ders Analizi
                </button>
                <button
                  onClick={() => handleSendMessage("Sınav stresimi nasıl yenebilirim?")}
                  disabled={isThinking}
                  className="text-xs font-bold text-slate-300 bg-slate-900 hover:bg-slate-800 hover:text-white px-3 py-2 rounded-xl border border-white/5 transition-all flex items-center gap-1.5 disabled:opacity-50"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-cyan-400" /> Sınav Stresi
                </button>
                <button
                  onClick={() => handleSendMessage("Haftalık ders çalışma programı nasıl yaparım?")}
                  disabled={isThinking}
                  className="text-xs font-bold text-slate-300 bg-slate-900 hover:bg-slate-800 hover:text-white px-3 py-2 rounded-xl border border-white/5 transition-all flex items-center gap-1.5 disabled:opacity-50"
                >
                  <GraduationCap className="w-3.5 h-3.5 text-emerald-400" /> Ders Programı
                </button>
              </div>

              {/* Chat Input Console */}
              <div className="p-4 bg-slate-950 border-t border-white/5 flex gap-3 items-center">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSendMessage();
                  }}
                  disabled={isThinking}
                  placeholder="Yapay zeka rehberine bir soru yaz..."
                  className="flex-1 h-12 bg-slate-900 border border-white/5 rounded-xl px-4 text-slate-200 text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all disabled:opacity-50"
                />
                
                <button
                  onClick={() => handleSendMessage()}
                  disabled={isThinking || !chatInput.trim()}
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                    chatInput.trim() && !isThinking
                      ? "bg-indigo-600 text-white hover:bg-indigo-500 shadow-md shadow-indigo-600/25 active:scale-95"
                      : "bg-slate-900 text-slate-600 border border-white/5 cursor-not-allowed"
                  }`}
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>

            </div>

          </div>
        )}
      </div>
    </main>
    </AccessGate>
  );
}
