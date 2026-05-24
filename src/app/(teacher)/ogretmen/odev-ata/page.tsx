"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { 
  FileText, Send, Users, Calendar, BookOpen, Clock, 
  AlertCircle, Loader2, CheckCircle, Award, Sparkles, Trash2 
} from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function OdevAtaPage() {
  const supabase = createClient();

  const [classes, setClasses] = useState<any[]>([]);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [assignedHomeworks, setAssignedHomeworks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [studentCounts, setStudentCounts] = useState<Record<string, number>>({});

  const [selectedClass, setSelectedClass] = useState("");
  const [selectedQuiz, setSelectedQuiz] = useState("");
  const [deadline, setDeadline] = useState("");
  const [notes, setNotes] = useState("");
  
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const loadAssignedHomeworks = async (userId: string, loadedClasses?: any[]) => {
    let { data, error } = await supabase
      .from('events')
      .select(`
        id,
        title,
        event_date,
        location,
        class_id,
        classes (
          name,
          subject
        )
      `)
      .eq('creator_id', userId)
      .eq('type', 'deadline')
      .order('event_date', { ascending: false });

    if (error) {
      console.warn("Error loading assigned homeworks with join, attempting fallback...", error);
      // Fallback: fetch without classes join
      const fallbackResult = await supabase
        .from('events')
        .select(`
          id,
          title,
          event_date,
          location,
          class_id
        `)
        .eq('creator_id', userId)
        .eq('type', 'deadline')
        .order('event_date', { ascending: false });
      
      if (fallbackResult.error) {
        console.error("Fallback error loading assigned homeworks:", fallbackResult.error);
      } else if (fallbackResult.data) {
        // Use classes parameter or state
        const activeClasses = loadedClasses || classes;
        const mappedData = fallbackResult.data.map(event => {
          const matchedClass = activeClasses.find(c => c.id === event.class_id);
          return {
            ...event,
            classes: matchedClass ? { name: matchedClass.name, subject: matchedClass.subject } : null
          };
        });
        setAssignedHomeworks(mappedData);
      }
    } else if (data) {
      setAssignedHomeworks(data);
    }
  };

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setErrorMsg("");

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setErrorMsg("Lütfen önce giriş yapın.");
        setLoading(false);
        return;
      }

      // 1. Fetch Classes for this teacher, joining class_students to count
      const { data: classesData, error: classesError } = await supabase
        .from('classes')
        .select('*, class_students(student_id)')
        .eq('teacher_id', user.id);

      if (classesError) {
        console.error(classesError);
        setErrorMsg("Sınıflar yüklenirken hata oluştu.");
      } else if (classesData) {
        setClasses(classesData);
        
        // Map student counts
        const counts: Record<string, number> = {};
        classesData.forEach(c => {
          counts[c.id] = Array.isArray(c.class_students) ? c.class_students.length : 0;
        });
        setStudentCounts(counts);
      }

      // 2. Fetch Quizzes for this teacher, joining questions to count
      const { data: quizzesData, error: quizzesError } = await supabase
        .from('quizzes')
        .select('*, questions(xp_reward)')
        .eq('created_by', user.id);

      if (quizzesError) {
        console.error(quizzesError);
      } else if (quizzesData) {
        setQuizzes(quizzesData);
      }

      // 3. Fetch Assigned Homeworks
      await loadAssignedHomeworks(user.id, classesData || []);

      setLoading(false);
    }
    loadData();
  }, []);

  const handleSendAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClass || !selectedQuiz || !deadline) return;

    setIsSubmitting(true);
    setSuccessMsg("");
    setErrorMsg("");

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setErrorMsg("Lütfen önce giriş yapın.");
      setIsSubmitting(false);
      return;
    }

    const activeQuizObj = quizzes.find(q => q.id === selectedQuiz);
    const activeClassObj = classes.find(c => c.id === selectedClass);

    let { data, error } = await supabase
      .from('events')
      .insert({
        creator_id: user.id,
        class_id: selectedClass,
        title: `Ödev: ${activeQuizObj?.title || 'Quiz'}`,
        type: 'deadline',
        event_date: new Date(deadline).toISOString(),
        location: notes || "Lütfen testi süresi içinde tamamlayınız.",
        student_name: activeClassObj?.name || "Sınıf Ödevi",
        grade: activeClassObj?.name || "",
        status: 'pending'
      })
      .select();

    // Fallback if the database events table is missing student_name, grade, or status columns (schema not fully migrated)
    if (error && (error.code === 'PGRST204' || error.message.includes('column'))) {
      console.warn("Retrying event insertion without extra schema columns (student_name, grade, status)...");
      const retryResult = await supabase
        .from('events')
        .insert({
          creator_id: user.id,
          class_id: selectedClass,
          title: `Ödev: ${activeQuizObj?.title || 'Quiz'}`,
          type: 'deadline',
          event_date: new Date(deadline).toISOString(),
          location: notes || "Lütfen testi süresi içinde tamamlayınız."
        })
        .select();
      data = retryResult.data;
      error = retryResult.error;
    }

    if (error) {
      console.error("Error creating assignment event:", error);
      setErrorMsg("Ödev atanırken veritabanı hatası oluştu: " + error.message + ". Not: Supabase SQL Panelinde 'events_rls_fix.sql' scriptini çalıştırarak veritabanınızı güncelleyebilirsiniz.");
      setIsSubmitting(false);
    } else {
      setIsSubmitting(false);
      setSuccessMsg("Ödev başarıyla atandı ve sisteme kaydedildi!");

      // Async/Background: Notify all students in this class
      try {
        const { data: classStudents } = await supabase
          .from('class_students')
          .select('student_id')
          .eq('class_id', selectedClass);

        if (classStudents && classStudents.length > 0) {
          const { data: teacherProfile } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', user.id)
            .single();

          const teacherName = teacherProfile?.full_name || "Branş Öğretmeni";

          const notificationsToInsert = classStudents.map(cs => ({
            user_id: cs.student_id,
            title: `Yeni Ödev: ${activeQuizObj?.title || 'Quiz'}`,
            message: `${teacherName} hocanız ${activeClassObj?.name || 'Sınıfınız'} için yeni bir ödev tanımladı: "${activeQuizObj?.title}". Son teslim: ${deadline ? new Date(deadline).toLocaleString('tr-TR') : 'Süresiz'}. Not: ${notes || "Lütfen testi süresi içinde tamamlayınız."}`,
            type: 'course',
            link: '/ogrenci/savas',
            read: false,
            sender_id: user.id,
            sender_name: teacherName,
            sender_role: 'teacher'
          }));

          await supabase.from('notifications').insert(notificationsToInsert);
        }
      } catch (notifyErr) {
        console.error("Öğrencilere bildirim gönderilirken hata oluştu:", notifyErr);
      }

      setSelectedClass("");
      setSelectedQuiz("");
      setDeadline("");
      setNotes("");

      // Reload homeworks list
      await loadAssignedHomeworks(user.id, classes);

      // Clear success message after 4 seconds
      setTimeout(() => setSuccessMsg(""), 4000);
    }
  };

  const handleDeleteHomework = async (id: string) => {
    if (!confirm("Bu ödevi silmek istediğinizden emin misiniz?")) return;
    
    setErrorMsg("");
    setSuccessMsg("");

    const { error } = await supabase
      .from('events')
      .delete()
      .eq('id', id);

    if (error) {
      console.error("Error deleting assignment:", error);
      setErrorMsg("Ödev silinirken hata oluştu: " + error.message);
    } else {
      setSuccessMsg("Ödev başarıyla iptal edildi.");
      
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await loadAssignedHomeworks(user.id, classes);
      }
      setTimeout(() => setSuccessMsg(""), 4000);
    }
  };

  const activeClassObj = classes.find(c => c.id === selectedClass);
  const activeQuizObj = quizzes.find(q => q.id === selectedQuiz);
  const activeClassCount = selectedClass ? (studentCounts[selectedClass] || 0) : 0;
  
  // Calculate total XP based on selected quiz's questions
  const activeQuizXp = selectedQuiz && activeQuizObj?.questions
    ? activeQuizObj.questions.reduce((sum: number, q: any) => sum + (q.xp_reward || 10), 0)
    : 0;

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-[#050505] text-slate-400">
        <Loader2 className="w-10 h-10 animate-spin text-cyan-500 mb-4" />
        <p className="text-sm">Ödev yapılandırması yükleniyor...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 lg:p-10 bg-[#050505] min-h-screen overflow-y-auto">
      <div className="max-w-4xl mx-auto flex flex-col gap-8">
        
        {/* Header */}
        <div>
          <h1 className="text-2xl font-black text-slate-100 mb-2 flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
              <FileText className="w-5 h-5 text-emerald-400" />
            </div>
            Ödev ve Görev Ata
          </h1>
          <p className="text-sm text-slate-400">Sorumlu olduğunuz sınıflara veya belirli öğrencilere quizleri ödev olarak tanımlayın.</p>
        </div>

        {/* Global Notifications */}
        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3.5 rounded-xl text-sm flex items-center gap-2 animate-in fade-in duration-200">
            <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
            <span className="font-semibold">{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3.5 rounded-xl text-sm flex items-center gap-2 animate-in fade-in duration-200">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <span className="font-semibold">{errorMsg}</span>
          </div>
        )}

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 lg:p-8 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Form Inputs (Left) */}
            <form onSubmit={handleSendAssignment} className="flex flex-col gap-5">
              
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-cyan-400" /> Hedef Sınıf Seçimi
                </label>
                {classes.length > 0 ? (
                  <select 
                    value={selectedClass}
                    required
                    onChange={(e) => setSelectedClass(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
                  >
                    <option value="">Sınıf Seçiniz...</option>
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.subject})</option>
                    ))}
                  </select>
                ) : (
                  <div className="bg-slate-950 border border-slate-850/60 p-3.5 rounded-xl text-xs text-slate-500 text-center">
                    Henüz oluşturulmuş bir sınıfınız yok. Önce "Sınıflarım" sayfasından sınıf ekleyin.
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-400" /> Atanacak Quiz / Görev
                </label>
                {quizzes.length > 0 ? (
                  <select 
                    value={selectedQuiz}
                    required
                    onChange={(e) => setSelectedQuiz(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
                  >
                    <option value="">Quiz Seçiniz...</option>
                    {quizzes.map(q => (
                      <option key={q.id} value={q.id}>{q.title} ({q.questions?.length || 0} Soru)</option>
                    ))}
                  </select>
                ) : (
                  <div className="bg-slate-950 border border-slate-850/60 p-3.5 rounded-xl text-xs text-slate-500 text-center">
                    Henüz oluşturulmuş bir quiziniz bulunmuyor. Önce "Ders & Quizler" sayfasından oluşturun.
                  </div>
                )}
                <p className="text-[10px] text-slate-500">Sadece kendi oluşturduğunuz sınavları ödevlendirebilirsiniz.</p>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-amber-400" /> Son Teslim Tarihi
                </label>
                <input 
                  type="datetime-local"
                  required
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors [color-scheme:dark]"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-400" /> Ek Notlar ve Yönergeler
                </label>
                <textarea 
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Örn: Soruları dikkatli okuyup süre bitmeden teslim ediniz."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors resize-none"
                />
              </div>

              <Button 
                type="submit"
                disabled={isSubmitting || !selectedClass || !selectedQuiz || !deadline}
                className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-bold border-0 mt-2 shadow-[0_0_15px_rgba(16,185,129,0.25)] flex items-center justify-center gap-2 font-semibold"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                Ödevi Gönder & Yayına Al
              </Button>

            </form>

            {/* Live Interactive Preview (Right) */}
            <div className="bg-slate-950/50 rounded-2xl p-6 border border-slate-800/80 flex flex-col items-center justify-center text-center relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-cyan-500 opacity-60" />
              
              {selectedClass && selectedQuiz ? (
                <div className="w-full flex flex-col gap-5 text-left animate-in fade-in zoom-in-95 duration-300">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-5 h-5 text-amber-400" />
                    <h3 className="font-black text-slate-200 text-base">Aktif Ödev Gönderim Özeti</h3>
                  </div>

                  <div className="flex flex-col gap-3.5 bg-slate-900 border border-slate-800/60 p-5 rounded-xl text-xs">
                    <div className="flex justify-between items-center pb-2.5 border-b border-slate-850">
                      <span className="text-slate-500 font-medium">Hedef Sınıf:</span>
                      <span className="font-extrabold text-slate-200">{activeClassObj?.name || ""}</span>
                    </div>

                    <div className="flex justify-between items-center pb-2.5 border-b border-slate-850">
                      <span className="text-slate-500 font-medium">Hedef Kitle:</span>
                      <span className="font-extrabold text-cyan-400">{activeClassCount} Öğrenci Kadrosu</span>
                    </div>

                    <div className="flex justify-between items-center pb-2.5 border-b border-slate-850">
                      <span className="text-slate-500 font-medium">Quiz Başlığı:</span>
                      <span className="font-extrabold text-slate-200 truncate max-w-[180px]" title={activeQuizObj?.title}>
                        {activeQuizObj?.title || ""}
                      </span>
                    </div>

                    <div className="flex justify-between items-center pb-2.5 border-b border-slate-850">
                      <span className="text-slate-500 font-medium">Soru Adedi:</span>
                      <span className="font-bold text-slate-300">{activeQuizObj?.questions?.length || 0} Soru</span>
                    </div>

                    <div className="flex justify-between items-center pb-2.5 border-b border-slate-850">
                      <span className="text-slate-500 font-medium">Son Teslim Tarihi:</span>
                      <span className="font-bold text-amber-400">{deadline ? new Date(deadline).toLocaleString('tr-TR') : ""}</span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 font-medium flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-yellow-500" /> Sınav Toplam XP:
                      </span>
                      <span className="font-black text-indigo-400 text-sm">{activeQuizXp} XP</span>
                    </div>
                  </div>

                  {notes && (
                    <div className="bg-slate-900 border border-slate-800/40 p-4 rounded-xl text-xs text-slate-400 italic">
                      <span className="font-bold text-slate-300 not-italic block mb-1">Ek Yönerge Notu:</span>
                      "{notes}"
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center border border-slate-800 mb-4 shadow-inner">
                    <Clock className="w-8 h-8 text-slate-700" />
                  </div>
                  <h3 className="text-base font-bold text-slate-300 mb-1">Önizleme Hazırlanıyor</h3>
                  <p className="text-xs text-slate-500 max-w-[250px] leading-relaxed">
                    Sol panelden hedef sınıf ve quiz seçildiğinde, ödev dağıtım detayları ve XP kazançları anlık olarak burada hesaplanır.
                  </p>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Assigned Homeworks List */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 lg:p-8 shadow-xl">
          <h2 className="text-xl font-bold text-slate-100 mb-6 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-cyan-400" />
            Aktif Atanan Ödevler
          </h2>

          {assignedHomeworks.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <th className="pb-3 pl-2">Sınıf</th>
                    <th className="pb-3">Ödev / Quiz Başlığı</th>
                    <th className="pb-3">Son Teslim Tarihi</th>
                    <th className="pb-3">Yönerge</th>
                    <th className="pb-3 pr-2 text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 text-sm text-slate-300">
                  {assignedHomeworks.map((hw) => (
                    <tr key={hw.id} className="hover:bg-slate-950/40 transition-colors">
                      <td className="py-4 pl-2 font-semibold text-slate-200">
                        {hw.classes?.name || "Genel"} <span className="text-xs font-normal text-slate-500">({hw.classes?.subject || "Genel"})</span>
                      </td>
                      <td className="py-4 font-bold text-cyan-400">
                        {hw.title}
                      </td>
                      <td className="py-4 text-amber-400 font-semibold">
                        {new Date(hw.event_date).toLocaleString('tr-TR')}
                      </td>
                      <td className="py-4 text-xs text-slate-400 max-w-[200px] truncate" title={hw.location}>
                        {hw.location || "-"}
                      </td>
                      <td className="py-4 pr-2 text-right">
                        <Button
                          variant="ghost"
                          onClick={() => handleDeleteHomework(hw.id)}
                          className="p-2 hover:bg-rose-500/10 hover:text-rose-400 text-slate-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500 text-sm bg-slate-950/40 rounded-xl border border-slate-800/50 border-dashed">
              Henüz hiçbir sınıfa ödev atamadınız.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
