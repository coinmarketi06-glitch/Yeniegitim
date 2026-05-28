import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";

export const dynamic = "force-dynamic";

export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return new NextResponse("Not Found", { status: 404 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    return NextResponse.json({ 
      error: "Supabase URL veya Service Role Key bulunamadı (.env.local dosyasını kontrol edin)." 
    }, { status: 500 });
  }

  // Service role yetkileriyle client oluşturuyoruz (auth yetkilerini değiştirebilmek için)
  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });

  const email = process.env.ADMIN_DEV_EMAIL || "admin@kapasitemax.com";
  const password = process.env.ADMIN_DEV_PASSWORD || crypto.randomBytes(16).toString("hex");
  const fullName = "KapasiteMax Yönetici";

  try {
    // 1. Önce kullanıcının zaten var olup olmadığını kontrol edelim
    const { data: users, error: listError } = await supabase.auth.admin.listUsers();
    if (listError) {
      return NextResponse.json({ error: "Kullanıcı listesi okunamadı: " + listError.message }, { status: 500 });
    }

    const existingUser = users.users.find(u => u.email === email);

    if (existingUser) {
      // Zaten varsa rolünü admin yapalım
      const { error: updateError } = await supabase.auth.admin.updateUserById(
        existingUser.id,
        {
          user_metadata: { role: 'admin', rol: 'admin', ad_soyad: fullName },
          app_metadata: { role: 'admin' }
        }
      );

      if (updateError) {
        return NextResponse.json({ error: "Kullanıcı güncellenemedi: " + updateError.message }, { status: 500 });
      }

      // Profiles tablosunu da güncelleyelim
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
          id: existingUser.id,
          email: email,
          ad_soyad: fullName,
          rol: 'Admin'
        });

      return NextResponse.json({ 
        message: "Mevcut kullanıcı yönetici (admin) yapıldı.",
        user: { email, role: 'admin' },
        profileError: profileError ? profileError.message : null
      });
    }

    // 2. Kullanıcı yoksa yeni oluşturalım
    const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
      email: email,
      password: password,
      email_confirm: true,
      user_metadata: { role: 'admin', rol: 'admin', ad_soyad: fullName },
      app_metadata: { role: 'admin' }
    });

    if (createError) {
      return NextResponse.json({ error: "Yönetici oluşturulamadı: " + createError.message }, { status: 500 });
    }

    // Profiles tablosuna da ekleyelim
    const { error: profileError } = await supabase
      .from('profiles')
      .upsert({
        id: newUser.user.id,
        email: email,
        ad_soyad: fullName,
        rol: 'Admin'
      });

    return NextResponse.json({
      message: "Yeni yönetici (admin) başarıyla oluşturuldu.",
      credentials: {
        email: email,
        password: password,
        role: 'admin'
      },
      profileError: profileError ? profileError.message : null
    });

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
