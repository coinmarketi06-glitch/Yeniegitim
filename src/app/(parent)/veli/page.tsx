"use client";

import { 
  Flame, Trophy, CheckCircle2, AlertTriangle, Clock, 
  Calendar, BookOpen, Target, ChevronRight, Bell, User
} from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { Loader2 } from "lucide-react";

// Helper functions for Turkish formatting
function formatTimeAgo(dateString: string) {
  if (!dateString) return "Bilinmeyen zaman";
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  
  if (diffMins < 60) {
    return diffMins <= 0 ? "Az önce" : `${diffMins} dakika önce`;
  } else if (diffHours < 24) {
    return `${diffHours} saat önce`;
  } else {
    const diffDays = Math.floor(diffHours / 24);
    return diffDays === 1 ? "Dün" : `${diffDays} gün önce`;
  }
}

function formatDate(dateString: string) {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function ParentDashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [student, setStudent] = useState<any>({
    name: "Ali K.",
    grade: "9. Sınıf",
    league: "Altın Lig",
    streak: 14,
    avatarInitials: "AK",
    level: 10
  });

  const [stats, setStats] = useState<any>({
    totalHours: "4s 12dk",
    questionsSolved: 320,
    successRate: "%82",
    completionStatus: "excellent"
  });

  const [strongTopics, setStrongTopics] = useState<any[]>([
    { name: "Osmanlı'nın Kuruluşu", score: "%95" },
    { name: "İstanbul'un Fethi", score: "%88" }
  ]);

  const [weakTopics, setWeakTopics] = useState<any[]>([
    { name: "Balkan Savaşları", score: "%45", suggestion: "Bu hafta tekrar etmeli" },
  ]);

  const [activities, setActivities] = useState<any[]>([
    { id: 1, type: "achievement", message: "Ali, 'Balkanların Fatihi' rozetini kazandı!", time: "2 saat önce" },
    { id: 2, type: "homework", message: "Tarih öğretmeni Mustafa K. yeni bir ödev atadı.", time: "Dün" },
    { id: 3, type: "quiz", message: "Anadolu Selçukluları quizinden 90 puan aldı.", time: "Dün" },
  ]);

  const supabase = createClient();

  useEffect(() => {
    async function loadParentData() {
      setIsLoading(true);
      try {
        // 1. Get logged-in user
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setIsLoading(false);
          return;
        }

        // 2. Get logged-in profile
        const { data: currentProfile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        let targetStudent = null;

        if (currentProfile) {
          if (currentProfile.role === 'student' || currentProfile.role === 'Öğrenci' || currentProfile.role === 'ogrenci') {
            targetStudent = currentProfile;
          } else {
            // Veli için parent_students tablosundan gerçek çocuğu bul
            const { data: mappings } = await supabase
              .from('parent_students')
              .select('student_id, profiles!parent_students_student_id_fkey(*)')
              .eq('parent_id', user.id);

            if (mappings && mappings.length > 0) {
              targetStudent = mappings[0].profiles; // İlk çocuğu seç (çoklu çocuk varsa selector eklenebilir)
            } else {
              // Eğer henüz çocuk atanmamışsa test amaçlı fallback 
              const { data: students } = await supabase
                .from('profiles')
                .select('*')
                .in('role', ['student', 'Öğrenci', 'ogrenci'])
                .limit(1);

              if (students && students.length > 0) {
                targetStudent = students[0];
              }
            }
          }
        }

        if (targetStudent) {
          const studentInfo = {
            name: targetStudent.full_name || "Ali K.",
            grade: targetStudent.grade || "9. Sınıf",
            league: targetStudent.league || (targetStudent.xp > 5000 ? "Altın Lig" : "Gümüş Lig"),
            streak: targetStudent.streak || 14,
            avatarInitials: (targetStudent.full_name || "Ali K.").split(' ').map((n: string) => n[0]).join('').toUpperCase().substring(0, 2),
            level: targetStudent.level || Math.max(1, Math.floor((targetStudent.xp || 0) / 1000) + 1)
          };
          setStudent(studentInfo);

          // 3. Query quiz attempts for this student
          const { data: quizAttempts } = await supabase
            .from('quiz_attempts')
            .select('*')
            .eq('user_id', targetStudent.id)
            .order('created_at', { ascending: false });

          if (quizAttempts && quizAttempts.length > 0) {
            // Toplam çalışma süresi hesaplama
            const totalSeconds = quizAttempts.reduce((sum, att) => sum + (att.time_spent_seconds || 0), 0);
            const hours = Math.floor(totalSeconds / 3600);
            const mins = Math.floor((totalSeconds % 3600) / 60);
            const formattedTime = hours > 0 ? `${hours}s ${mins}dk` : `${mins}dk`;

            // Cevap kayıtları ile soru detaylarını çekme
            const attemptIds = quizAttempts.map(a => a.id);
            const { data: answers } = await supabase
              .from('answers')
              .select('is_correct, question_id')
              .in('attempt_id', attemptIds);

            if (answers && answers.length > 0) {
              const totalSolved = answers.length;
              const correctCount = answers.filter(a => a.is_correct).length;
              const successRatio = Math.round((correctCount / totalSolved) * 100);

              setStats({
                totalHours: formattedTime,
                questionsSolved: totalSolved,
                successRate: `%${successRatio}`,
                completionStatus: successRatio >= 80 ? "excellent" : successRatio >= 60 ? "good" : "needs_work"
              });

              // Konu bazlı analiz için verileri toplu sorgulama
              const [ { data: topics }, { data: quizzes }, { data: questions } ] = await Promise.all([
                supabase.from('topics').select('id, name'),
                supabase.from('quizzes').select('id, topic_id'),
                supabase.from('questions').select('id, quiz_id')
              ]);

              if (topics && quizzes && questions) {
                const quizToTopic = quizzes.reduce((acc: any, q: any) => {
                  acc[q.id] = q.topic_id;
                  return acc;
                }, {});

                const questionToTopicName = questions.reduce((acc: any, q: any) => {
                  const topicId = quizToTopic[q.quiz_id];
                  const t = topics.find((topic: any) => topic.id === topicId);
                  acc[q.id] = t ? t.name : 'Genel Konu';
                  return acc;
                }, {});

                // Cevapları konuya göre grupla
                const topicStats: any = {};
                answers.forEach((ans: any) => {
                  const topicName = questionToTopicName[ans.question_id] || 'Genel Konu';
                  if (!topicStats[topicName]) {
                    topicStats[topicName] = { correct: 0, total: 0 };
                  }
                  topicStats[topicName].total += 1;
                  if (ans.is_correct) {
                    topicStats[topicName].correct += 1;
                  }
                });

                const strongList: any[] = [];
                const weakList: any[] = [];

                Object.keys(topicStats).forEach((topicName) => {
                  const t = topicStats[topicName];
                  const score = Math.round((t.correct / t.total) * 100);
                  if (score >= 70) {
                    strongList.push({ name: topicName, score: `%${score}` });
                  } else {
                    weakList.push({ name: topicName, score: `%${score}`, suggestion: "Bu hafta tekrar etmeli" });
                  }
                });

                if (strongList.length > 0) setStrongTopics(strongList);
                if (weakList.length > 0) setWeakTopics(weakList);
              }
            }

            // Canlı aktivite akışını oluşturma
            const activityList: any[] = [];
            
            const { data: quizzesData } = await supabase.from('quizzes').select('id, title');
            const quizTitleMap = quizzesData?.reduce((acc: any, q: any) => ({ ...acc, [q.id]: q.title }), {}) || {};

            quizAttempts.slice(0, 3).forEach((att, idx) => {
              const quizTitle = quizTitleMap[att.quiz_id] || "Genel Değerlendirme";
              activityList.push({
                id: `quiz-${att.id}-${idx}`,
                type: "quiz",
                message: `${studentInfo.name}, "${quizTitle}" quizi veya savaşını ${att.score} skorla tamamladı!`,
                time: formatTimeAgo(att.created_at)
              });
            });

            // Takvim etkinliklerini sorgula
            const { data: events } = await supabase
              .from('events')
              .select('*')
              .order('event_date', { ascending: false })
              .limit(2);

            if (events && events.length > 0) {
              events.forEach((ev) => {
                activityList.push({
                  id: `event-${ev.id}`,
                  type: "homework",
                  message: `${ev.title} (${ev.type === 'exam' ? 'Sınav' : 'Ödev'}) belirlendi. Tarih: ${formatDate(ev.event_date)}`,
                  time: formatTimeAgo(ev.created_at)
                });
              });
            }

            // Tarihe göre sırala ve ilk 3 aktiviteyi göster
            if (activityList.length > 0) {
              setActivities(activityList.slice(0, 3));
            }
          }
        }
      } catch (error) {
        console.error("Error fetching parent dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    }

    loadParentData();
  }, [supabase]);

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] text-slate-400">
        <Loader2 className="w-12 h-12 animate-spin text-cyan-400 mb-4" />
        <p className="font-semibold text-lg animate-pulse">Veli Takip Paneli Yükleniyor...</p>
      </div>
    );
  }

  return (
    <>
      {/* Main Content (Mobile First) */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-12 w-full max-w-4xl mx-auto">
          
          <div className="flex flex-col gap-6">
            
            {/* Desktop Welcome */}
            <div className="hidden md:flex justify-between items-center mb-4">
              <h1 className="text-3xl font-semibold text-white">Hoş Geldiniz</h1>
              <div className="flex items-center gap-4">
                <button className="relative p-2 bg-slate-800 rounded-full text-slate-300 hover:bg-slate-700 transition">
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-slate-900"></span>
                </button>
              </div>
            </div>

            {/* Child Profile Hero Card */}
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 rounded-3xl p-6 md:p-8 shadow-xl flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
              
              <div className="relative shrink-0">
                <Avatar fallbackInitials={student.avatarInitials} level={student.level} size="lg" />
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-cyan-500 text-[#0a0f1c] text-xs font-black px-3 py-1 rounded-full whitespace-nowrap shadow-lg">
                  Level {student.level}
                </div>
              </div>

              <div className="flex flex-col items-center md:items-start text-center md:text-left flex-1 relative z-10">
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-1">{student.name}</h2>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-3">
                  <span className="bg-slate-800 text-slate-300 text-sm font-semibold px-4 py-1.5 rounded-full border border-white/5">
                    {student.grade}
                  </span>
                  <span className="bg-amber-500/10 text-amber-400 text-sm font-bold px-4 py-1.5 rounded-full border border-amber-500/20 flex items-center gap-1.5">
                    <Trophy className="w-4 h-4" /> {student.league}
                  </span>
                  <span className="bg-orange-500/10 text-orange-400 text-sm font-bold px-4 py-1.5 rounded-full border border-orange-500/20 flex items-center gap-1.5">
                    <Flame className="w-4 h-4" /> {student.streak} Günlük Seri
                  </span>
                </div>
              </div>
            </div>

            {/* Natural Language Weekly Summary */}
            <div className="bg-slate-800/40 border border-white/5 rounded-3xl p-6 md:p-8">
              <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <Clock className="w-5 h-5 text-cyan-400" /> Bu Hafta {student.name}
              </h3>
              
              <p className="text-slate-300 text-lg leading-relaxed font-medium">
                {student.name} bu hafta toplam <span className="text-white font-bold bg-slate-800 px-2 py-0.5 rounded-md">{stats.totalHours}</span> ders çalıştı ve <span className="text-white font-bold bg-slate-800 px-2 py-0.5 rounded-md">{stats.questionsSolved} soru</span> çözdü. Genel başarı oranı <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-md">{stats.successRate}</span> ile çok iyi gidiyor.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Strong Topics */}
              <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-3xl p-6">
                <h3 className="text-lg font-semibold text-emerald-400 mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" /> Harika Gidiyor
                </h3>
                <div className="flex flex-col gap-3">
                  {strongTopics.map((topic, i) => (
                    <div key={i} className="flex justify-between items-center bg-slate-900/50 p-4 rounded-2xl border border-white/5">
                      <span className="text-slate-200 font-medium">{topic.name}</span>
                      <span className="text-emerald-400 font-bold text-lg">{topic.score}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Weak Topics */}
              <div className="bg-amber-500/5 border border-amber-500/10 rounded-3xl p-6 flex flex-col">
                <h3 className="text-lg font-semibold text-amber-400 mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" /> Biraz Tekrar Gerekiyor
                </h3>
                <div className="flex flex-col gap-3 flex-1">
                  {weakTopics.map((topic, i) => (
                    <div key={i} className="flex flex-col bg-slate-900/50 p-4 rounded-2xl border border-white/5">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-slate-200 font-medium">{topic.name}</span>
                        <span className="text-amber-400 font-bold text-lg">{topic.score}</span>
                      </div>
                      <span className="text-xs text-slate-500">{topic.suggestion}</span>
                    </div>
                  ))}
                </div>
                <Button className="w-full mt-4 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border-none font-semibold">
                  Bu Konudan Ekstra Soru Ata
                </Button>
              </div>

            </div>

            {/* Recent Activity Feed */}
            <div className="bg-slate-800/40 border border-white/5 rounded-3xl p-6 md:p-8 mt-2">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-white">Son Aktiviteler</h3>
                <button className="text-sm font-medium text-cyan-400 hover:text-cyan-300">Tümünü Gör</button>
              </div>
              
              <div className="flex flex-col gap-4">
                {activities.map((act) => (
                  <div key={act.id} className="flex items-start gap-4 p-4 rounded-2xl bg-slate-900/50 border border-white/5 hover:border-white/10 transition-colors">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      act.type === 'achievement' ? 'bg-amber-500/20 text-amber-400' :
                      act.type === 'homework' ? 'bg-indigo-500/20 text-indigo-400' :
                      'bg-emerald-500/20 text-emerald-400'
                    }`}>
                      {act.type === 'achievement' ? <Trophy className="w-5 h-5" /> :
                       act.type === 'homework' ? <BookOpen className="w-5 h-5" /> :
                       <CheckCircle2 className="w-5 h-5" />}
                    </div>
                    <div className="flex flex-col pt-0.5 flex-1">
                      <span className="text-slate-200 font-medium text-sm md:text-base leading-snug">{act.message}</span>
                      <span className="text-slate-500 text-xs mt-1 font-medium">{act.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </main>
    </>
  );
}

