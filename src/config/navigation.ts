import { 
  Shield, Map, Trophy, Settings, User, BookOpen, Users, 
  BarChart3, MessageSquare, CalendarDays, FileText, Server, 
  CreditCard, ShieldAlert, SearchCode, Activity,
  Target, Play, Star, HelpCircle, Send, Bell
} from "lucide-react";
import React from "react";

export type RoleType = "student" | "teacher" | "parent" | "admin";

export interface NavItemConfig {
  href: string;
  label: string;
  iconName: string;
  badge?: string;
  isSaaS?: boolean;
}

export interface AdminNavigation {
  general: NavItemConfig[];
  users: NavItemConfig[];
  education: NavItemConfig[];
  finance: NavItemConfig[];
  reports: NavItemConfig[];
}

export interface StudentNavigation {
  main: NavItemConfig[];
  gaming: NavItemConfig[];
}

export interface NavigationConfig {
  admin: AdminNavigation;
  teacher: NavItemConfig[];
  student: StudentNavigation;
  parent: NavItemConfig[];
}

// Icon mappings to retrieve Lucide icons dynamically based on strings
export const IconMap: Record<string, React.ComponentType<any>> = {
  Shield,
  Map,
  Trophy,
  Settings,
  User,
  BookOpen,
  Users,
  BarChart3,
  MessageSquare,
  CalendarDays,
  FileText,
  Server,
  CreditCard,
  ShieldAlert,
  SearchCode,
  Activity,
  Target,
  Play,
  Star,
  HelpCircle,
  Send,
  Bell
};

// Central navigation routes configuration
export const navigationConfig: NavigationConfig = {
  admin: {
    general: [
      { href: "/yonetim/dashboard", label: "Dashboard", iconName: "Activity" },
      { href: "/yonetim/bildirimler", label: "Bildirimler", iconName: "Send" },
      { href: "/yonetim/support", label: "Destek Talepleri", iconName: "MessageSquare" }
    ],
    users: [
      { href: "/yonetim/ogretmenler", label: "Öğretmenler", iconName: "Users" },
      { href: "/yonetim/ogrenciler", label: "Öğrenciler", iconName: "User" },
      { href: "/yonetim/veliler", label: "Veliler", iconName: "Users" }
    ],
    education: [
      { href: "/yonetim/kurslar", label: "Kurslar", iconName: "BookOpen" },
      { href: "/yonetim/canli-dersler", label: "Canlı Dersler", iconName: "CalendarDays" },
      { href: "/yonetim/sinavlar", label: "Sınavlar", iconName: "FileText" },
      { href: "/yonetim/quizler", label: "Quizler", iconName: "HelpCircle" },
      { href: "/yonetim/soru-bankasi", label: "Soru Bankası", iconName: "SearchCode" }
    ],
    finance: [
      { href: "/yonetim/odemeler", label: "Ödemeler", iconName: "CreditCard" },
      { href: "/yonetim/abonelikler", label: "Abonelikler", iconName: "CreditCard" },
      { href: "/yonetim/kuponlar", label: "Kuponlar", iconName: "Star" }
    ],
    reports: [
      { href: "/yonetim/analytics", label: "Analytics", iconName: "BarChart3" },
      { href: "/yonetim/raporlar", label: "Raporlar", iconName: "FileText" },
      { href: "/yonetim/audit-logs", label: "Güvenlik Logları", iconName: "ShieldAlert" }
    ]
  },
  teacher: [
    { href: "/ogretmen/dashboard", label: "Dashboard", iconName: "BarChart3" },
    { href: "/ogretmen/profil", label: "Profilim", iconName: "User" },
    { href: "/ogretmen/kurslar", label: "Kurs Yönetimi", iconName: "BookOpen" },
    { href: "/ogretmen/canli-dersler", label: "Canlı Dersler", iconName: "Activity" },
    { href: "/ogretmen/bil-ve-fethet", label: "Bil ve Fethet", iconName: "Map", badge: "Oyun" },
    { href: "/ogretmen/sinavlar", label: "Sınavlar", iconName: "FileText" },
    { href: "/ogretmen/quizler", label: "Quizler", iconName: "HelpCircle" },
    { href: "/ogretmen/soru-bankasi", label: "Soru Bankası", iconName: "SearchCode" },
    { href: "/ogretmen/ogrenciler", label: "Öğrencilerim", iconName: "Users" },
    { href: "/ogretmen/analytics", label: "İstatistik & Analitik", iconName: "Target" },
    { href: "/ogretmen/bildirimler", label: "Bildirim Gönder", iconName: "Bell" },
    { href: "/ogretmen/raporlar", label: "Raporlama", iconName: "FileText" }
  ],
  student: {
    main: [
      { href: "/ogrenci", label: "Harita", iconName: "Map" },
      { href: "/ogrenci/dashboard", label: "Dashboard", iconName: "Activity" },
      { href: "/ogrenci/kurslarim", label: "Kurslarım", iconName: "BookOpen" },
      { href: "/ogrenci/canli-dersler", label: "Canlı Dersler", iconName: "Play" },
      { href: "/ogrenci/sinavlar", label: "Sınavlar", iconName: "FileText" },
      { href: "/ogrenci/quizler", label: "Quizler", iconName: "HelpCircle" },
      { href: "/ogrenci/tekrar-sistemi", label: "Tekrar Sistemi", iconName: "Target", badge: "AI" },
      { href: "/ogrenci/odevler", label: "Ödevler", iconName: "CalendarDays" },
      { href: "/ogrenci/analytics", label: "Analytics", iconName: "BarChart3" },
      { href: "/ogrenci/raporlar", label: "Raporlarım", iconName: "FileText" },
      { href: "/ogrenci/bildirimler", label: "Bildirimler", iconName: "Bell" },
      { href: "/ogrenci/abonelik", label: "Abonelik", iconName: "CreditCard" },
      { href: "/ogrenci/profil", label: "Profilim", iconName: "User" },
      { href: "/ogrenci/ayarlar", label: "Ayarlar", iconName: "Settings" }
    ],
    gaming: [
      { href: "/ogrenci/bil-ve-fethet", label: "Bil ve Fethet", iconName: "Swords" },
      { href: "/ogrenci/karakterler", label: "Kahramanlar", iconName: "Shield" },
      { href: "/ogrenci/ligler", label: "Ligler", iconName: "Trophy" },
      { href: "/ogrenci/rehberlik", label: "Rehberlik", iconName: "Users" }
    ]
  },
  parent: [
    { href: "/veli", label: "Gelişim Özeti", iconName: "Target" },
    { href: "/veli/program", label: "Ders Programı", iconName: "CalendarDays" },
    { href: "/veli/raporlar", label: "Karneler & Raporlar", iconName: "FileText", badge: "Yeni" },
    { href: "/veli/bildirimler", label: "Bildirimler", iconName: "MessageSquare", badge: "1" },
    { href: "/veli/abonelik", label: "Abonelik ve Fatura", iconName: "CreditCard" },
    { href: "/veli/ayarlar", label: "Profil Ayarları", iconName: "User" }
  ]
};
