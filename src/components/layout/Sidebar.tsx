"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Shield, Map, Trophy, Settings, User, BookOpen, Users,
  BarChart3, MessageSquare, CalendarDays, FileText, Server,
  Building2, CreditCard, ShieldAlert, SearchCode, Activity,
  Target, Play, Star, HelpCircle, Send, Bell, LogOut
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { createClient } from "@/utils/supabase/client";
import { navigationConfig, IconMap } from "@/config/navigation";
import { useProgressionStore } from "@/features/progression";
import { PLAN_ENTITLEMENTS } from "@/components/subscription/AccessGate";


export type RoleType = "student" | "teacher" | "parent" | "admin" | "ogrenci" | "ogretmen" | "veli";

interface SidebarProps {
  role: RoleType;
}

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const [profile, setProfile] = useState<any>(null);
  const supabase = createClient();

  const subscriptionPlanId = useProgressionStore((state) => state.subscriptionPlanId) || "free";
  const subscriptionExpiresAt = useProgressionStore((state) => state.subscriptionExpiresAt);
  const isExpired = subscriptionExpiresAt ? new Date(subscriptionExpiresAt) < new Date() : false;
  const effectivePlanId = isExpired ? "free" : subscriptionPlanId;
  const userEntitlements = PLAN_ENTITLEMENTS[effectivePlanId] || ["video", "pdf", "quiz"];

  const ROUTE_REQUIRED_ENTITLEMENT: Record<string, string> = {
    "/ogrenci/canli-dersler": "live_lesson",
    "/ogrenci/odevler": "homework",
    "/ogrenci/tekrar-sistemi": "coaching",
    "/ogrenci/rehberlik": "club",
  };

  const isRouteAllowed = (href: string) => {
    const required = ROUTE_REQUIRED_ENTITLEMENT[href];
    if (!required) return true;
    return userEntitlements.includes(required);
  };


  // Normalize role string to match config properties
  let normalizedRole: "student" | "teacher" | "parent" | "admin" = "student";
  const r = String(role || '').toLowerCase().trim();
  if (r === "admin") normalizedRole = "admin";
  else if (r === "teacher" || r === "ogretmen" || r === "öğretmen") normalizedRole = "teacher";
  else if (r === "parent" || r === "veli") normalizedRole = "parent";

  useEffect(() => {
    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        if (data) {
          let updatedProfile = { ...data };
          const dbRole = String(data.role || data.rol || '').toLowerCase().trim();
          if (dbRole === 'teacher' || dbRole === 'ogretmen' || dbRole === 'öğretmen') {
            const { data: classesData } = await supabase
              .from('classes')
              .select('subject')
              .eq('teacher_id', user.id);
            if (classesData && classesData.length > 0) {
              const uniqueSubjects = Array.from(new Set(classesData.map(c => c.subject))).filter(Boolean);
              if (uniqueSubjects.length > 0) {
                updatedProfile.subject = uniqueSubjects.join(" & ");
              }
            }
          }
          setProfile(updatedProfile);
        }
      }
    }
    loadProfile();
  }, []);

  const renderNavItems = () => {
    switch (normalizedRole) {
      case "student": {
        const studentNav = navigationConfig.student;
        return (
          <>
            <div className="px-3 py-1.5 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Öğrenci Paneli</div>
            <div className="flex flex-col gap-0.5 max-h-[calc(100vh-140px)] overflow-y-auto pr-1 custom-scrollbar">
              {studentNav.main.filter(item => isRouteAllowed(item.href)).map((item) => {
                const IconComponent = IconMap[item.iconName] || Map;
                return (
                  <NavItem
                    key={item.href}
                    href={item.href}
                    icon={<IconComponent className="w-5 h-5" />}
                    label={item.label}
                    badge={item.badge}
                    active={item.href === "/ogrenci" ? pathname === "/ogrenci" : pathname.startsWith(item.href)}
                  />
                );
              })}

              <div className="border-t border-white/5 my-3 pt-3" />
              <div className="px-3 py-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Savaş Modları</div>
              {studentNav.gaming.filter(item => isRouteAllowed(item.href)).map((item) => {
                const IconComponent = IconMap[item.iconName] || Shield;
                return (
                  <NavItem
                    key={item.href}
                    href={item.href}
                    icon={<IconComponent className="w-5 h-5" />}
                    label={item.label}
                    active={pathname.startsWith(item.href)}
                  />
                );
              })}
            </div>

          </>
        );
      }
      case "teacher": {
        const teacherNav = navigationConfig.teacher;
        return (
          <>
            <div className="px-3 py-1.5 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Öğretmen Paneli</div>
            <div className="flex flex-col gap-0.5 max-h-[calc(100vh-230px)] overflow-y-auto pr-1 custom-scrollbar">
              {teacherNav.map((item) => {
                const IconComponent = IconMap[item.iconName] || BookOpen;
                return (
                  <NavItem
                    key={item.href}
                    href={item.href}
                    icon={<IconComponent className="w-4 h-4" />}
                    label={item.label}
                    active={item.href === "/ogretmen" ? pathname === "/ogretmen" : pathname.startsWith(item.href)}
                    isSaaS
                  />
                );
              })}
            </div>
          </>
        );
      }
      case "parent": {
        const parentNav = navigationConfig.parent;
        return (
          <div className="flex flex-col gap-0.5">
            {parentNav.map((item) => {
              const IconComponent = IconMap[item.iconName] || Target;
              return (
                <NavItem
                  key={item.href}
                  href={item.href}
                  icon={<IconComponent className="w-5 h-5" />}
                  label={item.label}
                  badge={item.badge}
                  active={item.href === "/veli" ? pathname === "/veli" : pathname.startsWith(item.href)}
                />
              );
            })}
          </div>
        );
      }
      case "admin": {
        const adminNav = navigationConfig.admin;
        return (
          <div className="space-y-6 pb-12">
            <div>
              <div className="px-6 mb-2 text-xs font-bold text-slate-600 uppercase tracking-wider">Genel</div>
              <div className="space-y-0.5">
                {adminNav.general.map((item) => {
                  const IconComponent = IconMap[item.iconName] || Activity;
                  return (
                    <NavItem
                      key={item.href}
                      href={item.href}
                      icon={<IconComponent className="w-4 h-4" />}
                      label={item.label}
                      active={item.href === "/yonetim" ? pathname === "/yonetim" : pathname.startsWith(item.href)}
                      isAdmin
                    />
                  );
                })}
              </div>
            </div>

            <div>
              <div className="px-6 mb-2 text-xs font-bold text-slate-600 uppercase tracking-wider">Kullanıcılar</div>
              <div className="space-y-0.5">
                {adminNav.users.map((item) => {
                  const IconComponent = IconMap[item.iconName] || Users;
                  return (
                    <NavItem
                      key={item.href}
                      href={item.href}
                      icon={<IconComponent className="w-4 h-4" />}
                      label={item.label}
                      active={pathname.startsWith(item.href)}
                      isAdmin
                    />
                  );
                })}
              </div>
            </div>

            <div>
              <div className="px-6 mb-2 text-xs font-bold text-slate-600 uppercase tracking-wider">Eğitim</div>
              <div className="space-y-0.5">
                {adminNav.education.map((item) => {
                  const IconComponent = IconMap[item.iconName] || BookOpen;
                  return (
                    <NavItem
                      key={item.href}
                      href={item.href}
                      icon={<IconComponent className="w-4 h-4" />}
                      label={item.label}
                      active={pathname.startsWith(item.href)}
                      isAdmin
                    />
                  );
                })}
              </div>
            </div>

            <div>
              <div className="px-6 mb-2 text-xs font-bold text-slate-600 uppercase tracking-wider">Finans</div>
              <div className="space-y-0.5">
                {adminNav.finance.map((item) => {
                  const IconComponent = IconMap[item.iconName] || CreditCard;
                  return (
                    <NavItem
                      key={item.href}
                      href={item.href}
                      icon={<IconComponent className="w-4 h-4" />}
                      label={item.label}
                      active={pathname.startsWith(item.href)}
                      isAdmin
                    />
                  );
                })}
              </div>
            </div>

            <div>
              <div className="px-6 mb-2 text-xs font-bold text-slate-600 uppercase tracking-wider">İzleme & Raporlar</div>
              <div className="space-y-0.5">
                {adminNav.reports.map((item) => {
                  const IconComponent = IconMap[item.iconName] || BarChart3;
                  return (
                    <NavItem
                      key={item.href}
                      href={item.href}
                      icon={<IconComponent className="w-4 h-4" />}
                      label={item.label}
                      active={pathname.startsWith(item.href)}
                      isAdmin
                    />
                  );
                })}
              </div>
            </div>
          </div>
        );
      }
    }
  };

  const getSidebarStyles = () => {
    switch (normalizedRole) {
      case "admin":
        return "w-64 bg-[#0a0a0a] border-slate-800/60";
      case "teacher":
        return "w-64 bg-slate-950 border-slate-800";
      case "parent":
        return "w-64 bg-slate-900/50 border-white/5";
      default:
        return "w-20 lg:w-64 bg-[#0a0f1c]/80 border-white/5 backdrop-blur-xl";
    }
  };

  const getLogo = () => {
    switch (normalizedRole) {
      case "admin":
        return (
          <div className="h-16 flex items-center px-6 border-b border-slate-800/60 w-full mb-6">
            <div className="w-8 h-8 rounded bg-indigo-600 flex items-center justify-center mr-3">
              <Server className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">Fetih<span className="text-indigo-400 font-light">Admin</span></span>
          </div>
        );
      case "teacher":
        return (
          <div className="mb-10 w-full flex items-center px-4 pt-4">
            <div className="w-8 h-8 rounded-md bg-cyan-600 flex items-center justify-center mr-3">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-100">Fetih<span className="text-cyan-500 font-light">Edu</span></span>
          </div>
        );
      case "parent":
        return (
          <div className="mb-12 w-full flex justify-start items-center pt-6 px-6">
            <span className="text-2xl font-bold tracking-tight text-white">Fetih<span className="text-cyan-500 font-light">Veli</span></span>
          </div>
        );
      default:
        return (
          <div className="mb-12 w-full flex justify-center lg:justify-start items-center pt-4 px-4">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <span className="hidden lg:block ml-4 text-xl font-bold tracking-widest text-white">FETİH</span>
          </div>
        );
    }
  };

  return (
    <nav className={`hidden md:flex flex-col border-r shrink-0 z-20 ${getSidebarStyles()}`}>
      {getLogo()}

      <div className={`flex-1 w-full overflow-y-auto ${normalizedRole === 'admin' ? '' : normalizedRole === 'teacher' ? 'px-4' : 'px-4 space-y-2'}`}>
        {renderNavItems()}
      </div>

      {/* Footer Content */}
      {normalizedRole === "teacher" && (
        <div className="mt-auto border-t border-slate-800 pt-4 pb-4 px-4 flex flex-col gap-1">
          <NavItem href="/ogretmen/ayarlar" icon={<Settings className="w-4 h-4" />} label="Ayarlar" active={pathname.startsWith("/ogretmen/ayarlar")} isSaaS />
          <button
            onClick={async () => {
              const { logout } = await import("@/app/auth/actions");
              await logout();
            }}
            className="w-full flex items-center px-3 py-2 rounded-lg transition-colors text-sm font-medium text-rose-400 hover:bg-rose-500/10 hover:text-rose-350 cursor-pointer text-left"
          >
            <span className="mr-3"><LogOut className="w-4 h-4" /></span>
            Güvenli Çıkış
          </button>
          <div className="mt-4 px-3 flex items-center gap-3">
            <Avatar
              fallbackInitials={profile?.full_name ? profile.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase() : "MK"}
              level={0}
              size="sm"
            />
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-semibold text-slate-200 truncate" title={profile?.full_name || "Öğretmen"}>
                {profile?.full_name || "Yükleniyor..."}
              </span>
              <span className="text-xs text-slate-500 truncate">
                {profile?.subject ? `${profile.subject} Öğretmeni` : "Eğitmen"}
              </span>
            </div>
          </div>
        </div>
      )}

      {normalizedRole === "admin" && (
        <div className="p-4 border-t border-slate-800/60 flex flex-col gap-1">
          <NavItem href="/yonetim/ayarlar" icon={<Settings className="w-4 h-4" />} label="Sistem Ayarları" active={pathname.startsWith("/yonetim/ayarlar")} isAdmin />
          <button
            onClick={async () => {
              const { logout } = await import("@/app/auth/actions");
              await logout();
            }}
            className="w-full flex items-center px-6 py-2.5 transition-colors text-sm font-medium border-l-2 border-transparent text-rose-400 hover:bg-rose-500/10 hover:text-rose-350 cursor-pointer"
          >
            <span className="mr-3"><LogOut className="w-4 h-4" /></span>
            Güvenli Çıkış
          </button>
        </div>
      )}
    </nav>
  );
}

