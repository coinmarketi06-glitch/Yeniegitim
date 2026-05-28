"use client";

import { useState, useEffect } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  User, Search, Ban, Sparkles, Trophy, Calendar, Laptop, Lock, 
  ArrowUpRight, Clock, RefreshCw, Star, Mail, ShieldCheck, 
  ChevronRight, Play, Eye, Plus, CheckCircle, Loader2, X
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";

export default function StudentsPage() {
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState<string>("all");
  const [selectedGrade, setSelectedGrade] = useState<string | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);
  const [successMsg, setSuccessMsg] = useState("");
  const [plans, setPlans] = useState<any[]>([]);
  const [gradeOptions, setGradeOptions] = useState<string[]>([
    "İlkokul 1. Sınıf",
    "İlkokul 2. Sınıf",
    "İlkokul 3. Sınıf",
    "İlkokul 4. Sınıf",
    "Ortaokul 5. Sınıf",
    "Ortaokul 6. Sınıf",
    "Ortaokul 7. Sınıf",
    "Ortaokul 8. Sınıf",
    "9. Sınıf",
    "10. Sınıf",
    "11. Sınıf",
    "12. Sınıf"
  ]);

  const supabase = createClient();

  const getRemainingDays = (expiryStr: string | null) => {
    if (!expiryStr) return { text: "Süre Sınırı Yok", isExpired: false, days: Infinity };
    const expiry = new Date(expiryStr);
    const now = new Date();
    const diffTime = expiry.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 0) {
      return { text: "Süresi Doldu", isExpired: true, days: diffDays };
    }
    return { text: `${diffDays} Gün Kaldı`, isExpired: false, days: diffDays };
  };

  const mockStudents = [
    {
      id: "s-1",
      full_name: "Yusuf Demir",
      email: "yusuf.demir@gmail.com",
      status: "active",
      role: "premium",
      streak: "18 Gün 🔥",
      grade: "12. Sınıf",
      lastLogin: "10 dakika önce",
      ipAddress: "192.168.1.48",
      device: "Windows Desktop / Chrome",
      activePackages: ["12. Sınıf YKS Hazırlık Paketi"],
      subscription_plan_id: "plan-12-sinif",
      subscription_plan_name: "12. Sınıf YKS Hazırlık Paketi",
      subscription_approved_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      subscription_expires_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000 + 365 * 24 * 60 * 60 * 1000).toISOString(),
      netProgress: "+14.5 Net Gelişimi (Aylık)",
      solvedCount: "1,420 Soru",
      studyTime: "4.5 saat / Günlük",
      spacedRepetition: "Aktif (%92 Tamamlandı)",
      attendance: "%96 Derse Katılım",
      weakTopics: ["12. Sınıf Parabol Analizi", "Trigonometrik Denklemler"],
      aiReport: "Öğrenci matematik alanında yüksek analitik kabiliyet gösteriyor. Fizik dersinde vektörler konusunda soru çözüm hızı düşük, formül ezberinden ziyade görsel ispat modellerine odaklanması gelişimini hızlandıracaktır."
    },
    {
      id: "s-2",
      full_name: "Zeynep Kaya",
      email: "zeynep.kaya@hotmail.com",
      status: "active",
      role: "premium",
      streak: "24 Gün 🔥",
      grade: "8. Sınıf",
      lastLogin: "2 saat önce",
      ipAddress: "85.105.42.12",
      device: "iPad Pro / Safari",
      activePackages: ["8. Sınıf LGS Hazırlık Paketi"],
      subscription_plan_id: "plan-8-sinif",
      subscription_plan_name: "8. Sınıf LGS Hazırlık Paketi",
      subscription_approved_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
      subscription_expires_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000 + 365 * 24 * 60 * 60 * 1000).toISOString(),
      netProgress: "+18.2 Net Gelişimi (Aylık)",
      solvedCount: "1,290 Soru",
      studyTime: "5.2 saat / Günlük",
      spacedRepetition: "Aktif (%95 Tamamlandı)",
      attendance: "%98 Derse Katılım",
      weakTopics: ["Elektromanyetik İndüksiyon", "Optik Kırılmalar"],
      aiReport: "Zeynep fizik ve kimya derslerinde son derece istikrarlı. Haftalık pratik hedeflerini %100 oranında tamamlıyor. Geometri dersinde kenar-açı bağıntılarını tekrar etmesi, netlerini 35+ seviyesine sabitleyecektir."
    },
    {
      id: "s-3",
      full_name: "Can Yılmaz",
      email: "can.yilmaz@gmail.com",
      status: "active",
      role: "free",
      streak: "2 Gün",
      grade: "11. Sınıf",
      lastLogin: "Dün 18:30",
      ipAddress: "176.240.90.115",
      device: "iPhone 14 / Fetih Mobile App",
      activePackages: ["Ücretsiz Paket"],
      subscription_plan_id: "free",
      subscription_plan_name: "Ücretsiz Paket",
      subscription_approved_at: new Date(Date.now() - 380 * 24 * 60 * 60 * 1000).toISOString(),
      subscription_expires_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      netProgress: "+4.2 Net Gelişimi (Aylık)",
      solvedCount: "320 Soru",
      studyTime: "1.2 saat / Günlük",
      spacedRepetition: "Pasif (Tekrar Gerekli)",
      attendance: "%40 Derse Katılım",
      weakTopics: ["Paragrafta Anlam Yönü", "Cümle Öğeleri"],
      aiReport: "Sisteme giriş frekansı düşük. Tekrar sistemi pasif durumda olduğu için öğrenilen kelimelerin ve formüllerin unutulma riski yüksektir. Günlük çalışma süresinin acilen 2 saatin üzerine çıkarılması önerilir."
    },
    {
      id: "s-4",
      full_name: "Barış Öz",
      email: "baris.oz@outlook.com",
      status: "banned",
      role: "free",
      streak: "0 Gün",
      grade: "12. Sınıf",
      lastLogin: "2 hafta önce",
      ipAddress: "95.12.80.34",
      device: "Android Telefon / Chrome",
      activePackages: ["Ücretsiz Paket"],
      subscription_plan_id: "free",
      subscription_plan_name: "Ücretsiz Paket",
      subscription_approved_at: new Date(Date.now() - 400 * 24 * 60 * 60 * 1000).toISOString(),
      subscription_expires_at: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000).toISOString(),
      netProgress: "Veri Yok",
      solvedCount: "0 Soru",
      studyTime: "0 saat",
      spacedRepetition: "Pasif",
      attendance: "%0 Derse Katılım",
      weakTopics: ["Analitik Geometri"],
      aiReport: "Hesap kural ihlali sebebiyle kalıcı olarak engellenmiştir. Analiz yapılamıyor."
    }
  ];

  useEffect(() => {
    async function loadStudents() {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .or('role.eq.student,role.eq.ogrenci,role.eq.Öğrenci');

        if (error) console.error("Error fetching students:", error);

        const realMapped = (data || []).map((s: any) => {
          const approved = s.subscription_approved_at || s.created_at || new Date().toISOString();
          const expires = s.subscription_expires_at || new Date(new Date(approved).getTime() + 365 * 24 * 60 * 60 * 1000).toISOString();
          const isPremium = s.subscription_plan_id && s.subscription_plan_id !== "free";

          return {
            id: s.id,
            full_name: s.full_name || "İsimsiz Öğrenci",
            email: s.email || "e-posta girilmedi",
            status: s.status || "active",
            role: isPremium ? "premium" : "free",
            grade: s.grade || "Belirtilmedi",
            streak: "1 Gün",
            lastLogin: "Yakın zamanda",
            ipAddress: "127.0.0.1",
            device: "Web Tarayıcı",
            activePackages: s.subscription_plan_name ? [s.subscription_plan_name] : (isPremium ? ["Premium Üyelik"] : ["Ücretsiz Paket"]),
            subscription_plan_id: s.subscription_plan_id || "free",
            subscription_plan_name: s.subscription_plan_name || "Ücretsiz Paket",
            subscription_approved_at: approved,
            subscription_expires_at: expires,
            netProgress: "Hesaplanıyor...",
            solvedCount: "0 Soru",
            studyTime: "0 saat",
            spacedRepetition: "Aktif",
            attendance: "%100 Katılım",
            weakTopics: ["Matematik Temel Kavramlar"],
            aiReport: "Öğrenci sisteme yeni katılmıştır. İlk seviye tespit sınavının çözülmesi ardından yapay zeka analiz raporu hazırlanacaktır."
          };
        });

        // Fetch subscription plans
        const { data: dbPlans } = await supabase
          .from("subscription_plans")
          .select("id, name, allowed_grades");

        const defaultPlans = [
          { id: "free", name: "Ücretsiz Paket", allowed_grades: ["İlkokul 1. Sınıf", "İlkokul 2. Sınıf", "İlkokul 3. Sınıf", "İlkokul 4. Sınıf"] },
          { id: "plan-1-sinif", name: "1. Sınıf Paket Aboneliği", allowed_grades: ["İlkokul 1. Sınıf"] },
          { id: "plan-2-sinif", name: "2. Sınıf Paket Aboneliği", allowed_grades: ["İlkokul 2. Sınıf"] },
          { id: "plan-3-sinif", name: "3. Sınıf Paket Aboneliği", allowed_grades: ["İlkokul 3. Sınıf"] },
          { id: "plan-8-sinif", name: "8. Sınıf LGS Hazırlık Paketi", allowed_grades: ["Ortaokul 8. Sınıf"] },
          { id: "plan-12-sinif", name: "12. Sınıf YKS Hazırlık Paketi", allowed_grades: ["12. Sınıf"] }
        ];

        // Sınıf isimlerini normalleştirmek için eşleştirici
        const normalizeGradeName = (g: string) => {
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
          return map[g] || g;
        };

        let finalPlans = defaultPlans;
        if (dbPlans && dbPlans.length > 0) {
          finalPlans = [
            { id: "free", name: "Ücretsiz Paket", allowed_grades: ["İlkokul 1. Sınıf", "İlkokul 2. Sınıf", "İlkokul 3. Sınıf", "İlkokul 4. Sınıf"] },
            ...dbPlans.map((p: any) => ({
              id: p.id,
              name: p.name,
              allowed_grades: (p.allowed_grades || []).map(normalizeGradeName)
            }))
          ];
        }
        setPlans(finalPlans);

        const unique = new Set([
          "İlkokul 1. Sınıf",
          "İlkokul 2. Sınıf",
          "İlkokul 3. Sınıf",
          "İlkokul 4. Sınıf",
          "Ortaokul 5. Sınıf",
          "Ortaokul 6. Sınıf",
          "Ortaokul 7. Sınıf",
          "Ortaokul 8. Sınıf",
          "9. Sınıf",
          "10. Sınıf",
          "11. Sınıf",
          "12. Sınıf",
          "Mezun"
        ]);
        finalPlans.forEach((p: any) => {
          if (p.allowed_grades && Array.isArray(p.allowed_grades)) {
            p.allowed_grades.forEach((g: string) => {
              const normalized = normalizeGradeName(g);
              unique.add(normalized);
            });
          }
        });
        // Kısa isimleri kümeden temizleyelim
        const shortNames = ["1. Sınıf", "2. Sınıf", "3. Sınıf", "4. Sınıf", "5. Sınıf", "6. Sınıf", "7. Sınıf", "8. Sınıf"];
        shortNames.forEach(name => unique.delete(name));
        setGradeOptions(Array.from(unique));

        // Blend real and mocks
        const uniqueMocks = mockStudents.filter(ms => !realMapped.some(rm => rm.email === ms.email));

        setStudents([...realMapped, ...uniqueMocks]);
      } catch (err) {
        console.error("Students Load Error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadStudents();
  }, [supabase]);

  // Administration Actions
  const handleBan = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === "banned" ? "active" : "banned";
    const msg = nextStatus === "banned" ? "Öğrenci hesabı kalıcı olarak engellendi." : "Öğrenci engeli başarıyla kaldırıldı.";
    
    try {
      if (!id.startsWith("s-")) {
        const { error } = await supabase
          .from('profiles')
          .update({ status: nextStatus })
          .eq('id', id);
        if (error) throw error;
      }
      setStudents(prev => prev.map(s => s.id === id ? { ...s, status: nextStatus } : s));
      if (selectedStudent?.id === id) {
        setSelectedStudent((prev: any) => ({ ...prev, status: nextStatus }));
      }
      setSuccessMsg(msg);
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdatePlanAndGrade = async (studentId: string, planId: string) => {
    try {
      const selectedPlanObj = plans.find(p => p.id === planId);
      if (!selectedPlanObj) return;

      const planName = selectedPlanObj.name;
      
      const planToGradeMap: Record<string, string> = {
        "free": "Belirtilmedi",
        "plan-1-sinif": "İlkokul 1. Sınıf",
        "plan-2-sinif": "İlkokul 2. Sınıf",
        "plan-3-sinif": "İlkokul 3. Sınıf",
        "plan-8-sinif": "Ortaokul 8. Sınıf",
        "plan-12-sinif": "12. Sınıf",
        "plan-premium": "Sınırsız Premium"
      };

      const newGrade = planToGradeMap[planId] || "Belirtilmedi";
      const isPremium = planId !== "free";
      const activePackages = isPremium ? [planName] : ["Ücretsiz Paket"];
      const approvedAt = new Date().toISOString();
      const expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();

      if (!studentId.startsWith("s-")) {
        const { error } = await supabase
          .from('profiles')
          .update({
            subscription_plan_id: planId,
            subscription_plan_name: planName,
            grade: newGrade,
            subscription_approved_at: approvedAt,
            subscription_expires_at: expiresAt
          })
          .eq('id', studentId);
        if (error) throw error;
      }

      setStudents(prev => prev.map(s => s.id === studentId ? {
        ...s,
        subscription_plan_id: planId,
        subscription_plan_name: planName,
        grade: newGrade,
        role: isPremium ? "premium" : "free",
        activePackages,
        subscription_approved_at: approvedAt,
        subscription_expires_at: expiresAt
      } : s));

      if (selectedStudent?.id === studentId) {
        setSelectedStudent((prev: any) => ({
          ...prev,
          subscription_plan_id: planId,
          subscription_plan_name: planName,
          grade: newGrade,
          role: isPremium ? "premium" : "free",
          activePackages,
          subscription_approved_at: approvedAt,
          subscription_expires_at: expiresAt
        }));
      }

      setSuccessMsg("Sınıf ve Abonelik Paketi başarıyla güncellendi (1 Yıllık Süre).");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error("Error updating plan and grade:", err);
      alert("Hata oluştu, abonelik güncellenemedi.");
    }
  };

  const handleGrantPremium = async (id: string, isCurrentlyPremium: boolean) => {
    const nextRole = isCurrentlyPremium ? "free" : "premium";
    const nextPackages = nextRole === "premium" ? ["Premium Sınırsız Sistem"] : ["Ücretsiz Paket"];
    const msg = nextRole === "premium" ? "Öğrenciye sınırsız premium erişim hakkı tanımlandı." : "Premium erişim yetkisi kaldırıldı.";
    const targetPlanId = nextRole === "premium" ? "plan-premium" : "free";
    const targetPlanName = nextRole === "premium" ? "Premium Sınırsız Sistem" : "Ücretsiz Paket";
    const targetGrade = nextRole === "premium" ? "Sınırsız Premium" : "Belirtilmedi";
    const approvedAt = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();

    try {
      if (!id.startsWith("s-")) {
        const { error } = await supabase
          .from('profiles')
          .update({ 
            subscription_plan_id: targetPlanId,
            subscription_plan_name: targetPlanName,
            grade: targetGrade,
            subscription_approved_at: approvedAt,
            subscription_expires_at: expiresAt
          })
          .eq('id', id);
        if (error) throw error;
      }
      setStudents(prev => prev.map(s => s.id === id ? { 
        ...s, 
        role: nextRole, 
        activePackages: nextPackages,
        subscription_plan_id: targetPlanId,
        subscription_plan_name: targetPlanName,
        grade: targetGrade,
        subscription_approved_at: approvedAt,
        subscription_expires_at: expiresAt
      } : s));
      if (selectedStudent?.id === id) {
        setSelectedStudent((prev: any) => ({ 
          ...prev, 
          role: nextRole, 
          activePackages: nextPackages,
          subscription_plan_id: targetPlanId,
          subscription_plan_name: targetPlanName,
          grade: targetGrade,
          subscription_approved_at: approvedAt,
          subscription_expires_at: expiresAt
        }));
      }
      setSuccessMsg(msg);
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleExtendSubscription = async (id: string) => {
    try {
      const student = students.find(s => s.id === id);
      if (!student) return;

      const currentExpiryStr = student.subscription_expires_at;
      let baseDate = new Date();
      if (currentExpiryStr) {
        const currentExpiry = new Date(currentExpiryStr);
        if (currentExpiry > new Date()) {
          baseDate = currentExpiry;
        }
      }
      const newExpiry = new Date(baseDate.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();

      if (!id.startsWith("s-")) {
        const { error } = await supabase
          .from('profiles')
          .update({ subscription_expires_at: newExpiry })
          .eq('id', id);
        if (error) throw error;
      }

      setStudents(prev => prev.map(s => s.id === id ? { ...s, subscription_expires_at: newExpiry } : s));
      if (selectedStudent?.id === id) {
        setSelectedStudent((prev: any) => ({ ...prev, subscription_expires_at: newExpiry }));
      }

      setSuccessMsg("Öğrenci abonelik süresi gerçek zamanlı olarak +30 gün uzatıldı.");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error("Abonelik uzatma hatası:", err);
      alert("Süre uzatılamadı, veritabanı bağlantı hatası.");
    }
  };

  const handleImpersonate = (studentName: string) => {
    alert(`GÜVENLİ TAKLİT BAŞLATILDI: ${studentName} öğrencisinin arayüzüne simüle edilmiş geçici giriş yapılıyor. (İzleme Modu Aktif)`);
  };

  const getStudentCountByPlan = (planId: string) => {
    if (planId === "all") return students.length;
    return students.filter(s => s.subscription_plan_id === planId).length;
  };

  const getDynamicCards = () => {
    const list: any[] = [
      { id: "all", name: "Tüm Öğrenciler", desc: "Sistemdeki tüm kayıtlar", icon: <User className="w-5 h-5" /> }
    ];
    
    plans.forEach((p) => {
      list.push({
        id: p.id,
        name: p.name,
        desc: p.id === "free" ? "Aboneliği bulunmayanlar" : `${p.name} Üyeleri`,
        icon: p.id === "free" ? <Lock className="w-4 h-4 text-slate-400" /> : <Sparkles className="w-4 h-4 text-cyan-400" />
      });
    });

    const hasPremiumStudent = students.some(s => s.subscription_plan_id === "plan-premium");
    if (hasPremiumStudent && !list.some(item => item.id === "plan-premium")) {
      list.push({
        id: "plan-premium",
        name: "Premium Sınırsız Sistem",
        desc: "Sınırsız premium erişim",
        icon: <Sparkles className="w-4 h-4 text-amber-400 fill-amber-400/20" />
      });
    }

    return list;
  };

  const filteredStudents = students.filter(s => {
    const matchesSearch = 
      s.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (selectedGrade && selectedGrade !== "all") {
      if (s.subscription_plan_id !== selectedGrade) {
        return false;
      }
    }

    if (filterMode === "banned") return s.status === "banned";
    if (filterMode === "expired") {
      return s.subscription_expires_at && new Date(s.subscription_expires_at) < new Date();
    }
    if (filterMode === "premium") {
      return s.role === "premium" && s.status !== "banned";
    }
    if (filterMode === "free") {
      return s.role !== "premium" && s.status !== "banned";
    }

    return true;
  });

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative bg-[#050505] text-slate-200">
      <TopHeader role="admin" />

      <div className="max-w-7xl mx-auto w-full p-4 md:p-8 flex flex-col gap-8 pb-32">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 flex items-center justify-center border border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.3)]">
              <User className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider">Öğrenci Yönetim Paneli</h1>
              <p className="text-slate-400 text-sm">Tüm kayıtlı öğrencilerin gelişim verileri, streak durumları ve hesap yetki kontrolleri.</p>
            </div>
          </div>
        </div>

        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl font-bold text-sm flex items-center gap-2">
            <CheckCircle className="w-5 h-5" /> {successMsg}
          </div>
        )}

        {/* Abonelik Paket Planları Kartları */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black uppercase text-cyan-400 tracking-wider">Abonelik Paket Planları</span>
            <div className="h-[1px] flex-1 bg-gradient-to-r from-cyan-500/20 to-transparent"></div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
            
            {getDynamicCards().map((plan) => {
              const isSelected = selectedGrade === plan.id || (selectedGrade === null && plan.id === "all");
              const count = getStudentCountByPlan(plan.id);
              return (
                <div 
                  key={plan.id}
                  onClick={() => setSelectedGrade(plan.id === "all" ? null : plan.id)}
                  className={`group p-4 rounded-2xl border transition-all duration-300 flex flex-col justify-between gap-4 cursor-pointer relative overflow-hidden ${
                    isSelected 
                      ? "bg-cyan-500/5 border-cyan-500/40 shadow-[0_0_20px_rgba(6,182,212,0.15)] text-white" 
                      : "bg-slate-900/50 border-white/5 text-slate-400 hover:border-slate-800 hover:bg-slate-900"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${isSelected ? "bg-cyan-500/20 text-cyan-400" : "bg-slate-950 text-slate-500 group-hover:text-slate-350"}`}>
                      {plan.icon}
                    </div>
                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.8)]"></span>
                    )}
                  </div>
                  <div>
                    <span className={`text-xs font-black block truncate transition-colors ${isSelected ? "text-white" : "text-slate-200 group-hover:text-white"}`}>{plan.name}</span>
                    <span className="text-[10px] text-slate-500 block mt-0.5 truncate">{plan.desc}</span>
                    <span className={`text-xs font-mono font-bold mt-2.5 block ${isSelected ? "text-cyan-400" : "text-slate-400"}`}>{count} Öğrenci</span>
                  </div>
                </div>
              );
            })}

          </div>
        </div>

        {/* Filters */}
        <div className="bg-slate-900 border border-white/5 rounded-2xl p-4 flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:w-96">
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="İsim veya e-posta ile ara..." 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
            <Search className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
          </div>

          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 overflow-x-auto w-full md:w-auto gap-1 scrollbar-hide">
            <button 
              onClick={() => setFilterMode("all")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${filterMode === "all" ? "bg-cyan-600 text-white shadow-lg shadow-cyan-600/20" : "text-slate-400 hover:text-slate-200"}`}
            >
              Tüm Öğrenciler
            </button>
            <button 
              onClick={() => setFilterMode("premium")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${filterMode === "premium" ? "bg-cyan-600 text-white shadow-lg shadow-cyan-600/20" : "text-slate-400 hover:text-slate-200"}`}
            >
              🚀 Aktif Premium
            </button>
            <button 
              onClick={() => setFilterMode("free")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${filterMode === "free" ? "bg-cyan-600 text-white shadow-lg shadow-cyan-600/20" : "text-slate-400 hover:text-slate-200"}`}
            >
              Standart Üye
            </button>
            <button 
              onClick={() => setFilterMode("expired")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap border ${filterMode === "expired" ? "bg-red-950/20 border-red-500/35 text-red-400 shadow-lg shadow-red-655/20 animate-pulse" : "border-transparent text-red-400 hover:text-red-300"}`}
            >
              ⚠️ Süresi Dolanlar
            </button>
            <button 
              onClick={() => setFilterMode("banned")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${filterMode === "banned" ? "bg-slate-800 text-slate-300 border border-slate-700" : "text-slate-500 hover:text-slate-400"}`}
            >
              Engelliler
            </button>
          </div>
        </div>

        {/* Layout Grid */}
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          
          {/* Student List */}
          <div className="flex-1 bg-slate-900 border border-white/5 rounded-3xl overflow-hidden shadow-2xl w-full">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                <Loader2 className="w-10 h-10 text-cyan-500 animate-spin mb-4" />
                <span className="font-semibold text-sm">Öğrenci verileri yükleniyor...</span>
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="text-center py-16 text-slate-500 font-bold text-sm">
                Filtreye uygun öğrenci kaydı bulunamadı.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[700px]">
                  <thead>
                    <tr className="bg-slate-950 border-b border-white/5">
                      <th className="p-4 text-xs font-black text-slate-500 uppercase tracking-widest">Öğrenci Bilgileri</th>
                      <th className="p-4 text-xs font-black text-slate-500 uppercase tracking-widest">Paket / Sınıf</th>
                      <th className="p-4 text-xs font-black text-slate-500 uppercase tracking-widest">Kayıt Onay Tarihi</th>
                      <th className="p-4 text-xs font-black text-slate-500 uppercase tracking-widest">Bitiş Tarihi</th>
                      <th className="p-4 text-xs font-black text-slate-500 uppercase tracking-widest text-center">Kalan Süre / Durum</th>
                      <th className="p-4 text-xs font-black text-slate-500 uppercase tracking-widest">Streak 🔥</th>
                      <th className="p-4 text-right">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredStudents.map((student) => {
                      const rem = getRemainingDays(student.subscription_expires_at);
                      return (
                        <tr 
                          key={student.id} 
                          className={`hover:bg-slate-800/40 cursor-pointer transition-colors ${selectedStudent?.id === student.id ? 'bg-cyan-500/5' : ''}`}
                          onClick={() => setSelectedStudent(student)}
                        >
                          <td className="p-4">
                            <div className="flex flex-col">
                              <span className="font-bold text-white text-sm">{student.full_name}</span>
                              <span className="text-xs text-slate-500 mt-0.5">{student.email}</span>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex flex-col gap-1">
                              <span className={`inline-flex items-center gap-1 text-[10px] font-black px-2.5 py-0.5 rounded-md border uppercase tracking-wider ${
                                student.subscription_plan_id === 'free'
                                  ? 'text-slate-400 bg-slate-800 border-white/5'
                                  : 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)]'
                              }`}>
                                {student.subscription_plan_id === 'free' ? "Ücretsiz Üyelik" : `${student.grade} Premium`}
                              </span>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className="text-xs font-bold text-slate-400">
                              {student.subscription_approved_at ? new Date(student.subscription_approved_at).toLocaleDateString("tr-TR") : "-"}
                            </span>
                          </td>
                          <td className="p-4">
                            <span className={`text-xs font-mono font-bold ${rem.isExpired ? 'text-red-400' : 'text-slate-350'}`}>
                              {student.subscription_expires_at ? new Date(student.subscription_expires_at).toLocaleDateString("tr-TR") : "-"}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            {rem.isExpired ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-black text-red-500 bg-red-500/10 px-2 py-0.5 rounded border border-red-500/30 uppercase tracking-widest animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.2)]">
                                SÜRESİ DOLDU ⚠️
                              </span>
                            ) : (
                              <span className={`inline-flex items-center gap-1 text-[10px] font-black px-2.5 py-0.5 rounded border uppercase tracking-wider ${
                                rem.days <= 30
                                  ? 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                                  : 'text-emerald-450 bg-emerald-500/10 border-emerald-500/20'
                              }`}>
                                {rem.text}
                              </span>
                            )}
                          </td>
                          <td className="p-4 font-bold text-white text-sm">{student.streak}</td>
                          <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                            <button 
                              onClick={() => setSelectedStudent(student)}
                              className="text-xs bg-slate-800 hover:bg-slate-700 text-white font-bold px-3 py-1.5 rounded-lg border border-white/5 transition-colors"
                            >
                              Detay / AI Rapor →
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Student Drawer Detail View */}
          {selectedStudent && (
            <div className="w-full lg:w-[450px] bg-slate-900 border border-white/5 rounded-3xl p-6 shadow-2xl flex flex-col gap-6 animate-in slide-in-from-right duration-300">
              
              {/* Header */}
              <div className="flex justify-between items-start border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-base font-bold text-white uppercase">{selectedStudent.full_name}</h3>
                  <span className="text-xs text-slate-400 block mt-0.5">{selectedStudent.email}</span>
                </div>
                <button 
                  onClick={() => setSelectedStudent(null)}
                  className="p-1.5 bg-slate-950 border border-slate-800 text-slate-500 hover:text-white rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Status Tags */}
              <div className="flex flex-wrap gap-2">
                {selectedStudent.status === "banned" && (
                  <span className="text-[10px] font-black text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded-md uppercase">ENGELENDİ</span>
                )}
                {getRemainingDays(selectedStudent.subscription_expires_at).isExpired ? (
                  <span className="text-[10px] font-black text-red-400 bg-red-500/10 border border-red-500/30 px-2 py-0.5 rounded-md uppercase animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.15)] flex items-center gap-1">⚠️ SÜRESİ DOLDU</span>
                ) : selectedStudent.role === "premium" ? (
                  <span className="text-[10px] font-black text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded-md uppercase flex items-center gap-1"><Sparkles className="w-3 h-3 fill-cyan-400" /> PREMIUM ETKİN</span>
                ) : (
                  <span className="text-[10px] font-bold text-slate-400 bg-slate-800 border border-white/5 px-2 py-0.5 rounded-md uppercase">STANDART</span>
                )}
              </div>

              {/* Sınıf / Abonelik Paketi Tanımlama */}
              <div className="bg-slate-950/40 p-4 rounded-2xl border border-white/5 flex flex-col gap-2">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Sınıf ve Abonelik Paketi Atama</span>
                {selectedStudent.status === "active" ? (
                  <select
                    value={selectedStudent.subscription_plan_id || "free"}
                    onChange={(e) => handleUpdatePlanAndGrade(selectedStudent.id, e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
                  >
                    {plans.map((p) => {
                      const labelMap: Record<string, string> = {
                        "free": "Ücretsiz Üyelik (Sınıfsız)",
                        "plan-1-sinif": "İlkokul 1. Sınıf (1. Sınıf Paketi)",
                        "plan-2-sinif": "İlkokul 2. Sınıf (2. Sınıf Paketi)",
                        "plan-3-sinif": "İlkokul 3. Sınıf (3. Sınıf Paketi)",
                        "plan-8-sinif": "Ortaokul 8. Sınıf (8. Sınıf LGS)",
                        "plan-12-sinif": "12. Sınıf (12. Sınıf YKS)",
                        "plan-premium": "Sınırsız Premium (Tüm Kademeler)"
                      };
                      return (
                        <option key={p.id} value={p.id} className="bg-slate-950 text-slate-200">
                          {labelMap[p.id] || p.name}
                        </option>
                      );
                    })}
                  </select>
                ) : (
                  <div className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                    <Ban className="w-3.5 h-3.5" /> Yalnızca onaylı/aktif öğrencilerin sınıf ve paketi düzenlenebilir.
                  </div>
                )}
              </div>

              {/* Kayıt ve Bitiş Tarihleri */}
              <div className="bg-slate-950/40 p-4 rounded-2xl border border-white/5 flex flex-col gap-3">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Üyelik Süre Takibi</span>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Paket Kayıt Onay:</span>
                  <span className="text-white font-bold">{selectedStudent.subscription_approved_at ? new Date(selectedStudent.subscription_approved_at).toLocaleDateString("tr-TR") : "Bilinmiyor"}</span>
                </div>
                <div className="flex justify-between items-center text-xs border-t border-slate-800/50 pt-2">
                  <span className="text-slate-400">Abonelik Sonlanma:</span>
                  <span className={`font-mono font-bold ${getRemainingDays(selectedStudent.subscription_expires_at).isExpired ? 'text-red-400' : 'text-cyan-400'}`}>
                    {selectedStudent.subscription_expires_at ? new Date(selectedStudent.subscription_expires_at).toLocaleDateString("tr-TR") : "Sınırsız"}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs border-t border-slate-800/50 pt-2">
                  <span className="text-slate-400">Kalan Süre:</span>
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                    getRemainingDays(selectedStudent.subscription_expires_at).isExpired 
                      ? 'bg-red-500/10 border border-red-500/20 text-red-400 animate-pulse' 
                      : 'bg-cyan-500/10 border border-cyan-500/20 text-cyan-400'
                  }`}>
                    {getRemainingDays(selectedStudent.subscription_expires_at).text}
                  </span>
                </div>
              </div>

              {/* Detailed Performance Metrics */}
              <div className="flex flex-col gap-4">
                
                {/* Active Packages */}
                <div>
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">Aktif Paketler</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedStudent.activePackages.map((p: string) => (
                      <span key={p} className="text-xs font-semibold bg-slate-950/60 border border-slate-800 px-2.5 py-1 rounded-lg text-slate-300">{p}</span>
                    ))}
                  </div>
                </div>

                {/* Performance Stats */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-950">
                    <span className="block text-[9px] text-slate-500 font-bold uppercase">Günlük Çalışma Süresi</span>
                    <span className="text-xs font-bold text-white flex items-center gap-1 mt-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" /> {selectedStudent.studyTime}
                    </span>
                  </div>
                  <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-950">
                    <span className="block text-[9px] text-slate-500 font-bold uppercase">Tekrar Sistemi Durumu</span>
                    <span className="text-xs font-bold text-white flex items-center gap-1 mt-1">
                      <RefreshCw className="w-3.5 h-3.5 text-slate-400" /> {selectedStudent.spacedRepetition}
                    </span>
                  </div>
                  <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-950">
                    <span className="block text-[9px] text-slate-500 font-bold uppercase">Canlı Ders Katılımı</span>
                    <span className="text-xs font-bold text-white flex items-center gap-1 mt-1">
                      <Play className="w-3.5 h-3.5 text-slate-400" /> {selectedStudent.attendance}
                    </span>
                  </div>
                  <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-950">
                    <span className="block text-[9px] text-slate-500 font-bold uppercase">Aylık İlerleme</span>
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 mt-1">
                      <ArrowUpRight className="w-3.5 h-3.5" /> {selectedStudent.netProgress}
                    </span>
                  </div>
                </div>

                {/* Weak Topics */}
                <div>
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">En Zayıf Konular</span>
                  <div className="flex flex-col gap-1.5">
                    {selectedStudent.weakTopics.map((topic: string) => (
                      <div key={topic} className="flex items-center justify-between text-xs bg-slate-950/30 border border-slate-800/50 p-2 rounded-lg text-slate-300">
                        <span>{topic}</span>
                        <span className="text-[10px] font-bold text-red-400 bg-red-500/10 px-2 py-0.5 rounded">Riskli</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* AI Analysis Report */}
                <div className="bg-indigo-950/20 border border-indigo-900/30 p-4 rounded-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-1 opacity-5 text-indigo-400">
                    <Sparkles className="w-16 h-16" />
                  </div>
                  <span className="block text-[9px] text-indigo-400 font-black uppercase tracking-widest mb-1">Yapay Zeka Analiz Raporu</span>
                  <p className="text-xs text-indigo-200/90 leading-relaxed font-sans">{selectedStudent.aiReport}</p>
                </div>

                {/* Security info */}
                <div className="border-t border-slate-800 pt-4 flex flex-col gap-1.5 text-[10px] font-mono text-slate-500">
                  <span className="flex items-center gap-1.5"><Clock className="w-3 h-3" /> Son Giriş: {selectedStudent.lastLogin}</span>
                  <span className="flex items-center gap-1.5"><Laptop className="w-3 h-3" /> Cihaz: {selectedStudent.device}</span>
                  <span className="flex items-center gap-1.5"><Lock className="w-3 h-3" /> IP Adresi: {selectedStudent.ipAddress}</span>
                </div>
              </div>

              {/* Admin Actions */}
              <div className="flex flex-col gap-2 border-t border-slate-800 pt-4">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Yönetici Yetki Düğmeleri</span>
                
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => handleGrantPremium(selectedStudent.id, selectedStudent.role === "premium")}
                    className={`font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors border ${
                      selectedStudent.role === "premium" 
                        ? 'bg-slate-800 hover:bg-slate-700 text-white border-white/5' 
                        : 'bg-cyan-600 hover:bg-cyan-500 text-white border-cyan-500/20 shadow-lg shadow-cyan-600/10'
                    }`}
                  >
                    <Sparkles className="w-4 h-4" /> {selectedStudent.role === "premium" ? "Premium'u Al" : "Premium Ver"}
                  </button>

                  <button 
                    onClick={() => handleExtendSubscription(selectedStudent.id)}
                    className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors border border-cyan-500/20 shadow-lg shadow-cyan-600/10"
                  >
                    <Calendar className="w-4 h-4" /> +30 Gün Süre Uzat
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => handleBan(selectedStudent.id, selectedStudent.status)}
                    className={`font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors border ${
                      selectedStudent.status === "banned"
                        ? 'bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border-emerald-500/30'
                        : 'bg-red-950/20 hover:bg-red-950/40 text-red-400 border-red-500/30'
                    }`}
                  >
                    <Ban className="w-4 h-4" /> {selectedStudent.status === "banned" ? "Engeli Kaldır" : "Öğrenciyi Banla"}
                  </button>

                  <button 
                    onClick={() => handleImpersonate(selectedStudent.full_name)}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors border border-indigo-500/20"
                  >
                    <Eye className="w-4 h-4" /> Hesaba Giriş Yap
                  </button>
                </div>
              </div>

            </div>
          )}

        </div>

      </div>
    </main>
  );
}
