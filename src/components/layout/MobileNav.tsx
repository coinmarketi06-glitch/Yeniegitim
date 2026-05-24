"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Shield, Map, Trophy, User, Target, CalendarDays, Play, Settings, CreditCard,
  BarChart3, Users, FileText, HelpCircle, MessageSquare, Activity, BookOpen
} from "lucide-react";
import { navigationConfig, IconMap } from "@/config/navigation";

export type RoleType = "student" | "parent" | "teacher" | "admin" | "ogrenci" | "ogretmen" | "veli";

interface MobileNavProps {
  role: RoleType;
}

export function MobileNav({ role }: MobileNavProps) {
  const pathname = usePathname();

  // Normalize role string to match config properties
  let normalizedRole: "student" | "teacher" | "parent" | "admin" = "student";
  const r = String(role || '').toLowerCase().trim();
  if (r === "admin") normalizedRole = "admin";
  else if (r === "teacher" || r === "ogretmen" || r === "öğretmen") normalizedRole = "teacher";
  else if (r === "parent" || r === "veli") normalizedRole = "parent";

  // Admin panels do not use mobile bottom nav
  if (normalizedRole === "admin") {
    return null;
  }

  if (normalizedRole === "teacher") {
    // Render first 5 dynamic keys
    const items = navigationConfig.teacher.slice(0, 5);
    return (
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-xl border-t border-white/5 px-6 py-3 flex justify-between items-center z-50 pb-safe">
        {items.map((item) => {
          const IconComponent = IconMap[item.iconName] || BarChart3;
          return (
            <MobileNavItem 
              key={item.href}
              href={item.href} 
              icon={<IconComponent className="w-5 h-5" />} 
              label={item.label} 
              active={item.href === "/ogretmen" ? pathname === "/ogretmen" : pathname.startsWith(item.href)} 
            />
          );
        })}
      </nav>
    );
  }

  if (normalizedRole === "parent") {
    // Render first 4 dynamic keys
    const items = navigationConfig.parent.slice(0, 4);
    return (
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-xl border-t border-white/5 px-6 py-3 flex justify-between items-center z-50 pb-safe">
        {items.map((item) => {
          const IconComponent = IconMap[item.iconName] || Target;
          return (
            <MobileNavItem 
              key={item.href}
              href={item.href} 
              icon={<IconComponent className="w-6 h-6" />} 
              label={item.label} 
              active={item.href === "/veli" ? pathname === "/veli" : pathname.startsWith(item.href)} 
            />
          );
        })}
      </nav>
    );
  }

  // Default Student Mobile Nav: 2 main items + Play FAB + 2 main items
  const mainNav = navigationConfig.student.main;
  const mapItem = mainNav.find(i => i.href === "/ogrenci") || { href: "/ogrenci", label: "Harita", iconName: "Map" };
  const dashItem = mainNav.find(i => i.href === "/ogrenci/dashboard") || { href: "/ogrenci/dashboard", label: "Panel", iconName: "Activity" };
  const coursesItem = mainNav.find(i => i.href === "/ogrenci/kurslarim") || { href: "/ogrenci/kurslarim", label: "Kurslarım", iconName: "BookOpen" };
  const profileItem = mainNav.find(i => i.href === "/ogrenci/profil") || { href: "/ogrenci/profil", label: "Profil", iconName: "User" };

  const MapIcon = IconMap[mapItem.iconName] || Map;
  const DashIcon = IconMap[dashItem.iconName] || Activity;
  const CoursesIcon = IconMap[coursesItem.iconName] || BookOpen;
  const ProfileIcon = IconMap[profileItem.iconName] || User;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#0a0f1c]/95 backdrop-blur-xl border-t border-white/5 px-6 py-3 flex justify-between items-center z-50 pb-safe shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
      <MobileNavItem href={mapItem.href} icon={<MapIcon className="w-6 h-6" />} label={mapItem.label} active={pathname === mapItem.href} />
      <MobileNavItem href={dashItem.href} icon={<DashIcon className="w-6 h-6" />} label={dashItem.label} active={pathname === dashItem.href} />
      
      {/* Floating Action Button (FAB) for Battle */}
      <div className="relative -top-6">
        <Link href="/ogrenci/savas" className="flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-tr from-cyan-600 to-cyan-400 text-[#0a0f1c] shadow-[0_0_30px_rgba(34,211,238,0.5)] active:scale-95 transition-transform">
          <Play className="w-8 h-8 fill-current" />
        </Link>
      </div>

      <MobileNavItem href={coursesItem.href} icon={<CoursesIcon className="w-6 h-6" />} label={coursesItem.label} active={pathname.startsWith(coursesItem.href)} />
      <MobileNavItem href={profileItem.href} icon={<ProfileIcon className="w-6 h-6" />} label={profileItem.label} active={pathname.startsWith(profileItem.href)} />
    </nav>
  );
}

function MobileNavItem({ href, icon, label, active = false }: { href: string; icon: React.ReactNode; label: string; active?: boolean }) {
  return (
    <Link href={href} className={`flex flex-col items-center gap-1 ${active ? 'text-cyan-400' : 'text-slate-500 hover:text-slate-300'}`}>
      {icon}
      <span className="text-[10px] font-bold">{label}</span>
    </Link>
  );
}
