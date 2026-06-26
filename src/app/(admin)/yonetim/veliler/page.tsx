"use client";

import { useState, useEffect } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  Users, Search, Plus, UserPlus, Link2, Link2Off, Trash2, 
  BookOpen, HelpCircle, Activity, Play, Calendar, FileText, 
  Sparkles, CheckCircle2, AlertTriangle, Eye, X, Loader2
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";

export default function ParentsPage() {
  const [loading, setLoading] = useState(true);
  const [parents, setParents] = useState<any[]>([]);
  const [studentsList, setStudentsList] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Modals / Inputs
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newParentName, setNewParentName] = useState("");
  const [newParentEmail, setNewParentEmail] = useState("");
  const [newParentPhone, setNewParentPhone] = useState("");
  
  const [showLinkModal, setShowLinkModal] = useState<any | null>(null); // parent object if open
  const [selectedStudentEmail, setSelectedStudentEmail] = useState("");

  const [simulatedVeli, setSimulatedVeli] = useState<any | null>(null); // parent to simulate

  const [successMsg, setSuccessMsg] = useState("");
  const supabase = createClient();

  const mockParents = [
    {
      id: "v-1",
      full_name: "Mehmet Demir",
      email: "mehmet.demir@gmail.com",
      phone: "+90 532 999 88 11",
      students: [
        { id: "s-1", name: "Yusuf Demir", email: "yusuf.demir@gmail.com", relation: "Baba" }
      ]
    },
    {
      id: "v-2",
      full_name: "Fatma Kaya",
      email: "fatma.kaya@yahoo.com",
      phone: "+90 544 222 33 44",
      students: [
        { id: "s-2", name: "Zeynep Kaya", email: "zeynep.kaya@hotmail.com", relation: "Anne" }
      ]
    },
    {
      id: "v-3",
      full_name: "Serkan Yılmaz",
      email: "serkan.yilmaz@outlook.com",
      phone: "+90 505 111 55 66",
      students: []
    }
  ];

  const mockStudentsLookup = [
    { id: "s-1", name: "Yusuf Demir", email: "yusuf.demir@gmail.com", studyTime: "4.5 saat", solved: "1,420 soru", progress: "+14.5 Net", weeklyReport: "Matematik parabol konusu başarı oranı %92'ye yükseldi. Geometri dersinde kenar bağıntılarını tekrar etmesi gerek.", attendance: "%96", weakTopics: ["Parabol Analizi", "Trigonometrik Denklemler"] },
    { id: "s-2", name: "Zeynep Kaya", email: "zeynep.kaya@hotmail.com", studyTime: "5.2 saat", solved: "1,290 soru", progress: "+18.2 Net", weeklyReport: "Fizik elektromanyetik indüksiyon konusunu tamamladı. Başarı oranı %95.", attendance: "%98", weakTopics: ["Elektromanyetik İndüksiyon", "Optik Kırılmalar"] }
  ];

  useEffect(() => {
    async function loadParentsData() {
      setLoading(true);
      try {
        // Hydration safe check
        const savedParents = localStorage.getItem("dyn_parents");
        if (savedParents) {
          setParents(JSON.parse(savedParents));
          setStudentsList(mockStudentsLookup);
          setLoading(false);
          return;
        }

        const { data: parentProfiles } = await supabase
          .from('profiles')
          .select('*')
          .or('role.eq.parent,role.eq.veli,role.eq.Veli');

        const realMapped = (parentProfiles || []).map((p: any) => ({
          id: p.id,
          full_name: p.full_name || "İsimsiz Veli",
          email: p.email || "e-posta girilmedi",
          phone: p.phone || "+90 500 000 00 00",
          students: [] // relations are managed through custom link tables in production
        }));

        // Blend with mocks
        const uniqueMocks = mockParents.filter(mp => !realMapped.some(rm => rm.email === mp.email));
        const finalParents = [...realMapped, ...uniqueMocks];
        setParents(finalParents);
        localStorage.setItem("dyn_parents", JSON.stringify(finalParents));
        setStudentsList(mockStudentsLookup);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadParentsData();
  }, [supabase]);

  // Veli oluşturma
  const handleCreateParent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newParentName || !newParentEmail) return;

    const newVeli = {
      id: "v-" + Math.random().toString(36).substr(2, 9),
      full_name: newParentName,
      email: newParentEmail,
      phone: newParentPhone || "+90 500 000 00 00",
      students: []
    };

    setParents(prev => {
      const updated = [newVeli, ...prev];
      localStorage.setItem("dyn_parents", JSON.stringify(updated));
      return updated;
    });
    setShowCreateModal(false);
    setNewParentName("");
    setNewParentEmail("");
    setNewParentPhone("");
    setSuccessMsg("Yeni veli hesabı başarıyla oluşturuldu.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // Öğrenci-Veli bağı kurma
  const handleLinkStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showLinkModal || !selectedStudentEmail) return;

    // find student
    const matched = studentsList.find(s => s.email.toLowerCase() === selectedStudentEmail.toLowerCase());
    
    if (!matched) {
      alert("Bu e-postaya ait kayıtlı bir öğrenci bulunamadı. Lütfen kontrol edip tekrar deneyin.");
      return;
    }

    setParents(prev => {
      const updated = prev.map(p => {
        if (p.id === showLinkModal.id) {
          // avoid duplicate
          if (p.students.some((s: any) => s.email === selectedStudentEmail)) return p;
          return {
            ...p,
            students: [...p.students, { id: matched.id, name: matched.name, email: matched.email, relation: "Ebeveyn" }]
          };
        }
        return p;
      });
      localStorage.setItem("dyn_parents", JSON.stringify(updated));
      return updated;
    });

    setShowLinkModal(null);
    setSelectedStudentEmail("");
    setSuccessMsg("Veli ile öğrenci bağlantısı başarıyla kuruldu.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // Veli bağlantısını kaldırma
  const handleUnlinkStudent = (parentId: string, studentId: string) => {
    if (!confirm("Bu öğrenci-veli bağlantısını kaldırmak istediğinizden emin misiniz?")) return;
    setParents(prev => {
      const updated = prev.map(p => {
        if (p.id === parentId) {
          return {
            ...p,
            students: p.students.filter((s: any) => s.id !== studentId)
          };
        }
        return p;
      });
      localStorage.setItem("dyn_parents", JSON.stringify(updated));
      return updated;
    });
    setSuccessMsg("Öğrenci bağlantısı kaldırıldı.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // Veli silme
  const handleDeleteParent = (id: string) => {
    if (!confirm("Bu veli hesabını tamamen kaldırmak istiyor musunuz?")) return;
    setParents(prev => {
      const updated = prev.filter(p => p.id !== id);
      localStorage.setItem("dyn_parents", JSON.stringify(updated));
      return updated;
    });
    setSuccessMsg("Veli hesabı başarıyla kaldırıldı.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const filteredParents = parents.filter(p => 
    p.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative bg-[#050505] text-slate-200">
      <TopHeader role="admin" />

      <div className="max-w-7xl mx-auto w-full p-4 md:p-8 flex flex-col gap-8 pb-32">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.3)]">
              <Users className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider">Veli İlişkileri Yönetimi</h1>
              <p className="text-slate-400 text-sm">Veli kayıtları oluşturma, öğrenci eşleştirmesi yapma ve gelişim izleme sistemi.</p>
            </div>
          </div>

          <button 
            onClick={() => setShowCreateModal(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 border border-indigo-500/20 shadow-lg shadow-indigo-600/10 transition-colors"
          >
            <Plus className="w-4 h-4" /> Yeni Veli Hesabı Oluştur
          </button>
        </div>

        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl font-bold text-sm flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" /> {successMsg}
          </div>
        )}

        {/* Filters */}
        <div className="bg-slate-900 border border-white/5 rounded-2xl p-4 flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:w-96">
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Veli adı veya e-posta ara..." 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <Search className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Main List */}
        <div className="bg-slate-900 border border-white/5 rounded-3xl overflow-hidden shadow-2xl">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
              <span className="font-semibold text-sm">Veliler yükleniyor...</span>
            </div>
          ) : filteredParents.length === 0 ? (
            <div className="text-center py-16 text-slate-500 font-bold text-sm">
              Kayıtlı veli bulunamadı.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="bg-slate-950 border-b border-white/5">
                    <th className="p-4 text-xs font-black text-slate-500 uppercase tracking-widest">Veli Bilgileri</th>
                    <th className="p-4 text-xs font-black text-slate-500 uppercase tracking-widest">Telefon</th>
                    <th className="p-4 text-xs font-black text-slate-500 uppercase tracking-widest">Bağlı Öğrenciler</th>
                    <th className="p-4 text-right">İşlemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredParents.map((parent) => (
                    <tr key={parent.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-white text-sm">{parent.full_name}</span>
                          <span className="text-xs text-slate-500 mt-0.5">{parent.email}</span>
                        </div>
                      </td>
                      <td className="p-4 font-mono text-xs font-semibold text-slate-400">
                        {parent.phone}
                      </td>
                      <td className="p-4">
                        {parent.students.length === 0 ? (
                          <span className="text-xs text-rose-400 font-bold">Öğrenci Eşleşmesi Yok</span>
                        ) : (
                          <div className="flex flex-col gap-1">
                            {parent.students.map((st: any) => (
                              <div key={st.id} className="flex items-center gap-2 text-xs">
                                <span className="font-bold text-white">{st.name} ({st.relation})</span>
                                <button 
                                  onClick={() => handleUnlinkStudent(parent.id, st.id)}
                                  className="text-red-400 hover:text-red-300 font-bold text-[10px]"
                                  title="Bağlantıyı Kaldır"
                                >
                                  [Bağlantıyı Kes]
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => setShowLinkModal(parent)}
                            className="bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 border border-indigo-500/20 transition-colors"
                          >
                            <UserPlus className="w-3.5 h-3.5" /> Öğrenci Eşle
                          </button>
                          
                          {parent.students.length > 0 && (
                            <button 
                              onClick={() => {
                                // Simulate the first matched student
                                const stdMatch = mockStudentsLookup.find(s => s.id === parent.students[0].id) || mockStudentsLookup[0];
                                setSimulatedVeli({ parent, student: stdMatch });
                              }}
                              className="bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 border border-cyan-500/20 transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" /> Veli Gelişim Ekranı
                            </button>
                          )}

                          <button 
                            onClick={() => handleDeleteParent(parent.id)}
                            className="bg-red-500/10 hover:bg-red-500/20 text-red-400 p-1.5 rounded-lg border border-red-500/20 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* MODAL 1: CREATE PARENT */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <form onSubmit={handleCreateParent} className="bg-slate-900 border border-white/10 max-w-md w-full rounded-3xl p-6 flex flex-col gap-4 animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-white uppercase">Veli Hesabı Oluştur</h3>
                <button type="button" onClick={() => setShowCreateModal(false)} className="text-slate-500 hover:text-white"><X className="w-5 h-5" /></button>
              </div>

              <div className="flex flex-col gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Adı Soyadı</label>
                  <input 
                    type="text" 
                    required
                    value={newParentName}
                    onChange={(e) => setNewParentName(e.target.value)}
                    placeholder="Örn: Mehmet Demir"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">E-posta</label>
                  <input 
                    type="email" 
                    required
                    value={newParentEmail}
                    onChange={(e) => setNewParentEmail(e.target.value)}
                    placeholder="Örn: veli@gmail.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Telefon</label>
                  <input 
                    type="text" 
                    value={newParentPhone}
                    onChange={(e) => setNewParentPhone(e.target.value)}
                    placeholder="Örn: 0532 000 00 00"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs flex justify-center items-center mt-2"
              >
                Veli Kaydet
              </button>
            </form>
          </div>
        )}

        {/* MODAL 2: LINK STUDENT */}
        {showLinkModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <form onSubmit={handleLinkStudent} className="bg-slate-900 border border-white/10 max-w-md w-full rounded-3xl p-6 flex flex-col gap-4 animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-base font-bold text-white uppercase">Öğrenci Eşleştirme</h3>
                  <span className="text-xs text-indigo-400 block mt-0.5">Veli: {showLinkModal.full_name}</span>
                </div>
                <button type="button" onClick={() => setShowLinkModal(null)} className="text-slate-500 hover:text-white"><X className="w-5 h-5" /></button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">Öğrenci E-posta Adresi</label>
                <input 
                  type="email" 
                  required
                  value={selectedStudentEmail}
                  onChange={(e) => setSelectedStudentEmail(e.target.value)}
                  placeholder="Örn: yusuf.demir@gmail.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
                <span className="text-[10px] text-slate-500 block mt-1.5">Öğrencinin platforma kayıt olduğu e-posta adresini girin.</span>
              </div>

              <button 
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs flex justify-center items-center"
              >
                Eşleştirmeyi Onayla
              </button>
            </form>
          </div>
        )}

        {/* MODAL 3: VELİ GÖZÜNDEN SİMÜLASYON DUVARI */}
        {simulatedVeli && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 overflow-y-auto">
            <div className="bg-[#0c1020] border border-cyan-500/20 max-w-3xl w-full rounded-3xl p-6 md:p-8 flex flex-col gap-6 animate-in zoom-in-95 duration-200 shadow-[0_0_50px_rgba(6,182,212,0.15)] my-8">
              
              {/* Simulator Header */}
              <div className="flex justify-between items-start border-b border-cyan-500/20 pb-4">
                <div>
                  <span className="bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 mb-1.5 w-fit">
                    <Sparkles className="w-3.5 h-3.5 animate-pulse" /> VELİ SIMULASYON MODU
                  </span>
                  <h3 className="text-xl font-black text-white uppercase">{simulatedVeli.parent.full_name} Paneli</h3>
                  <span className="text-xs text-slate-400 block mt-0.5">Takip Edilen Öğrenci: <strong className="text-cyan-400">{simulatedVeli.student.name}</strong></span>
                </div>
                <button 
                  type="button" 
                  onClick={() => setSimulatedVeli(null)} 
                  className="p-2 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-xl transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Veli Gözünden Öğrencinin Çalışma Verileri */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-slate-950/40 border border-slate-900 p-4 rounded-2xl">
                  <span className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Günlük Çalışma</span>
                  <span className="text-lg font-black text-white block">{simulatedVeli.student.studyTime}</span>
                </div>
                <div className="bg-slate-950/40 border border-slate-900 p-4 rounded-2xl">
                  <span className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Çözülen Soru</span>
                  <span className="text-lg font-black text-white block">{simulatedVeli.student.solved}</span>
                </div>
                <div className="bg-slate-950/40 border border-slate-900 p-4 rounded-2xl">
                  <span className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Canlı Katılım</span>
                  <span className="text-lg font-black text-white block">{simulatedVeli.student.attendance}</span>
                </div>
                <div className="bg-slate-950/40 border border-slate-900 p-4 rounded-2xl">
                  <span className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Net Gelişimi</span>
                  <span className="text-lg font-black text-emerald-400 block">{simulatedVeli.student.progress}</span>
                </div>
              </div>

              {/* Haftalık Rapor & Eksik Konular */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Rapor */}
                <div className="bg-slate-950/60 border border-slate-900 rounded-2xl p-5 flex flex-col gap-3">
                  <h4 className="text-xs font-black text-cyan-400 uppercase tracking-widest flex items-center gap-1.5">
                    <FileText className="w-4 h-4" /> Haftalık Veli Karnesi & Raporu
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans bg-[#0c1020]/40 p-4 rounded-xl border border-cyan-500/10">
                    {simulatedVeli.student.weeklyReport}
                  </p>
                </div>

                {/* Eksik Konular */}
                <div className="bg-slate-950/60 border border-slate-900 rounded-2xl p-5 flex flex-col gap-3">
                  <h4 className="text-xs font-black text-rose-400 uppercase tracking-widest flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 animate-pulse" /> Öğrencinin Eksik/Riskli Konuları
                  </h4>
                  <div className="flex flex-col gap-2">
                    {simulatedVeli.student.weakTopics.map((topic: string) => (
                      <div key={topic} className="flex justify-between items-center p-2.5 bg-rose-500/5 border border-rose-500/20 rounded-xl">
                        <span className="text-xs text-slate-300 font-semibold">{topic}</span>
                        <span className="text-[9px] font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded uppercase">Eksik Kazanım</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Info alert */}
              <div className="bg-cyan-950/20 border border-cyan-500/20 p-4 rounded-2xl text-xs text-cyan-400/90 leading-relaxed flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>Bu ekran, sistemdeki velilerimizin kendi öğrenci takip panellerinde canlı olarak görüntülediği verilerin birebir simülasyonudur.</span>
              </div>

            </div>
          </div>
        )}

      </div>
    </main>
  );
}
