


"use client";

import { useState, useEffect } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  Sparkles, 
  Layers, 
  Plus, 
  Edit3, 
  ToggleLeft, 
  ToggleRight, 
  CheckCircle2, 
  DollarSign, 
  Users, 
  FileText, 
  UserCheck, 
  X,
  CreditCard,
  Zap,
  BookOpen,
  Trash2
} from "lucide-react";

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
  entitlements?: string[];
  allowed_grades?: string[];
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
    features: ["Tüm TYT Konuları", "10,000+ Soru Çözümü", "Yapay Zeka Çalışma Programı", "Haftalık TYT Denemeleri"],
    entitlements: ["video", "pdf", "quiz"],
    allowed_grades: ["İlkokul 1. Sınıf", "İlkokul 2. Sınıf"]
  },
  {
    id: "plan-ayt",
    name: "AYT Uzmanlık Paketi",
    price: 599,
    period: "Aylık",
    status: "active",
    subscribers: 980,
    description: "İleri düzey AYT dersleri, özel alan denemeleri ve detaylı rehberlik videoları.",
    features: ["Sayısal/Sözel/EA AYT Konuları", "Gelişmiş Soru Çözümleri", "Konu Analiz Raporları", "Canlı Soru Çözüm Odaları"],
    entitlements: ["video", "pdf", "quiz", "homework"],
    allowed_grades: ["İlkokul 3. Sınıf", "İlkokul 4. Sınıf"]
  },
  {
    id: "plan-vip",
    name: "VIP Birebir Koçluk",
    price: 2499,
    period: "Aylık",
    status: "active",
    subscribers: 155,
    description: "Haftalık canlı 1-1 rehber öğretmen görüşmeleri ve kişiye özel günlük takip planları.",
    features: ["Haftalık 1-1 Canlı Görüşme", "Özel Veli Bilgilendirme Portalı", "7/24 Rehberlik Desteği", "Özel Çözüm Kampları"],
    entitlements: ["video", "pdf", "quiz", "homework", "live_lesson", "coaching", "club"],
    allowed_grades: ["İlkokul 1. Sınıf", "İlkokul 2. Sınıf", "İlkokul 3. Sınıf", "İlkokul 4. Sınıf"]
  },
  {
    id: "plan-camp",
    name: "Canlı Soru Çözüm Kampı",
    price: 799,
    period: "Tek Seferlik",
    status: "active",
    subscribers: 410,
    description: "Sınav öncesi hızlandırılmış canlı konu tekrarları ve soru çözüm kampları.",
    features: ["50 Saat Canlı Yayın", "Geçmiş Yayın Kayıtları", "Kamp Özel PDF Dökümanları", "Öğretmen Soru-Cevap Grubu"],
    entitlements: ["video", "pdf", "live_lesson"],
    allowed_grades: ["İlkokul 1. Sınıf", "İlkokul 2. Sınıf"]
  },
  {
    id: "plan-premium",
    name: "Premium Sınırsız Sistem",
    price: 4999,
    period: "Yıllık",
    status: "active",
    subscribers: 630,
    description: "Platformdaki tüm kurslar, sınavlar, canlı kamplar ve soru bankalarına sınırsız erişim.",
    features: ["Tüm Kurs & Kamplara Erişim", "Tüm Canlı Ders & Replayler", "Sınırsız Soru Bankası & AI Çözüm", "VIP Rehberlik Desteği"],
    entitlements: ["video", "pdf", "quiz", "homework", "live_lesson", "coaching", "club"],
    allowed_grades: ["İlkokul 1. Sınıf", "İlkokul 2. Sınıf", "İlkokul 3. Sınıf", "İlkokul 4. Sınıf"]
  }
];

