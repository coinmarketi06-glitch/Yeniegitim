"use client";

import { useState, useEffect } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  Users, Search, CheckCircle, XCircle, AlertCircle, FileText, 
  Settings, ShieldAlert, Award, Star, Mail, Phone, BookOpen, 
  ExternalLink, MessageSquare, Check, X, Ban, Trash2, Edit3, Loader2
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";

export default function TeachersPage() {
  const [loading, setLoading] = useState(true);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"pending" | "active" | "suspended" | "all">("pending");
  const [selectedTeacher, setSelectedTeacher] = useState<any | null>(null);
  const [adminNote, setAdminNote] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [selectedTeacherPlans, setSelectedTeacherPlans] = useState<string[]>([]);
  const [selectedTeacherGrade, setSelectedTeacherGrade] = useState<string>("all");

  const supabase = createClient();

  // Sync selected teacher's authorized plans in the admin drawer
  useEffect(() => {
    if (selectedTeacher) {
      const planStr = selectedTeacher.subscription_plan_id || "";
      const parsedIds = planStr.split(',').map((id: string) => id.trim()).filter(Boolean);
      setSelectedTeacherPlans(parsedIds);
    } else {
      setSelectedTeacherPlans([]);
    }
  }, [selectedTeacher]);

  const mockTeachers = [
    {
      id: "t-1",
      full_name: "Ahmet Yılmaz",
      email: "ahmet.yilmaz@fetih.edu",
      phone: "+90 532 111 22 33",
      branch: "Matematik",
      status: "pending",
      bio: "12 yıllık lise ve derece grupları matematik öğretmenliği deneyimi. ÖSYM tipi yeni nesil sorular uzmanı.",
      experience: "12 Yıl (Ankara Fen Lisesi, Final Okulları)",
      cvUrl: "#",
      social: { twitter: "@ahmetyilmaz_mat", linkedin: "linkedin.com/in/ahmetyilmaz" },
      coursesCount: 3,
      studentsCount: 340,
      liveLessonsCount: 18,
      successRate: "%94.5",
      rating: "4.9/5",
      note: "Diploma ve referanslar olumlu."
    },
    {
      id: "t-2",
      full_name: "Merve Çelik",
      email: "merve.celik@fetih.edu",
      phone: "+90 505 444 55 66",
      branch: "Biyoloji",
      status: "pending",
      bio: "Hücre bölünmeleri ve genetik mekanizmalar üzerine özelleşmiş TYT-AYT konu anlatım uzmanı.",
      experience: "8 Yıl (Bahçeşehir Koleji)",
      cvUrl: "#",
      social: { twitter: "@mervebio", linkedin: "linkedin.com/in/mervecelik" },
      coursesCount: 2,
      studentsCount: 220,
      liveLessonsCount: 12,
      successRate: "%91.2",
      rating: "4.8/5",
      note: ""
    },
    {
      id: "t-3",
      full_name: "Mustafa Kaya",
      email: "mustafa.kaya@fetih.edu",
      phone: "+90 542 777 88 99",
      branch: "Fizik",
      status: "active",
      bio: "Vektörler ve mekanik konularında animasyonlu ve görsel ders metotları ile fizik koçu.",
      experience: "15 Yıl (TED Koleji, Sınav Dergisi Dershaneleri)",
      cvUrl: "#",
      social: { twitter: "@fizikcii_mustafa", linkedin: "linkedin.com/in/mustafakaya" },
      coursesCount: 5,
      studentsCount: 540,
      liveLessonsCount: 24,
      successRate: "%96.8",
      rating: "4.9/5",
      note: "Yönetim onaylı kıdemli eğitmen."
    },
    {
      id: "t-4",
      full_name: "Ayşe Şahin",
      email: "ayse.sahin@fetih.edu",
      phone: "+90 555 999 88 77",
      branch: "Kimya",
      status: "suspended",
      bio: "Gazlar ve organik kimya konularını formülsüz, mantıksal kavratma sistemi.",
      experience: "6 Yıl (Uğur Okulları)",
      cvUrl: "#",
      social: { twitter: "@aysekimya", linkedin: "linkedin.com/in/aysesahin" },
      coursesCount: 1,
      studentsCount: 85,
      liveLessonsCount: 4,
      successRate: "%88.5",
      rating: "4.6/5",
      note: "Kural ihlali sebebiyle geçici askı."
    }
  ];

  useEffect(() => {
    async function loadTeachers() {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .or('role.eq.teacher,role.eq.ogretmen,role.eq.Öğretmen');

        if (error) console.error("Error loading teachers:", error);

        const realMapped = (data || []).map((t: any) => ({
          id: t.id,
          full_name: t.full_name || "İsimsiz Eğitmen",
          email: t.email || "e-posta yok",
          phone: t.phone || "+90 500 000 00 00",
          branch: t.subject || "Genel Branş",
          status: t.status || (t.is_approved ? "active" : "pending"),
          bio: t.bio || "Eğitmen biyografisi henüz girilmedi.",
          experience: "Yeni Kayıt",
          cvUrl: "#",
          social: { twitter: "@fetih", linkedin: "linkedin.com" },
          coursesCount: 0,
          studentsCount: 0,
          liveLessonsCount: 0,
          successRate: "%100",
          rating: "Yeni",
          note: t.admin_notes || "",
          subscription_plan_id: t.subscription_plan_id || ""
        }));

        const mockTeachersWithPlans = mockTeachers.map((mt, idx) => ({
          ...mt,
          subscription_plan_id: idx % 2 === 0 ? "plan-1-sinif,plan-8-sinif" : "plan-12-sinif"
        }));

        // Filter duplicates and combine with mocks to make UI populated
        const uniqueMocks = mockTeachersWithPlans.filter(mt => !realMapped.some(rm => rm.email === mt.email));
        setTeachers([...realMapped, ...uniqueMocks]);
      } catch (err) {
        console.error("Teachers Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadTeachers();
  }, [supabase]);

  const handleAction = async (id: string, newStatus: "active" | "suspended" | "rejected") => {
    try {
      // 1. Supabase update (safe check if mock or real)
      if (!id.startsWith("t-")) {
        const { error } = await supabase
          .from('profiles')
          .update({ 
            status: newStatus,
            admin_notes: adminNote,
            is_approved: newStatus === 'active'
          })
          .eq('id', id);

        if (error) throw error;
      }

      // 2. State update
      setTeachers((prev: any[]) => prev.map(t => t.id === id ? { ...t, status: newStatus, note: adminNote } : t));
      
      setSuccessMsg(`İşlem başarıyla gerçekleştirildi: Durum -> ${
        newStatus === 'active' ? 'Onaylandı (Aktif)' : 
        newStatus === 'suspended' ? 'Askıya Alındı' : 'Reddedildi'
      }`);

      if (selectedTeacher && selectedTeacher.id === id) {
        setSelectedTeacher((prev: any) => ({ ...prev, status: newStatus, note: adminNote }));
      }

      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err: any) {
      console.error("Action error:", err);
    }
  };

  const handleRemoveRole = async (id: string) => {
    if (!confirm("Bu öğretmenin yetkilerini tamamen kaldırmak istediğinizden emin misiniz?")) return;
    try {
      if (!id.startsWith("t-")) {
        const { error } = await supabase
          .from('profiles')
          .update({ role: 'student', status: 'active', is_approved: true }) // Revoke to standard student
          .eq('id', id);

        if (error) throw error;
      }
      setTeachers((prev: any[]) => prev.filter(t => t.id !== id));
      setSelectedTeacher(null);
      setSuccessMsg("Öğretmen yetkisi başarıyla kaldırıldı ve standart hesaba çevrildi.");
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleTeacherPlan = (planId: string) => {
    setSelectedTeacherPlans((prev: string[]) => {
      const next = prev.includes(planId) 
        ? prev.filter(id => id !== planId)
        : [...prev, planId];
      return next;
    });
  };

  const handleSaveTeacherPlans = async () => {
    if (!selectedTeacher) return;
    const planStr = selectedTeacherPlans.join(',');

    try {
      if (!selectedTeacher.id.startsWith("t-")) {
        const { error } = await supabase
          .from('profiles')
          .update({ 
            subscription_plan_id: planStr
          })
          .eq('id', selectedTeacher.id);

        if (error) throw error;
      }

      setTeachers((prev: any[]) => prev.map(t => t.id === selectedTeacher.id ? { ...t, subscription_plan_id: planStr } : t));
      setSelectedTeacher((prev: any | null) => prev ? { ...prev, subscription_plan_id: planStr } : null);
      
      setSuccessMsg("Eğitmen paket yetkileri başarıyla güncellendi!");
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err: any) {
      console.error("Save teacher plans error:", err);
      alert("Yetkiler güncellenirken bir hata oluştu: " + err.message);
    }
  };

  const getTeacherCountByGrade = (gradeId: string) => {
    if (gradeId === "all") return teachers.length;
    if (gradeId === "other") {
      return teachers.filter(t => {
        const plans = (t.subscription_plan_id || "").split(",").map((p: string) => p.trim()).filter(Boolean);
        const knownPlans = ["plan-1-sinif", "plan-2-sinif", "plan-3-sinif", "plan-8-sinif", "plan-12-sinif"];
        return !plans.some((p: string) => knownPlans.includes(p));
      }).length;
    }
    return teachers.filter(t => {
      const plans = (t.subscription_plan_id || "").split(",").map((p: string) => p.trim()).filter(Boolean);
      return plans.includes(gradeId);
    }).length;
  };

  const filteredTeachers = teachers.filter(t => {
    const matchesSearch = 
      t.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.branch.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (selectedTeacherGrade !== "all") {
      const plans = (t.subscription_plan_id || "").split(",").map((p: string) => p.trim()).filter(Boolean);
      if (selectedTeacherGrade === "other") {
        const knownPlans = ["plan-1-sinif", "plan-2-sinif", "plan-3-sinif", "plan-8-sinif", "plan-12-sinif"];
        if (plans.some((p: string) => knownPlans.includes(p))) return false;
      } else {
        if (!plans.includes(selectedTeacherGrade)) return false;
      }
    }

    if (activeTab === "pending") return t.status === "pending";
    if (activeTab === "active") return t.status === "active";
    if (activeTab === "suspended") return t.status === "suspended" || t.status === "rejected";
    
    return true;
  });

  const pendingCount = teachers.filter(t => t.status === "pending").length;

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative bg-[#050505] text-slate-200">
      <TopHeader role="admin" />

      <div className="max-w-7xl mx-auto w-full p-4 md:p-8 flex flex-col gap-8 pb-32">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.3)]">
              <Users className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider">Eğitmen Yönetim Sistemi</h1>
              <p className="text-slate-400 text-sm">Öğretmen başvurularını inceleme, onaylama, askıya alma ve performans denetimi.</p>
            </div>
          </div>

          {pendingCount > 0 && (
            <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-4 py-2 rounded-xl animate-pulse">
              <AlertCircle className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-bold text-amber-400">{pendingCount} Eğitmen Onay Bekliyor</span>
            </div>
          )}
        </div>

        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl font-bold text-sm flex items-center gap-2">
            <CheckCircle className="w-5 h-5" /> {successMsg}
          </div>
        )}

        {/* Öğretmen Sınıf Kartları */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black uppercase text-indigo-400 tracking-wider">Yetkili Sınıf Kategorileri</span>
            <div className="h-[1px] flex-1 bg-gradient-to-r from-indigo-500/20 to-transparent"></div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
            
            {[
              { id: "all", name: "Tüm Sınıflar", icon: <Users className="w-5 h-5" /> },
              { id: "plan-1-sinif", name: "İlkokul 1. Sınıf", icon: <BookOpen className="w-4 h-4" /> },
              { id: "plan-2-sinif", name: "İlkokul 2. Sınıf", icon: <BookOpen className="w-4 h-4" /> },
              { id: "plan-3-sinif", name: "İlkokul 3. Sınıf", icon: <BookOpen className="w-4 h-4" /> },
              { id: "plan-8-sinif", name: "Ortaokul 8. Sınıf", icon: <Award className="w-4 h-4" /> },
              { id: "plan-12-sinif", name: "12. Sınıf & Mezun", icon: <Award className="w-4 h-4" /> },
              { id: "other", name: "Sınıfsız / Diğer", icon: <ShieldAlert className="w-4 h-4" /> }
            ].map((grade) => {
              const isSelected = selectedTeacherGrade === grade.id;
              const count = getTeacherCountByGrade(grade.id);
              return (
                <div 
                  key={grade.id}
                  onClick={() => setSelectedTeacherGrade(grade.id)}
                  className={`group p-4 rounded-2xl border transition-all duration-300 flex flex-col justify-between gap-4 cursor-pointer relative overflow-hidden ${
                    isSelected 
                      ? "bg-indigo-500/5 border-indigo-500/40 shadow-[0_0_20px_rgba(99,102,241,0.15)] text-white" 
                      : "bg-slate-900/50 border-white/5 text-slate-400 hover:border-slate-800 hover:bg-slate-900"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${isSelected ? "bg-indigo-500/20 text-indigo-400" : "bg-slate-950 text-slate-500 group-hover:text-slate-350"}`}>
                      {grade.icon}
                    </div>
                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(99,102,241,0.8)]"></span>
                    )}
                  </div>
                  <div>
                    <span className={`text-xs font-bold block truncate transition-colors ${isSelected ? "text-white" : "text-slate-300 group-hover:text-white"}`} title={grade.name}>{grade.name}</span>
                    <span className="text-[10px] text-slate-500 font-mono mt-0.5 block">{count} Öğretmen</span>
                  </div>
                </div>
              );
            })}

          </div>
        </div>

        {/* Search & Tabs */}
        <div className="bg-slate-900 border border-white/5 rounded-2xl p-4 flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:w-96">
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="İsim, e-posta veya branş ara..." 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <Search className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
          </div>

          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 overflow-x-auto w-full md:w-auto">
            <button 
              onClick={() => setActiveTab("pending")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${activeTab === "pending" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-slate-400 hover:text-slate-200"}`}
            >
              Onay Bekleyenler ({pendingCount})
            </button>
            <button 
              onClick={() => setActiveTab("active")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${activeTab === "active" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-slate-400 hover:text-slate-200"}`}
            >
              Aktif Öğretmenler
            </button>
            <button 
              onClick={() => setActiveTab("suspended")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${activeTab === "suspended" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-slate-400 hover:text-slate-200"}`}
            >
              Askıya Alınan / Reddedilen
            </button>
            <button 
              onClick={() => setActiveTab("all")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${activeTab === "all" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-slate-400 hover:text-slate-200"}`}
            >
              Tümü
            </button>
          </div>
        </div>

        {/* Primary View Grid (Table and Sidebar Details Panel) */}
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          
          {/* Teachers List Table */}
          <div className="flex-1 bg-slate-900 border border-white/5 rounded-3xl overflow-hidden shadow-2xl w-full">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
                <span className="font-semibold text-sm">Öğretmen listesi yükleniyor...</span>
              </div>
            ) : filteredTeachers.length === 0 ? (
              <div className="text-center py-16 text-slate-500 font-bold text-sm">
                Filtreye uygun eğitmen kaydı bulunamadı.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[700px]">
                  <thead>
                    <tr className="bg-slate-950 border-b border-white/5">
                      <th className="p-4 text-xs font-black text-slate-500 uppercase tracking-widest">Eğitmen Bilgileri</th>
                      <th className="p-4 text-xs font-black text-slate-500 uppercase tracking-widest">Branş</th>
                      <th className="p-4 text-xs font-black text-slate-500 uppercase tracking-widest">Kurs / Canlı Ders</th>
                      <th className="p-4 text-xs font-black text-slate-500 uppercase tracking-widest">Öğrenci Sayısı</th>
                      <th className="p-4 text-xs font-black text-slate-500 uppercase tracking-widest">Durum</th>
                      <th className="p-4 text-right">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredTeachers.map((teacher) => (
                      <tr 
                        key={teacher.id} 
                        className={`hover:bg-slate-800/40 cursor-pointer transition-colors ${selectedTeacher?.id === teacher.id ? 'bg-indigo-500/5' : ''}`}
                        onClick={() => {
                          setSelectedTeacher(teacher);
                          setAdminNote(teacher.note || "");
                        }}
                      >
                        <td className="p-4">
                          <div className="flex flex-col">
                            <span className="font-bold text-white text-sm">{teacher.full_name}</span>
                            <span className="text-xs text-slate-500 mt-0.5">{teacher.email}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="text-xs font-bold bg-indigo-500/10 text-indigo-400 px-2.5 py-1 rounded-md border border-indigo-500/20">
                            {teacher.branch}
                          </span>
                        </td>
                        <td className="p-4 text-sm font-semibold text-slate-300">
                          {teacher.coursesCount} Kurs / {teacher.liveLessonsCount} Ders
                        </td>
                        <td className="p-4 font-mono text-sm font-bold text-slate-400">
                          {teacher.studentsCount} Öğrenci
                        </td>
                        <td className="p-4">
                          {teacher.status === "active" ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                              <CheckCircle className="w-3.5 h-3.5" /> AKTİF
                            </span>
                          ) : teacher.status === "pending" ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 animate-pulse">
                              <AlertCircle className="w-3.5 h-3.5" /> BEKLEMEDE
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">
                              <Ban className="w-3.5 h-3.5" /> ASKIYA ALINDI
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <button 
                            onClick={() => {
                              setSelectedTeacher(teacher);
                              setAdminNote(teacher.note || "");
                            }}
                            className="text-xs bg-slate-800 hover:bg-slate-700 text-white font-bold px-3 py-1.5 rounded-lg border border-white/5 transition-colors"
                          >
                            Detayları İncele →
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Right Detailed Drawer Panel */}
          {selectedTeacher && (
            <div className="w-full lg:w-[420px] bg-slate-900 border border-white/5 rounded-3xl p-6 shadow-2xl flex flex-col gap-6 animate-in slide-in-from-right duration-300">
              
              {/* Header Info */}
              <div className="flex justify-between items-start border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-base font-bold text-white uppercase">{selectedTeacher.full_name}</h3>
                  <span className="text-xs text-indigo-400 font-bold">{selectedTeacher.branch} Öğretmeni</span>
                </div>
                <button 
                  onClick={() => setSelectedTeacher(null)}
                  className="p-1.5 bg-slate-950 border border-slate-800 text-slate-500 hover:text-white rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Bio & Stats */}
              <div className="flex flex-col gap-4">
                <div>
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Eğitmen Biyografisi</span>
                  <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/40 p-3 rounded-xl border border-slate-950">{selectedTeacher.bio}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-950">
                    <span className="block text-[9px] text-slate-500 font-bold uppercase">Deneyim</span>
                    <span className="text-xs font-bold text-white block mt-1">{selectedTeacher.experience}</span>
                  </div>
                  <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-950">
                    <span className="block text-[9px] text-slate-500 font-bold uppercase">Değerlendirme</span>
                    <span className="text-xs font-bold text-amber-400 flex items-center gap-1 mt-1">
                      <Star className="w-3.5 h-3.5 fill-amber-400" /> {selectedTeacher.rating}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">İletişim & Belgeler</span>
                  <div className="flex flex-col gap-1.5 text-xs text-slate-400">
                    <span className="flex items-center gap-2"><Mail className="w-3.5 h-3.5" /> {selectedTeacher.email}</span>
                    <span className="flex items-center gap-2"><Phone className="w-3.5 h-3.5" /> {selectedTeacher.phone}</span>
                    <a href={selectedTeacher.cvUrl} className="flex items-center gap-2 text-indigo-400 hover:underline mt-1 font-bold">
                      <FileText className="w-3.5 h-3.5" /> Özgeçmiş (CV) & Diplomayı Görüntüle <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                {selectedTeacher.note && (
                  <div className="bg-indigo-950/20 border border-indigo-900/30 p-3 rounded-xl">
                    <span className="block text-[9px] text-indigo-400 font-black uppercase">Yönetici Notu</span>
                    <p className="text-xs text-slate-300 mt-1">{selectedTeacher.note}</p>
                  </div>
                )}
              </div>

              {/* Teacher Package Authorization Section (Premium Admin Control) */}
              <div className="flex flex-col gap-3.5 border-t border-slate-800 pt-4">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Eğitmen Sınıf Paket Yetkileri</span>
                
                <div className="bg-slate-950/60 border border-slate-850 rounded-2xl p-4 flex flex-col gap-2.5">
                  {[
                    { id: "plan-1-sinif", name: "1. Sınıf Paket Aboneliği" },
                    { id: "plan-2-sinif", name: "2. Sınıf Paket Aboneliği" },
                    { id: "plan-3-sinif", name: "3. Sınıf Paket Aboneliği" },
                    { id: "plan-8-sinif", name: "8. Sınıf LGS Hazırlık Paketi" },
                    { id: "plan-12-sinif", name: "12. Sınıf YKS Hazırlık Paketi" }
                  ].map((plan) => {
                    const isChecked = selectedTeacherPlans.includes(plan.id);
                    return (
                      <div 
                        key={plan.id} 
                        onClick={() => handleToggleTeacherPlan(plan.id)}
                        className={`flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer select-none ${
                          isChecked 
                            ? "bg-indigo-500/5 border-indigo-500/20 text-white" 
                            : "bg-slate-900/10 border-transparent hover:border-slate-850 text-slate-400 hover:text-slate-350"
                        }`}
                      >
                        <span className="text-xs font-semibold">{plan.name}</span>
                        <input 
                          type="checkbox"
                          checked={isChecked}
                          readOnly
                          className="w-4 h-4 accent-indigo-500 rounded border-slate-850 bg-slate-950 cursor-pointer"
                        />
                      </div>
                    );
                  })}
                </div>

                <button 
                  onClick={handleSaveTeacherPlans}
                  className="w-full bg-indigo-600 hover:bg-indigo-550 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors shadow-md shadow-indigo-600/10"
                >
                  <Award className="w-3.5 h-3.5" /> Yetkileri Kaydet ve Güncelle
                </button>
              </div>

              {/* Admin Note Form */}
              <div className="flex flex-col gap-2 border-t border-slate-800 pt-4">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Yönetici İnceleme Notu Ekle</label>
                <textarea 
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Başvuru veya askı süreci için buraya not bırakın..." 
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 h-16 resize-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-2">
                {selectedTeacher.status === "pending" ? (
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => handleAction(selectedTeacher.id, "active")}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors border border-emerald-500/20 shadow-lg shadow-emerald-600/10"
                    >
                      <Check className="w-4 h-4" /> Başvuruyu Onayla
                    </button>
                    <button 
                      onClick={() => handleAction(selectedTeacher.id, "rejected")}
                      className="bg-red-600 hover:bg-red-500 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors border border-red-500/20"
                    >
                      <X className="w-4 h-4" /> Başvuruyu Reddet
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {selectedTeacher.status === "active" ? (
                      <button 
                        onClick={() => handleAction(selectedTeacher.id, "suspended")}
                        className="bg-amber-600/20 hover:bg-amber-600/30 text-amber-400 font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors border border-amber-500/30"
                      >
                        <Ban className="w-4 h-4" /> Hesabı Askıya Al
                      </button>
                    ) : (
                      <button 
                        onClick={() => handleAction(selectedTeacher.id, "active")}
                        className="bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors border border-emerald-500/30"
                      >
                        <Check className="w-4 h-4" /> Askıyı Kaldır (Aktifleştir)
                      </button>
                    )}

                    <button 
                      onClick={() => handleRemoveRole(selectedTeacher.id)}
                      className="bg-rose-950/20 hover:bg-rose-950/40 text-rose-400 font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors border border-rose-500/30"
                    >
                      <Trash2 className="w-4 h-4" /> Öğretmen Yetkisini Kaldır
                    </button>
                  </div>
                )}
              </div>

            </div>
          )}

        </div>

      </div>
    </main>
  );
}
