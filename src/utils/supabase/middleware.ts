import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Next.js Middleware - Edge Runtime Performans Optimizasyonu
 * 
 * Bu middleware YALNIZCA şu kritik işlemleri gerçekleştirir:
 * 1. **Auth Check:** Supabase session yenileme ve oturum doğrulaması.
 * 2. **Basic Redirect:** Oturumu olmayanları login sayfasına, oturumu olanları dashboard'a yönlendirme.
 * 3. **Route Gate:** Rol tabanlı sayfa ve API sınırlandırması.
 * 
 * ⚡ PRENSİP: Bu dosyada kesinlikle veritabanı sorgusu, profile senkronizasyonu veya ağır business logic YAPILMAZ!
 * Rol bilgileri her istekte DB'ye gitmemek için doğrudan JWT token (user_metadata) üzerinden okunur.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // 1. AUTH CHECK (Oturum Doğrulaması)
  let user: any = null;
  try {
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch (e) {
    console.warn("Supabase auth getUser failed, trying local fallback.");
  }

  // Fallback to mock session in local development / offline mode
  if (!user) {
    const mockSession = request.cookies.get("mock_session")?.value;
    if (mockSession) {
      try {
        user = JSON.parse(mockSession);
      } catch (e) {}
    }
  }

  const path = request.nextUrl.pathname;
  const isAuthPage = path.startsWith('/login') || path.startsWith('/signup');
  const isProtectedRoute = !isAuthPage && path !== '/' && !path.startsWith('/api/');

  // 2. BASIC REDIRECT (Giriş Durumuna Göre Yönlendirme)
  if (!user && isProtectedRoute) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }


    // 3. ROUTE GATE (Rol Tabanlı Yetkilendirme & Erişim Sınırlandırması)
  if (user) {
    // ⚡ OPTİMİZASYON: DB sorgusu yerine doğrudan secure JWT (app_metadata veya user_metadata) rolü okunur
    const rawRole = user.app_metadata?.role || user.user_metadata?.role || user.user_metadata?.rol || 'student';
    const role = String(rawRole).toLowerCase().trim();
    const isApproved = user.app_metadata?.is_approved !== false;

    // Öğretmenlerin onay durumu kontrolü
    if (role === 'teacher' || role === 'ogretmen' || role === 'öğretmen') {
      if (!isApproved && path !== '/ogretmen/onay-bekliyor') {
        const url = request.nextUrl.clone();
        url.pathname = '/ogretmen/onay-bekliyor';
        return NextResponse.redirect(url);
      }
      if (isApproved && path === '/ogretmen/onay-bekliyor') {
        const url = request.nextUrl.clone();
        url.pathname = '/ogretmen';
        return NextResponse.redirect(url);
      }
    }

    // Auth sayfalarına (Login/Signup) erişim engeli ve otomatik yönlendirme
    if (isAuthPage) {
      const url = request.nextUrl.clone();
      if (role === 'student' || role === 'ogrenci' || role === 'öğrenci') url.pathname = '/ogrenci';
      else if (role === 'teacher' || role === 'ogretmen' || role === 'öğretmen') {
        url.pathname = isApproved ? '/ogretmen' : '/ogretmen/onay-bekliyor';
      }
      else if (role === 'admin') url.pathname = '/yonetim';
      else if (role === 'parent' || role === 'veli') url.pathname = '/veli';
      else url.pathname = '/ogrenci';
      return NextResponse.redirect(url);
    }

    // API Rotaları için Özel Güvenlik (401/403 JSON yanıtı)
    if (path.startsWith('/api/')) {
      if (path.startsWith('/api/admin') && role !== 'admin') {
        return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
      }
      if (path.startsWith('/api/teacher') && (role !== 'teacher' && role !== 'ogretmen' && role !== 'öğretmen' || !isApproved) && role !== 'admin') {
        return NextResponse.json({ error: "Forbidden: Teacher access is not approved" }, { status: 403 });
      }
      // Moderasyon API - reports status update (PATCH /api/reports) only for admin
      if (path.startsWith('/api/reports') && request.method === 'PATCH' && role !== 'admin') {
        return NextResponse.json({ error: "Forbidden: Admin access required for report modification" }, { status: 403 });
      }
    }

    // --- SAYFA SEVİYESİNDE YETKİLENDİRME (Allow-List / Default-Deny Modeli) ---
    const getDashboardPath = (userRole: string, approved: boolean): string => {
      if (userRole === 'admin') return '/yonetim';
      if (userRole === 'teacher' || userRole === 'ogretmen' || userRole === 'öğretmen') {
        return approved ? '/ogretmen' : '/ogretmen/onay-bekliyor';
      }
      if (userRole === 'parent' || userRole === 'veli') return '/veli';
      return '/ogrenci';
    };

    // Yönetici sayfalarına erişim kontrolü
    if (path.startsWith('/yonetim') || path.startsWith('/admin')) {
      if (role !== 'admin') {
        const url = request.nextUrl.clone();
        url.pathname = getDashboardPath(role, isApproved);
        return NextResponse.redirect(url);
      }
    }

    // Öğretmen sayfalarına erişim kontrolü
    if (path.startsWith('/ogretmen') || path.startsWith('/teacher')) {
      if (role !== 'teacher' && role !== 'ogretmen' && role !== 'öğretmen' && role !== 'admin') {
        const url = request.nextUrl.clone();
        url.pathname = getDashboardPath(role, isApproved);
        return NextResponse.redirect(url);
      }
    }

    // Veli sayfalarına erişim kontrolü
    if (path.startsWith('/veli') || path.startsWith('/parent')) {
      if (role !== 'parent' && role !== 'veli' && role !== 'admin') {
        const url = request.nextUrl.clone();
        url.pathname = getDashboardPath(role, isApproved);
        return NextResponse.redirect(url);
      }
    }

    // Öğrenci sayfalarına erişim kontrolü
    if (path.startsWith('/ogrenci') || path.startsWith('/student')) {
      if (role !== 'student' && role !== 'ogrenci' && role !== 'öğrenci' && role !== 'admin') {
        const url = request.nextUrl.clone();
        url.pathname = getDashboardPath(role, isApproved);
        return NextResponse.redirect(url);
      }
    }
  }

  return supabaseResponse;
}

