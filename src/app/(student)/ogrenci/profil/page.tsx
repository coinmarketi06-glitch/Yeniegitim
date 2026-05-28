"use client";

import { useState, useEffect } from "react";
import { useProgressionStore, useSyncProgression, useProgressionData } from "@/features/progression";
import { 
  User, Flame, Trophy, Star, Shield, Map as MapIcon, Award, Activity, 
  Save, Sparkles, GraduationCap, School, Heart, Target, CheckCircle2 
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/utils/supabase/client";

const AVATARS = [
  { id: "av1", label: "Alp Savaşçı", icon: "⚔️" },
  { id: "av2", label: "Bilge Müderris", icon: "📚" },
  { id: "av3", label: "Selçuklu Mimarı", icon: "📐" },
  { id: "av4", label: "Osmanlı Elçisi", icon: "📜" }
];

export default function StudentProfilePage() {
  // TanStack Query ile profil verilerini çek
  useProgressionData();

  const level = useProgressionStore((state) => state.level);
  const xp = useProgressionStore((state) => state.xp);
  const leaguePoints = useProgressionStore((state) => state.leaguePoints);
  const streak = useProgressionStore((state) => state.streak);
  const unlockedRegions = useProgressionStore((state) => state.unlockedRegions);
  const fullName = useProgressionStore((state) => state.fullName);
  const subscriptionPlanId = useProgressionStore((state) => state.subscriptionPlanId);
  const subscriptionPlanName = useProgressionStore((state) => state.subscriptionPlanName);
  const storeGrade = useProgressionStore((state) => state.grade);

  const currentLevelProgress = xp % 1000;
  const progressPercent = (currentLevelProgress / 1000) * 100;

  // Profile Form States
  const [profileName, setProfileName] = useState("");
  const [school, setSchool] = useState("KapasiteMax Anadolu Lisesi");
  const [grade, setGrade] = useState("");
  const [bio, setBio] = useState("YKS 2026 sınavına hazırlanıyorum. Hedefim Bilgisayar Mühendisliği!");
  const [targetPuan, setTargetPuan] = useState("485");
  const [activeAvatar, setActiveAvatar] = useState("av1");
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  // Sınıf Havuzu (Admin panelinden eklenen dinamik sınıfları da barındırır)
  const [gradePool, setGradePool] = useState<string[]>([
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

  // YKS Targets
  const [mathTarget, setMathTarget] = useState(35);
  const [physicsTarget, setPhysicsTarget] = useState(12);

  const syncMutation = useSyncProgression();
  const supabase = createClient();

  // Zustand Store verileri yüklendiğinde yerel state'leri doldur
  useEffect(() => {
    if (fullName) {
      setProfileName(fullName);
    }
    if (storeGrade) {
      setGrade(storeGrade);
    }
  }, [fullName, storeGrade]);

  // Supabase'den öğrencinin aktif planının izin verilen sınıf düzeylerini çekip havuzu sınırla
  useEffect(() => {
    async function fetchGrades() {
      if (!subscriptionPlanId) return;
      try {
        const { data, error } = await supabase
          .from("subscription_plans")
          .select("allowed_grades")
          .eq("id", subscriptionPlanId)
          .single();

        if (data && data.allowed_grades && Array.isArray(data.allowed_grades) && data.allowed_grades.length > 0) {
          setGradePool(data.allowed_grades);
        } else {
          // Varsayılan Sınıflar (Fallback)
          setGradePool([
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
        }
      } catch (err) {
        console.error("Error fetching subscription plan grades:", err);
      }
    }
    fetchGrades();
  }, [supabase, subscriptionPlanId]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await syncMutation.mutateAsync({
        full_name: profileName,
        grade: grade
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err) {
      console.error("Failed to update profile:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 p-6 md:p-10 min-h-screen overflow-y-auto pt-24 md:pt-10 relative bg-[#050814]">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[150px] opacity-20 pointer-events-none bg-gradient-to-br from-cyan-500 to-indigo-600" />
      
      <div className="max-w-5xl mx-auto relative z-10 pb-32">
        <div className="mb-10">
          <h1 className="text-3xl font-black tracking-widest text-white uppercase flex items-center gap-3">
            <User className="w-8 h-8 text-cyan-500" /> Profilim
          </h1>
          <p className="text-sm text-slate-400 mt-2 font-medium">Kahraman karakterini özelleştir, hedeflerini yönet ve gelişimini izle.</p>
        </div>

        {/* Top Profile Card */}
        <div className="bg-[#0a0f1c]/80 border border-white/5 backdrop-blur-xl rounded-3xl p-8 mb-8 shadow-2xl flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-full bg-gradient-to-l from-cyan-500/10 to-transparent pointer-events-none" />
          
          <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-gradient-to-br from-cyan-500 to-indigo-600 p-1 shrink-0 shadow-[0_0_30px_rgba(6,182,212,0.3)]">
            <div className="w-full h-full bg-slate-900 rounded-full flex items-center justify-center border-4 border-slate-900 overflow-hidden text-5xl">
              {AVATARS.find(av => av.id === activeAvatar)?.icon || "⚔️"}
            </div>
          </div>

          <div className="flex-1 w-full text-center md:text-left">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-4">
              <div>
                <h2 className="text-3xl font-bold text-white mb-1">{profileName}</h2>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 mt-2">
                  <span className="text-xs font-bold bg-cyan-500/20 text-cyan-400 px-3 py-1 rounded-full border border-cyan-500/30 uppercase tracking-widest">
                    {grade}
                  </span>
                  <span className="text-xs font-bold bg-indigo-500/20 text-indigo-300 px-3 py-1 rounded-full border border-indigo-500/30 uppercase tracking-widest flex items-center gap-1.5 shadow-[0_0_15px_rgba(99,102,241,0.15)]">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> {subscriptionPlanName}
                  </span>
                </div>
              </div>
              
              <div className="flex items-center justify-center md:justify-end gap-4">
                <div className="flex flex-col items-center bg-slate-900/50 p-3 rounded-2xl border border-white/5 min-w-[80px]">
                  <Flame className="w-6 h-6 text-orange-500 mb-1" />
                  <span className="text-lg font-black text-white">{streak}</span>
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Seri</span>
                </div>
                <div className="flex flex-col items-center bg-slate-900/50 p-3 rounded-2xl border border-white/5 min-w-[80px]">
                  <Trophy className="w-6 h-6 text-amber-500 mb-1" />
                  <span className="text-lg font-black text-white">{leaguePoints}</span>
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Puan</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-900/60 p-5 rounded-2xl border border-white/5">
              <div className="flex justify-between items-end mb-2">
                <span className="text-sm font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
                  <Star className="w-4 h-4 text-cyan-500" /> SEVİYE {level}
                </span>
                <span className="text-xs text-slate-500 font-bold">{currentLevelProgress} / 1000 XP</span>
              </div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden border border-white/5">
                <div className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 transition-all duration-1000" style={{ width: `${progressPercent}%` }} />
              </div>
              <div className="mt-2 text-right">
                <span className="text-[10px] text-slate-500 font-bold">Toplam {xp} XP</span>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Edit and Targets Form */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          
          {/* Form edit fields (Span 2) */}
          <div className="lg:col-span-2 bg-[#0a0f1c]/80 border border-white/5 backdrop-blur-xl rounded-3xl p-6 md:p-8 shadow-xl flex flex-col gap-6">
            <h3 className="text-lg font-bold text-white uppercase tracking-widest flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-cyan-500" /> Karakter Bilgileri
            </h3>

            <form onSubmit={handleSaveProfile} className="space-y-5">
              {/* Avatar Selector */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Karakter Kahramanı Seçin</label>
                <div className="grid grid-cols-4 gap-3">
                  {AVATARS.map(av => (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setActiveAvatar(av.id)}
                      className={`p-3 rounded-2xl border-2 flex flex-col items-center gap-1.5 transition-all outline-none ${
                        activeAvatar === av.id 
                          ? "bg-cyan-500/10 border-cyan-500 text-cyan-400" 
                          : "bg-slate-950 border-white/5 text-slate-400 hover:border-white/20"
                      }`}
                    >
                      <span className="text-2xl">{av.icon}</span>
                      <span className="text-[9px] font-black uppercase tracking-wider text-center">{av.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Full Name and School */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Tam İsim</label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full bg-slate-950 border border-white/5 rounded-xl p-3.5 text-xs text-slate-200 outline-none focus:border-cyan-500 transition-all font-semibold"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Okul Adı</label>
                  <input
                    type="text"
                    value={school}
                    onChange={(e) => setSchool(e.target.value)}
                    className="w-full bg-slate-950 border border-white/5 rounded-xl p-3.5 text-xs text-slate-200 outline-none focus:border-cyan-500 transition-all font-semibold"
                  />
                </div>
              </div>

              {/* Class Grade and Biography */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Sınıf Düzeyi</label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full bg-slate-950 border border-white/5 rounded-xl p-3.5 text-xs text-slate-200 outline-none focus:border-cyan-500 transition-all font-semibold cursor-pointer"
                  >
                    <option value="" disabled className="bg-slate-950 text-slate-500">Sınıf Seçiniz</option>
                    {gradePool.map((g) => (
                      <option key={g} value={g} className="bg-slate-950 text-slate-200">
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">YKS Hedef Puanı</label>
                  <input
                    type="text"
                    value={targetPuan}
                    onChange={(e) => setTargetPuan(e.target.value)}
                    className="w-full bg-slate-950 border border-white/5 rounded-xl p-3.5 text-xs text-slate-200 outline-none focus:border-cyan-500 transition-all font-semibold"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Biyografi (Hakkında)</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full h-24 bg-slate-950 border border-white/5 rounded-xl p-3.5 text-xs text-slate-200 outline-none focus:border-cyan-500 transition-all font-semibold resize-none"
                />
              </div>

              {saveSuccess && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl flex items-center gap-2 text-emerald-400 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4" /> Profil Ayarlarınız Başarıyla Kaydedildi!
                </div>
              )}

              <Button
                type="submit"
                disabled={saving}
                className="w-full py-4 text-xs font-black uppercase tracking-widest bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl shadow-lg shadow-cyan-600/10 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" /> {saving ? "Kaydediliyor..." : "Profil Bilgilerini Güncelle"}
              </Button>
            </form>
          </div>

          {/* Targets column (Span 1) */}
          <div className="flex flex-col gap-6">
            <div className="bg-[#0a0f1c]/80 border border-white/5 backdrop-blur-xl rounded-3xl p-6 shadow-xl flex flex-col gap-6">
              <h3 className="text-lg font-bold text-white uppercase tracking-widest flex items-center gap-2">
                <Target className="w-5 h-5 text-indigo-400" /> Net Hedeflerim
              </h3>

              <div className="space-y-5 text-xs font-bold text-slate-300">
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-slate-400">
                    <span>TYT Matematik</span>
                    <span>{mathTarget} / 40 Net</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="40"
                    value={mathTarget}
                    onChange={(e) => setMathTarget(Number(e.target.value))}
                    className="w-full accent-cyan-500 cursor-pointer"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center text-slate-400">
                    <span>AYT Fizik</span>
                    <span>{physicsTarget} / 14 Net</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="14"
                    value={physicsTarget}
                    onChange={(e) => setPhysicsTarget(Number(e.target.value))}
                    className="w-full accent-indigo-500 cursor-pointer"
                  />
                </div>

                <div className="bg-slate-950 border border-white/5 p-4 rounded-xl flex gap-3 text-[10px] text-slate-500 font-bold leading-relaxed">
                  <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    Bu hedefler, İleri Analitik sayfasında ilerlemenizi ve başarı oranınızı karşılaştırmak için kullanılacaktır.
                  </div>
                </div>
              </div>
            </div>

            {/* Achievement details recap */}
            <div className="bg-[#0a0f1c]/80 border border-white/5 backdrop-blur-xl rounded-3xl p-6 shadow-xl flex flex-col justify-between gap-4">
              <h3 className="text-lg font-bold text-white uppercase tracking-widest flex items-center gap-3">
                <Activity className="w-5 h-5 text-indigo-400" /> Savaş İstatistikleri
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3.5 bg-slate-900/50 rounded-2xl border border-white/5 text-xs font-semibold text-slate-300">
                  <span className="flex items-center gap-2">🛡️ Kazanılan Savaş</span>
                  <span className="font-black text-white text-sm">42</span>
                </div>
                <div className="flex items-center justify-between p-3.5 bg-slate-900/50 rounded-2xl border border-white/5 text-xs font-semibold text-slate-300">
                  <span className="flex items-center gap-2">🎯 Doğru Soru Oranı</span>
                  <span className="font-black text-white text-sm">%78</span>
                </div>
                <div className="flex items-center justify-between p-3.5 bg-slate-900/50 rounded-2xl border border-white/5 text-xs font-semibold text-slate-300">
                  <span className="flex items-center gap-2">🗺️ Fethedilen Bölge</span>
                  <span className="font-black text-white text-sm">{unlockedRegions.length}</span>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