export default function AboneliklerPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isManualAssignOpen, setIsManualAssignOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  
  // Form states
  const [planName, setPlanName] = useState("");
  const [planPrice, setPlanPrice] = useState("");
  const [planPeriod, setPlanPeriod] = useState<"Aylık" | "Yıllık" | "Tek Seferlik">("Aylık");
  const [planDesc, setPlanDesc] = useState("");
  const [planFeatures, setPlanFeatures] = useState("");
  const [planEntitlements, setPlanEntitlements] = useState<string[]>([]);
  const [planAllowedGrades, setPlanAllowedGrades] = useState<string[]>([]);
  const [gradePool, setGradePool] = useState<string[]>([
    "İlkokul 1. Sınıf",
    "İlkokul 2. Sınıf",
    "İlkokul 3. Sınıf",
    "İlkokul 4. Sınıf"
  ]);
  const [newGradeInput, setNewGradeInput] = useState("");

  // Manual Assign states
  const [studentEmail, setStudentEmail] = useState("");
  const [assignedPlanId, setAssignedPlanId] = useState("plan-tyt");
  const [assignDuration, setAssignDuration] = useState("30");

  const [toast, setToast] = useState<{ message: string; type: "success" | "info" } | null>(null);

  const supabase = createClient();

  const showToast = (message: string, type: "success" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    async function loadPlans() {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from("subscription_plans")
          .select("*")
          .order("created_at", { ascending: true });

        if (data && data.length > 0) {
          const normalizeGradesArray = (grades: string[]) => {
            if (!grades) return [];
            const map: Record<string, string> = {
              "1. Sınıf": "İlkokul 1. Sınıf",
              "2. Sınıf": "İlkokul 2. Sınıf",
              "3. Sınıf": "İlkokul 3. Sınıf",
              "4. Sınıf": "İlkokul 4. Sınıf",
              "5. Sınıf": "Ortaokul 5. Sınıf",
              "6. Sınıf": "Ortaokul 6. Sınıf",
              "7. Sınıf": "Ortaokul 7. Sınıf",
              "8. Sınıf": "Ortaokul 8. Sınıf"
            };
            return Array.from(new Set(grades.map(g => map[g] || g)));
          };

          const mapped = data.map((d: any) => {
            const normalizedGrades = normalizeGradesArray(d.allowed_grades || []);
            const hasChanged = JSON.stringify(normalizedGrades.sort()) !== JSON.stringify((d.allowed_grades || []).sort());
            if (hasChanged) {
              supabase
                .from("subscription_plans")
                .update({ allowed_grades: normalizedGrades })
                .eq("id", d.id)
                .then(({ error }) => {
                  if (error) console.error("Error updating allowed_grades:", error);
                });
            }

            return {
              id: d.id,
              name: d.name,
              price: Number(d.price),
              period: d.period,
              status: d.status,
              subscribers: d.subscribers || 0,
              description: d.description || "",
              features: d.features || [],
              entitlements: d.entitlements || [],
              allowed_grades: normalizedGrades
            };
          });
          setPlans(mapped);
          if (mapped.length > 0) {
            setAssignedPlanId(mapped[0].id);
          }

          // Öğrenci profillerindeki eski sınıf tanımlarını da arka planda güncelle
          const normalizeProfiles = async () => {
            const map: Record<string, string> = {
              "1. Sınıf": "İlkokul 1. Sınıf",
              "2. Sınıf": "İlkokul 2. Sınıf",
              "3. Sınıf": "İlkokul 3. Sınıf",
              "4. Sınıf": "İlkokul 4. Sınıf",
              "5. Sınıf": "Ortaokul 5. Sınıf",
              "6. Sınıf": "Ortaokul 6. Sınıf",
              "7. Sınıf": "Ortaokul 7. Sınıf",
              "8. Sınıf": "Ortaokul 8. Sınıf"
            };
            try {
              for (const [oldGrade, newGrade] of Object.entries(map)) {
                await supabase
                  .from("profiles")
                  .update({ grade: newGrade })
                  .eq("grade", oldGrade);
              }
            } catch (err) {
              console.error("Profiles normalization error:", err);
            }
          };
          normalizeProfiles();

          // Havuzu dinamik sınıflarla doldur
          const allGrades = new Set<string>([
            "İlkokul 1. Sınıf",
            "İlkokul 2. Sınıf",
            "İlkokul 3. Sınıf",
            "İlkokul 4. Sınıf"
          ]);
          mapped.forEach((p: any) => {
            if (p.allowed_grades) {
              p.allowed_grades.forEach((g: string) => allGrades.add(g));
            }
          });
          setGradePool(Array.from(allGrades));
        } else {
          setPlans(DEFAULT_PLANS);
          if (DEFAULT_PLANS.length > 0) {
            setAssignedPlanId(DEFAULT_PLANS[0].id);
          }
          // Try to seed the plans to the db
          try {
            await supabase.from("subscription_plans").insert(
              DEFAULT_PLANS.map(p => ({
                id: p.id,
                name: p.name,
                price: p.price,
                period: p.period,
                status: p.status,
                description: p.description,
                features: p.features,
                subscribers: p.subscribers,
                entitlements: p.entitlements,
                allowed_grades: p.allowed_grades
              }))
            );
          } catch (e) {
            console.log("Could not seed default plans:", e);
          }
        }
      } catch (err) {
        console.error("Error loading plans from database:", err);
        setPlans(DEFAULT_PLANS);
      } finally {
        setLoading(false);
      }
    }
    loadPlans();
  }, [supabase]);

  const handleDeletePlan = async (id: string, name: string) => {
    if (!confirm(`"${name}" paketini silmek istediğinize emin misiniz?`)) return;

    // Optimistic UI Update
    setPlans(prev => prev.filter(p => p.id !== id));
    showToast(`"${name}" paketi silindi.`, "success");

    try {
      const { error } = await supabase
        .from("subscription_plans")
        .delete()
        .eq("id", id);

      if (error) {
        showToast(`Silme Hatası: ${error.message} (Yönetici yetkisi gerekiyor)`, "info");
        console.error("Error deleting plan:", error);
        // Reload plans from DB to sync UI if delete failed
        const { data } = await supabase
          .from("subscription_plans")
          .select("*")
          .order("created_at", { ascending: true });
        if (data) {
          setPlans(data.map((d: any) => ({
            id: d.id,
            name: d.name,
            price: Number(d.price),
            period: d.period,
            status: d.status,
            subscribers: d.subscribers || 0,
            description: d.description || "",
            features: d.features || [],
            entitlements: d.entitlements || [],
            allowed_grades: d.allowed_grades || []
          })));
        }
      }
    } catch (err) {
      console.error("Error deleting plan:", err);
    }
  };

  const handleToggleStatus = async (id: string, name: string) => {
    const target = plans.find(p => p.id === id);
    if (!target) return;
    const nextStatus = target.status === "active" ? "inactive" : "active";

    // Optimistic UI Update
    setPlans(prev => prev.map(p => p.id === id ? { ...p, status: nextStatus } : p));
    showToast(`Plan Durumu Güncellendi: ${name} planı artık ${nextStatus === "active" ? "Aktif" : "Pasif"}.`, "info");

    try {
      const { error } = await supabase
        .from("subscription_plans")
        .update({ status: nextStatus })
        .eq("id", id);

      if (error) {
        showToast(`Durum Değiştirme Hatası: ${error.message} (Yönetici yetkisi gerekiyor)`, "info");
        console.error("Error toggling plan status:", error.message, error.details, error.code);
        // Rollback state
        setPlans(prev => prev.map(p => p.id === id ? { ...p, status: target.status } : p));
      }
    } catch (err) {
      console.error("Error toggling plan status:", err);
      setPlans(prev => prev.map(p => p.id === id ? { ...p, status: target.status } : p));
    }
  };

  const handleEditPlan = (plan: Plan) => {
    setSelectedPlan(plan);
    setPlanName(plan.name);
    setPlanPrice(plan.price.toString());
    setPlanPeriod(plan.period);
    setPlanDesc(plan.description);
    setPlanFeatures(plan.features.join(", "));
    setPlanEntitlements(plan.entitlements || []);
    setPlanAllowedGrades(plan.allowed_grades || []);
    setIsModalOpen(true);
  };

  const handleCreateNew = () => {
    setSelectedPlan(null);
    setPlanName("");
    setPlanPrice("");
    setPlanPeriod("Aylık");
    setPlanDesc("");
    setPlanFeatures("");
    setPlanEntitlements(["video", "pdf", "quiz"]);
    setPlanAllowedGrades(["İlkokul 1. Sınıf", "İlkokul 2. Sınıf"]);
    setIsModalOpen(true);
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!planName || !planPrice) {
      showToast("Lütfen isim ve fiyat alanlarını doldurunuz.", "info");
      return;
    }

    const featureList = planFeatures.split(",").map(f => f.trim()).filter(Boolean);

    if (selectedPlan) {
      // Edit
      const updatedValues = {
        name: planName,
        price: Number(planPrice),
        period: planPeriod,
        description: planDesc,
        features: featureList,
        entitlements: planEntitlements,
        allowed_grades: planAllowedGrades
      };

      setPlans(prev => prev.map(p => p.id === selectedPlan.id ? { ...p, ...updatedValues } : p));

      try {
        const { error } = await supabase
          .from("subscription_plans")
          .update(updatedValues)
          .eq("id", selectedPlan.id);

        if (error) {
          showToast(`Güncelleme Hatası: ${error.message} (Yönetici yetkinizi kontrol edin)`, "info");
          console.error("Error updating plan details:", error.message, error.details, error.code);
          // Rollback plan list from DB to restore visual sync
          const { data } = await supabase.from("subscription_plans").select("*").order("created_at", { ascending: true });
          if (data) {
            setPlans(data.map((d: any) => ({
              id: d.id,
              name: d.name,
              price: Number(d.price),
              period: d.period,
              status: d.status,
              subscribers: d.subscribers || 0,
              description: d.description || "",
              features: d.features || [],
              entitlements: d.entitlements || [],
              allowed_grades: d.allowed_grades || []
            })));
          }
        } else {
          showToast(`"${planName}" abonelik planı başarıyla güncellendi!`, "success");
        }
      } catch (err) {
        console.error("Error updating plan:", err);
        showToast("Sunucuyla iletişim kurulurken bir hata oluştu.", "info");
      }
    } else {
      // New
      const newPlanId = `plan-${Date.now()}`;
      const newPlan: Plan = {
        id: newPlanId,
        name: planName,
        price: Number(planPrice),
        period: planPeriod,
        status: "active",
        subscribers: 0,
        description: planDesc,
        features: featureList,
        entitlements: planEntitlements,
        allowed_grades: planAllowedGrades
      };

      setPlans(prev => [...prev, newPlan]);

      try {
        const { error } = await supabase
          .from("subscription_plans")
          .insert({
            id: newPlanId,
            name: planName,
            price: Number(planPrice),
            period: planPeriod,
            status: "active",
            description: planDesc,
            features: featureList,
            subscribers: 0,
            entitlements: planEntitlements,
            allowed_grades: planAllowedGrades
          });

        if (error) {
          showToast(`Kayıt Hatası: ${error.message} (Yönetici yetkinizi kontrol edin)`, "info");
          console.error("Error inserting plan details:", error.message, error.details, error.code);
          // Rollback insert
          setPlans(prev => prev.filter(p => p.id !== newPlanId));
        } else {
          showToast(`Yeni abonelik planı "${planName}" başarıyla yayına alındı!`, "success");
        }
      } catch (err: any) {
        console.error("Error inserting plan catch:", err.message || err);
        showToast("Sunucuyla iletişim kurulurken bir hata oluştu.", "info");
        setPlans(prev => prev.filter(p => p.id !== newPlanId));
      }
    }
    setIsModalOpen(false);
  };

  const handleManualAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentEmail) {
      showToast("Lütfen öğrenci e-posta adresini giriniz.", "info");
      return;
    }
    
    const targetPlan = plans.find(p => p.id === assignedPlanId);

    try {
      const response = await fetch("/api/admin/assign-subscription", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          studentEmail: studentEmail.trim(),
          planId: assignedPlanId,
          planName: targetPlan?.name || "Premium Plan",
          durationDays: Number(assignDuration),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        showToast(result.error || "Abonelik tanımlanırken bir hata oluştu.", "info");
        return;
      }

      // Increment subscribers count in local plans state
      setPlans(prev => prev.map(p => p.id === assignedPlanId ? { ...p, subscribers: p.subscribers + 1 } : p));
      
      showToast(`Manuel Abonelik Atandı: "${studentEmail}" (${result.userProfile?.full_name || "Öğrenci"}) kullanıcısına ${assignDuration} gün süreli "${targetPlan?.name || 'Abonelik'}" tanımlandı.`, "success");
      setIsManualAssignOpen(false);
      setStudentEmail("");

    } catch (err) {
      console.error("Error updating manual subscription:", err);
      showToast("Abonelik tanımlanırken beklenmeyen bir hata oluştu.", "info");
    }
  };

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth bg-[#050505] text-white">
      <TopHeader role="admin" />

      {/* Glass Notification Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce">
          <div className={`p-4 rounded-2xl border backdrop-blur-xl shadow-2xl flex items-center gap-3 max-w-md ${
            toast.type === "success" 
              ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300 shadow-emerald-500/10" 
              : "bg-indigo-500/20 border-indigo-500/50 text-indigo-300 shadow-indigo-500/10"
          }`}>
            <Sparkles className="w-5 h-5 flex-shrink-0 text-emerald-400" />
            <div className="text-xs font-bold">{toast.message}</div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto w-full p-4 md:p-8 flex flex-col gap-8 pb-32">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.3)]">
              <Layers className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider">Abonelik & Paket Planları</h1>
              <p className="text-slate-400 text-sm">TYT, AYT, VIP Koçluk, Kamp ve Premium paketlerin fiyatlandırılması ve lisans atamaları.</p>
            </div>
          </div>
          
          <div className="flex gap-2">
            <button 
              onClick={() => setIsManualAssignOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl border border-white/5 transition-colors text-sm"
            >
              <UserCheck className="w-4 h-4 text-indigo-400" /> Manuel Abonelik Tanımla
            </button>
            <button 
              onClick={handleCreateNew}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-550 text-white font-bold rounded-xl border border-indigo-500 transition-all text-sm shadow-[0_0_15px_rgba(99,102,241,0.3)] hover:scale-105"
            >
              <Plus className="w-4 h-4" /> Yeni Plan Oluştur
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-slate-900/40 border border-white/5 p-5 rounded-2xl flex items-center gap-4 backdrop-blur-sm">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
              <Users className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">Toplam Abone</div>
              <div className="text-2xl font-black text-white mt-0.5">3,795 Öğrenci</div>
            </div>
          </div>
          <div className="bg-slate-900/40 border border-white/5 p-5 rounded-2xl flex items-center gap-4 backdrop-blur-sm">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
              <DollarSign className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">En Popüler Plan</div>
              <div className="text-sm font-black text-white mt-0.5">TYT Paket (1.4K)</div>
            </div>
          </div>
          <div className="bg-slate-900/40 border border-white/5 p-5 rounded-2xl flex items-center gap-4 backdrop-blur-sm">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
              <Zap className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">VIP Aktif Danışmanlık</div>
              <div className="text-2xl font-black text-white mt-0.5">155 Özel VIP</div>
            </div>
          </div>
          <div className="bg-slate-900/40 border border-white/5 p-5 rounded-2xl flex items-center gap-4 backdrop-blur-sm">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center border border-purple-500/20">
              <CreditCard className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">Ortalama Paket Ömrü</div>
              <div className="text-2xl font-black text-white mt-0.5">8.2 Ay</div>
            </div>
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div 
              key={plan.id}
              className={`bg-slate-900/60 border rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl ${
                plan.status === "active" ? "border-white/5" : "border-slate-800/80 opacity-60"
              }`}
            >
              <div>
                {/* Status Badge */}
                <div className="flex justify-between items-start mb-4">
                  <span className={`text-[10px] uppercase tracking-widest font-black px-2.5 py-1 rounded-full border ${
                    plan.status === "active" 
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                      : "bg-slate-800 text-slate-400 border-white/5"
                  }`}>
                    {plan.status === "active" ? "Aktif Satışta" : "Yayında Değil"}
                  </span>
                  
                  <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> {plan.subscribers} aktif üye
                  </span>
                </div>

                <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">{plan.description}</p>
                
                {/* Price Display */}
                <div className="flex items-baseline gap-1 bg-slate-950/80 rounded-2xl p-4 border border-white/5 mb-6">
                  <span className="text-3xl font-black text-white">{plan.price} ₺</span>
                  <span className="text-xs font-bold text-slate-500">/ {plan.period}</span>
                </div>

                {/* Features list */}
                <div className="flex flex-col gap-2 mb-4">
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Paket İçeriği</div>
                  {plan.features.map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                {/* Sınıf Yetkileri */}
                <div className="flex flex-col gap-2 mb-4">
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Sınıf Yetkileri</div>
                  <div className="flex flex-wrap gap-1.5">
                    {(plan.allowed_grades || []).map((grade, idx) => (
                      <span key={idx} className="text-[10px] font-extrabold px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md uppercase">
                        {grade}
                      </span>
                    ))}
                    {(!plan.allowed_grades || plan.allowed_grades.length === 0) && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 bg-red-500/10 text-red-400 border border-red-500/20 rounded-md uppercase">
                        Sınıf Yetkisi Yok
                      </span>
                    )}
                  </div>
                </div>

                {/* Entitlements list */}
                <div className="flex flex-col gap-2 mb-8">
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Backend Paket Yetkileri</div>
                  <div className="flex flex-wrap gap-1.5">
                    {(plan.entitlements || []).map((ent, idx) => {
                      const translations: Record<string, string> = {
                        video: "Video Dersler",
                        live_lesson: "Canlı Dersler",
                        pdf: "PDF Dökümanları",
                        quiz: "Quiz & Sınavlar",
                        homework: "Ödevler",
                        coaching: "Koçluk Desteği",
                        club: "Kulüp Erişimi"
                      };
                      return (
                        <span key={idx} className="text-[10px] font-extrabold px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-md uppercase">
                          {translations[ent] || ent}
                        </span>
                      );
                    })}
                    {(!plan.entitlements || plan.entitlements.length === 0) && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 bg-red-500/10 text-red-400 border border-red-500/20 rounded-md uppercase">
                        Yetki Yok
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Actions row */}
              <div className="flex gap-2 border-t border-white/5 pt-4 mt-auto">
                <button 
                  onClick={() => handleEditPlan(plan)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-colors border border-white/5"
                  title="Düzenle"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Düzenle
                </button>
                <button 
                  onClick={() => handleToggleStatus(plan.id, plan.name)}
                  className={`px-3 py-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                    plan.status === "active"
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20"
                      : "bg-slate-800 text-slate-400 border-white/5 hover:bg-slate-700"
                  }`}
                  title={plan.status === "active" ? "Durdur" : "Başlat"}
                >
                  {plan.status === "active" ? (
                    <ToggleRight className="w-4 h-4" />
                  ) : (
                    <ToggleLeft className="w-4 h-4" />
                  )}
                </button>
                <button 
                  onClick={() => handleDeletePlan(plan.id, plan.name)}
                  className="px-3 py-2.5 bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                  title="Sil"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Modal: Edit or Create Plan */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-[#000]/80 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto py-8">
            <div className="bg-slate-900 border border-white/10 w-full max-w-lg rounded-3xl p-6 relative shadow-2xl animate-in fade-in zoom-in duration-200 my-8">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
                  <Layers className="w-5 h-5 text-indigo-400" />
                </div>
                <h3 className="text-xl font-bold text-white">
                  {selectedPlan ? `${selectedPlan.name} Planını Düzenle` : "Yeni Abonelik Planı Oluştur"}
                </h3>
              </div>

              <form onSubmit={handleSavePlan} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Plan Adı</label>
                  <input 
                    type="text" 
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    placeholder="Örn: TYT Premium Soru Paketi"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Fiyat (TL)</label>
                    <input 
                      type="number" 
                      value={planPrice}
                      onChange={(e) => setPlanPrice(e.target.value)}
                      placeholder="Örn: 599"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Ödeme Periyodu</label>
                    <select 
                      value={planPeriod}
                      onChange={(e: any) => setPlanPeriod(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="Aylık">Aylık</option>
                      <option value="Yıllık">Yıllık</option>
                      <option value="Tek Seferlik">Tek Seferlik</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Açıklama</label>
                  <textarea 
                    value={planDesc}
                    onChange={(e) => setPlanDesc(e.target.value)}
                    placeholder="Bu paket kimler için uygun ve ne sağlıyor?"
                    rows={3}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Öne Çıkan Özellikler (Virgülle Ayırın)</label>
                  <input 
                    type="text" 
                    value={planFeatures}
                    onChange={(e) => setPlanFeatures(e.target.value)}
                    placeholder="Canlı dersler, 20 deneme, Özel soru paneli"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Özellikleri ekranda check işaretiyle listelemek için aralarına virgül koyarak ekleyin.</p>
                </div>

                {/* Sınıf Yetkileri ve Dinamik Sınıf Ekleme */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest">Sınıf Düzeyi Yetkileri</label>
                    <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded">Genişletilebilir</span>
                  </div>

                  {/* Sınıf Checkboxları */}
                  <div className="grid grid-cols-2 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800 font-semibold mb-3">
                    {gradePool.map((grade) => {
                      const isChecked = planAllowedGrades.includes(grade);
                      return (
                        <label key={grade} className="flex items-center gap-2 text-xs text-slate-350 cursor-pointer hover:text-white select-none">
                          <input 
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setPlanAllowedGrades(prev => [...prev, grade]);
                              } else {
                                setPlanAllowedGrades(prev => prev.filter(g => g !== grade));
                              }
                            }}
                            className="w-4 h-4 rounded border-slate-850 text-indigo-650 focus:ring-indigo-550 bg-slate-950"
                          />
                          <span>{grade}</span>
                        </label>
                      );
                    })}
                  </div>

                  {/* Dinamik Yeni Sınıf Ekleme Inputu */}
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={newGradeInput}
                      onChange={(e) => setNewGradeInput(e.target.value)}
                      placeholder="Yeni sınıf düzeyi (örn: İlkokul 5. Sınıf)"
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const trimmed = newGradeInput.trim();
                        if (trimmed && !gradePool.includes(trimmed)) {
                          setGradePool(prev => [...prev, trimmed]);
                          setPlanAllowedGrades(prev => [...prev, trimmed]);
                          setNewGradeInput("");
                          showToast(`"${trimmed}" sınıf düzeyi başarıyla sisteme eklendi ve seçildi!`, "success");
                        } else if (trimmed && gradePool.includes(trimmed)) {
                          showToast("Bu sınıf düzeyi zaten havuzda bulunuyor.", "info");
                        }
                      }}
                      className="px-3 py-2 bg-indigo-600 hover:bg-indigo-550 border border-indigo-500 rounded-xl text-xs font-bold text-white transition-colors"
                    >
                      Ekle
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-550 mt-1.5">Öğrenciler sadece yetkilendirilmiş sınıf düzeylerine ait içerikleri görebilir.</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Backend Paket Yetkileri (Öğrenci Erişimleri)</label>
                  <div className="grid grid-cols-2 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800 font-semibold">
                    {[
                      { key: "video", label: "Video Dersler" },
                      { key: "live_lesson", label: "Canlı Dersler" },
                      { key: "pdf", label: "PDF Dökümanları" },
                      { key: "quiz", label: "Quiz & Sınavlar" },
                      { key: "homework", label: "Ödevler" },
                      { key: "coaching", label: "Koçluk Desteği" },
                      { key: "club", label: "Kulüp Erişimi" }
                    ].map((item) => {
                      const isChecked = planEntitlements.includes(item.key);
                      return (
                        <label key={item.key} className="flex items-center gap-2 text-xs text-slate-350 cursor-pointer hover:text-white select-none">
                          <input 
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setPlanEntitlements(prev => [...prev, item.key]);
                              } else {
                                setPlanEntitlements(prev => prev.filter(k => k !== item.key));
                              }
                            }}
                            className="w-4 h-4 rounded border-slate-850 text-indigo-650 focus:ring-indigo-550 bg-slate-950"
                          />
                          <span>{item.label}</span>
                        </label>
                      );
                    })}
                  </div>
                  <p className="text-[10px] text-slate-550 mt-1">Öğrenci bu paketi satın aldığında backend API seviyesinde sadece seçilen yetkilerin içeriklerine erişebilir.</p>
                </div>

                <div className="flex gap-3 pt-4 border-t border-white/5">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-3 bg-slate-850 hover:bg-slate-800 text-slate-300 text-sm font-bold rounded-xl transition-colors"
                  >
                    Vazgeç
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-550 text-white text-sm font-bold rounded-xl transition-all shadow-[0_0_15px_rgba(99,102,241,0.3)]"
                  >
                    Kaydet ve Yayınla
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Manual Assign Plan */}
        {isManualAssignOpen && (
          <div className="fixed inset-0 z-50 bg-[#000]/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-white/10 w-full max-w-md rounded-3xl p-6 relative shadow-2xl animate-in fade-in zoom-in duration-200">
              <button 
                onClick={() => setIsManualAssignOpen(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                  <UserCheck className="w-5 h-5 text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold text-white">Manuel Abonelik Tanımla</h3>
              </div>

              <form onSubmit={handleManualAssignSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Öğrenci E-Posta Adresi</label>
                  <input 
                    type="email" 
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                    placeholder="ogrenci@alanadi.com"
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Atanacak Paket / Plan</label>
                  <select 
                    value={assignedPlanId}
                    onChange={(e) => setAssignedPlanId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    {plans.map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({p.price} ₺)</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Abonelik Süresi (Gün)</label>
                  <select 
                    value={assignDuration}
                    onChange={(e) => setAssignDuration(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="30">30 Gün (1 Ay)</option>
                    <option value="90">90 Gün (3 Ay)</option>
                    <option value="180">180 Gün (6 Ay)</option>
                    <option value="365">365 Gün (1 Yıl)</option>
                  </select>
                </div>

                <div className="flex gap-3 pt-4 border-t border-white/5">
                  <button 
                    type="button"
                    onClick={() => setIsManualAssignOpen(false)}
                    className="flex-1 py-3 bg-slate-850 hover:bg-slate-800 text-slate-300 text-sm font-bold rounded-xl transition-colors"
                  >
                    Vazgeç
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-550 text-white text-sm font-bold rounded-xl transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                  >
                    Yetkiyi Tanımla
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
