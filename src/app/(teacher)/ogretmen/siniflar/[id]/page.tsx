"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { 
  Users, Trophy, Star, ChevronLeft, ArrowLeft, Loader2, Plus, 
  Trash2, Mail, ShieldAlert, Award, UserPlus, CheckCircle
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import Link from "next/link";

export default function ClassDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const supabase = createClient();
  const classId = params.id as string;

  const [classInfo, setClassInfo] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [allStudents, setAllStudents] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function fetchClassDetails() {
    setLoading(true);
    setErrorMessage("");

    // 1. Fetch Class Header
    const { data: cls, error: clsError } = await supabase
      .from('classes')
      .select('*')
      .eq('id', classId)
      .single();

    if (clsError) {
      console.error(clsError);
      setErrorMessage("Sınıf bilgileri alınamadı: " + clsError.message);
      setLoading(false);
      return;
    }
    setClassInfo(cls);

    // 2. Fetch Class Student Roster
    const { data: roster, error: rosterError } = await supabase
      .from('class_students')
      .select('student_id, student:profiles(*)')
      .eq('class_id', classId);

    if (rosterError) {
      console.error(rosterError);
    } else if (roster) {
      const studentProfiles = roster
        .map((r: any) => r.student)
        .filter((s: any) => s !== null);
      setStudents(studentProfiles);
    }

    // 3. Fetch All Available Students for Addition Dropdown
    const { data: allProfiles, error: allError } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'student');

    if (allError) {
      console.error(allError);
    } else if (allProfiles) {
      // Filter out students who are already in this class
      const currentStudentIds = roster?.map((r: any) => r.student_id) || [];
      const available = allProfiles.filter((s: any) => !currentStudentIds.includes(s.id));
      setAllStudents(available);
      if (available.length > 0) {
        setSelectedStudentId(available[0].id);
      } else {
        setSelectedStudentId("");
      }
    }

    setLoading(false);
  }

  useEffect(() => {
    if (classId) {
      fetchClassDetails();
    }
  }, [classId]);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return;

    setIsSubmitting(true);
    setErrorMessage("");
    setSuccessMessage("");

    const { error } = await supabase
      .from('class_students')
      .insert({
        class_id: classId,
        student_id: selectedStudentId
      });

    if (error) {
      console.error(error);
      setErrorMessage("Öğrenci eklenirken veritabanı hatası oluştu: " + error.message);
    } else {
      setSuccessMessage("Öğrenci sınıfa başarıyla eklendi!");
      setTimeout(() => setSuccessMessage(""), 3000);
      await fetchClassDetails();
    }
    setIsSubmitting(false);
  };

  const handleRemoveStudent = async (studentId: string) => {
    if (!confirm("Bu öğrenciyi sınıftan çıkarmak istediğinize emin misiniz?")) return;

    setErrorMessage("");
    const { error } = await supabase
      .from('class_students')
      .delete()
      .eq('class_id', classId)
      .eq('student_id', studentId);

    if (error) {
      console.error(error);
      setErrorMessage("Öğrenci çıkarılırken hata oluştu: " + error.message);
    } else {
      setSuccessMessage("Öğrenci sınıftan çıkarıldı.");
      setTimeout(() => setSuccessMessage(""), 3000);
      await fetchClassDetails();
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-[#050505] text-slate-400">
        <Loader2 className="w-10 h-10 animate-spin text-cyan-500 mb-4" />
        <p className="text-sm">Sınıf detayları yükleniyor...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#050505] min-h-screen overflow-y-auto p-8 lg:p-10">
      <div className="max-w-5xl mx-auto flex flex-col gap-8">
        
        {/* Navigation & Header */}
        <div className="flex flex-col gap-4">
          <button 
            onClick={() => router.push("/ogretmen/siniflar")} 
            className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors self-start bg-slate-900/50 hover:bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Sınıflara Geri Dön
          </button>

          {classInfo && (
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-cyan-500" />
              <div>
                <span className="text-[10px] uppercase tracking-wider text-cyan-400 font-extrabold bg-cyan-950/40 border border-cyan-900/50 px-2.5 py-1 rounded-md mb-2 inline-block">
                  {classInfo.subject} Branşı
                </span>
                <h1 className="text-2xl font-black text-white">{classInfo.name}</h1>
              </div>

              <div className="flex items-center gap-6 bg-slate-950/50 border border-slate-800/80 px-5 py-3 rounded-xl">
                <div className="flex flex-col items-center">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Öğrenci</span>
                  <span className="text-xl font-bold text-white mt-0.5">{students.length}</span>
                </div>
                <div className="w-px h-8 bg-slate-850" />
                <div className="flex flex-col items-center">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Haftalık Lig</span>
                  <span className="text-xs font-extrabold text-amber-400 mt-1 flex items-center gap-1">
                    <Trophy className="w-3.5 h-3.5" /> Gümüş Lig
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Student Roster (Left 2 Columns) */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-cyan-400" /> Sınıf Kadrosu
                </h2>
                {successMessage && (
                  <span className="text-xs text-emerald-400 font-semibold animate-pulse flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> {successMessage}
                  </span>
                )}
              </div>

              {students.length > 0 ? (
                <div className="overflow-hidden border border-slate-850 rounded-xl bg-slate-950/40">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-950 text-[10px] uppercase tracking-wider text-slate-500 font-bold border-b border-slate-850">
                        <th className="px-5 py-3.5">Ad Soyad</th>
                        <th className="px-5 py-3.5 text-center">Seviye</th>
                        <th className="px-5 py-3.5 text-center">Toplam XP</th>
                        <th className="px-5 py-3.5 text-center">Seri (Gün)</th>
                        <th className="px-5 py-3.5 text-right">İşlem</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850">
                      {students.map((student) => (
                        <tr key={student.id} className="hover:bg-slate-900/30 transition-colors">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-xs font-bold text-cyan-400 shrink-0">
                                {student.full_name?.charAt(0).toUpperCase()}
                              </div>
                              <div className="flex flex-col">
                                <span className="text-sm font-semibold text-slate-200">{student.full_name}</span>
                                <span className="text-[10px] text-slate-500">{student.email || "E-posta Yok"}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-sm text-center text-slate-300 font-bold">
                            Lvl {student.level || 1}
                          </td>
                          <td className="px-5 py-4 text-sm text-center font-extrabold text-indigo-400">
                            {student.xp || 0} XP
                          </td>
                          <td className="px-5 py-4 text-sm text-center text-slate-400">
                            🔥 {student.streak || 0}
                          </td>
                          <td className="px-5 py-4 text-right">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => handleRemoveStudent(student.id)}
                              className="h-8 w-8 text-red-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg"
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
                <div className="flex flex-col items-center justify-center py-12 border border-dashed border-slate-800 rounded-xl bg-slate-950/20 text-center">
                  <ShieldAlert className="w-10 h-10 text-slate-700 mb-3" />
                  <h3 className="text-sm font-bold text-slate-300">Sınıf Kadrosu Boş</h3>
                  <p className="text-xs text-slate-500 max-w-xs mt-1">Bu sınıfta henüz kayıtlı bir öğrenci bulunmuyor. Yandaki paneli kullanarak öğrenci ekleyebilirsiniz.</p>
                </div>
              )}
            </div>
          </div>

          {/* Actions & Roster Add (Right 1 Column) */}
          <div className="flex flex-col gap-6">
            
            {/* Add Student Form */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col gap-4">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-850 pb-3">
                <UserPlus className="w-4 h-4 text-cyan-400" /> Kadroya Öğrenci Ekle
              </h2>

              {errorMessage && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-xs">
                  {errorMessage}
                </div>
              )}

              {allStudents.length > 0 ? (
                <form onSubmit={handleAddStudent} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">Sistemdeki Öğrenci Listesi</label>
                    <select 
                      value={selectedStudentId}
                      onChange={(e) => setSelectedStudentId(e.target.value)}
                      className="bg-slate-950 border border-slate-800 rounded-lg py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
                    >
                      {allStudents.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.full_name} ({st.xp || 0} XP)
                        </option>
                      ))}
                    </select>
                  </div>

                  <Button 
                    type="submit" 
                    disabled={isSubmitting || !selectedStudentId}
                    className="w-full bg-cyan-600 hover:bg-cyan-700 text-white border-0 font-bold py-2.5 rounded-lg flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                    Kadroya Dahil Et
                  </Button>
                </form>
              ) : (
                <div className="text-center text-xs text-slate-500 py-4 bg-slate-950/40 rounded-xl border border-slate-850">
                  Dahil edilebilecek yeni öğrenci bulunamadı. Tüm öğrenciler zaten kadroda.
                </div>
              )}
            </div>

            {/* Quick Stats Panel */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col gap-4">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-850 pb-3">
                <Award className="w-4 h-4 text-yellow-500" /> Sınıf İstatistikleri
              </h2>
              
              <div className="flex flex-col gap-3.5 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-slate-850/50">
                  <span className="text-slate-400">Sınıf Toplam XP:</span>
                  <span className="font-extrabold text-indigo-400">
                    {students.reduce((sum, s) => sum + (s.xp || 0), 0)} XP
                  </span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-850/50">
                  <span className="text-slate-400">Ortalama Öğrenci Seviyesi:</span>
                  <span className="font-bold text-slate-200">
                    {students.length > 0 
                      ? (students.reduce((sum, s) => sum + (s.level || 1), 0) / students.length).toFixed(1)
                      : "0.0"
                    }
                  </span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-slate-400">Aktif Haftalık Seri Oranı:</span>
                  <span className="font-bold text-emerald-400">
                    %{students.length > 0
                      ? Math.floor((students.filter(s => s.streak > 0).length / students.length) * 100)
                      : 0
                    }
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