// Internal NavItem for Sidebar
function NavItem({ href, icon, label, active = false, badge, isSaaS = false, isAdmin = false }: { href: string; icon: React.ReactNode; label: string; active?: boolean; badge?: string; isSaaS?: boolean; isAdmin?: boolean }) {
  if (isAdmin) {
    return (
      <Link href={href} className={`w-full flex items-center px-6 py-2.5 transition-colors text-sm font-medium border-l-2 ${active ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400 hover:bg-slate-900 hover:text-slate-200'}`}>
        <span className="mr-3">{icon}</span>
        {label}
        {badge && (
          <span className="ml-auto bg-slate-800 text-slate-300 border border-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-md">
            {badge}
          </span>
        )}
      </Link>
    );
  }

  if (isSaaS) {
    return (
      <Link href={href} className={`w-full flex items-center px-3 py-2.5 rounded-lg transition-colors text-sm font-medium ${active ? 'bg-cyan-900/20 text-cyan-400' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}`}>
        <span className="mr-3">{icon}</span>
        {label}
        {badge && (
          <span className="ml-auto bg-cyan-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            {badge}
          </span>
        )}
      </Link>
    );
  }

  // Gaming/Student/Parent Style
  return (
    <Link href={href} className={`w-full flex items-center justify-center lg:justify-start gap-4 px-4 py-3.5 rounded-xl transition-all duration-200 outline-none focus:ring-2 focus:ring-cyan-500/50 ${active ? 'bg-cyan-500/10 border border-cyan-500/20 text-cyan-400' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent'}`}>
      <div>{icon}</div>
      <span className="hidden lg:block font-semibold text-sm tracking-wide">{label}</span>
      {badge && (
        <span className="hidden lg:block ml-auto bg-cyan-500 text-slate-900 text-[10px] font-black px-2 py-0.5 rounded-full">
          {badge}
        </span>
      )}
    </Link>
  );
}
