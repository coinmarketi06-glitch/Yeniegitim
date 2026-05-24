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
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isAuthPage = path.startsWith('/login') || path.startsWith('/signup');
  const isDevApi = path.startsWith('/api/dev') && process.env.NODE_ENV !== 'production';
  const isProtectedRoute = !isAuthPage && !isDevApi && path !== '/';

  // 2. BASIC REDIRECT (Giriş Durumuna Göre Yönlendirme)
  if (!user && isProtectedRoute) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }


    // 3. ROUTE GATE (Rol Tabanlı Yetkilendirme & Erişim Sınırlandırması)
  if (user) {
    // ⚡ OPTİMİZASYON: DB sorgusu yerine doğrudan secure JWT (app_metadata) rolü okunur
    const rawRole = user.app_metadata?.role || 'student';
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
    }

    // Öğrencilerin öğretmen/yönetim rotalarına girmesini engelle
    if ((role === 'student' || role === 'ogrenci' || role === 'öğrenci') && (path.startsWith('/ogretmen') || path.startsWith('/yonetim') || path.startsWith('/veli') || path.startsWith('/teacher') || path.startsWith('/admin') || path.startsWith('/parent'))) {
      const url = request.nextUrl.clone();
      url.pathname = '/ogrenci';
      return NextResponse.redirect(url);
    }
    
    // Öğretmenlerin yönetim rotalarına girmesini engelle
    if ((role === 'teacher' || role === 'ogretmen' || role === 'öğretmen') && (path.startsWith('/yonetim') || path.startsWith('/admin'))) {
      const url = request.nextUrl.clone();
      url.pathname = '/ogretmen';
      return NextResponse.redirect(url);
    }

    // Velilerin yetkisi dışındaki rotalara girmesini engelle
    if ((role === 'parent' || role === 'veli') && !(path.startsWith('/veli') || path.startsWith('/parent')) && path !== '/') {
      const url = request.nextUrl.clone();
      url.pathname = '/veli';
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}

