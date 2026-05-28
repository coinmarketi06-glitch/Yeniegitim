"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Flame, Zap, Bell, AlertTriangle, ArrowUpCircle, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { RoleType } from "./Sidebar";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useProgressionStore, useProgressionData } from "@/features/progression";
import { NotificationCenter } from "@/features/notifications";

interface TopHeaderProps {
  role: RoleType;
}

const notifications = [
  { id: 1, type: "danger", title: "Streak Tehlikede!", message: "Ateşin sönmek üzere! Serini kaybetmemek için hemen bir savaş kazan.", time: "10 dk önce", read: false },
  { id: 2, type: "reward", title: "Lig Yükselmesi", message: "Tebrikler! Mükemmel performansınla Gümüş Lig'e terfi ettin.", time: "2 saat önce", read: false },
  { id: 3, type: "info", title: "Yeni Görevler", message: "Günlük görevlerin yenilendi. XP kazanmak için hemen başla.", time: "4 saat önce", read: true },
];

export function TopHeader({ role }: TopHeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const { user } = useAuth();
  
  // Normalize role string
  let normalizedRole: "student" | "teacher" | "parent" | "admin" = "student";
  const r = String(role || '').toLowerCase().trim();
  if (r === "admin") normalizedRole = "admin";
  else if (r === "teacher" || r === "ogretmen" || r === "öğretmen") normalizedRole = "teacher";
  else if (r === "parent" || r === "veli") normalizedRole = "parent";
  
  // Hydrate data on the layout level (TopHeader is on every page for student)
  useProgressionData(normalizedRole !== "admin" && normalizedRole !== "teacher");
  
  const xp = useProgressionStore((state) => state.xp);
  const level = useProgressionStore((state) => state.level);
  const streak = useProgressionStore((state) => state.streak);
  const subscriptionPlanName = useProgressionStore((state) => state.subscriptionPlanName);

  // Parent Mobile Header
  if (normalizedRole === "parent") {
    return (
      <header className="md:hidden sticky top-0 z-30 bg-slate-900/90 backdrop-blur-xl border-b border-white/5 px-6 py-4 flex justify-between items-center">
        <span className="text-xl font-bold tracking-tight text-white">KapasiteMax<span className="text-cyan-500 font-light"> Veli</span></span>
        <NotificationCenter userId={user?.id} />
      </header>
    );
  }

  // Teacher/Admin usually have specific headers or none in our current design
  if (normalizedRole === "teacher" || normalizedRole === "admin") {
    return null; 
  }

  // Default Student Header
  const progressPercent = (xp % 1000) / 10; // Simple calc: 1000 XP per level

  return (
    <header className="sticky top-0 h-20 border-b border-white/5 bg-[#0a0f1c]/80 backdrop-blur-xl flex items-center justify-between px-6 md:px-12 z-30">
      <div className="flex items-center gap-6">
        <Avatar fallbackInitials="MS" level={level} title="Akıncı" size="sm" />
        <div className="hidden md:flex flex-col w-64">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Seviye {level} İlerlemesi</span>
            <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-[9px] font-black text-indigo-300 uppercase tracking-widest shadow-[0_0_15px_rgba(99,102,241,0.2)]">
              {subscriptionPlanName}
            </span>
          </div>
          <ProgressBar progress={progressPercent} color="blue" showValue />
        </div>
      </div>
      
      <div className="flex items-center gap-4 md:gap-6 relative">
        {/* Notification Center */}
        <NotificationCenter userId={user?.id} />

        <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-slate-900/50 rounded-full border border-white/10 shadow-inner group cursor-pointer hover:bg-slate-800 transition-all">
          <Flame className="w-5 h-5 text-orange-500 drop-shadow-[0_0_8px_rgba(249,115,22,0.6)] group-hover:scale-110 transition-transform" />
          <span className="font-bold text-slate-200">{streak} <span className="hidden md:inline">Gün Serisi</span></span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-slate-900/50 rounded-full border border-white/10 shadow-inner group cursor-pointer hover:bg-slate-800 transition-all">
          <Zap className="w-5 h-5 text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.6)] group-hover:scale-110 transition-transform" />
          <span className="font-bold text-slate-200">{xp} <span className="hidden md:inline">XP</span></span>
        </div>
      </div>
    </header>
  );
}
