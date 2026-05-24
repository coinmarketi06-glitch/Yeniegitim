import { NextResponse } from "next/server";
import crypto from "crypto";

export const dynamic = "force-dynamic";

// HMAC için kullanılacak gizli anahtar
const SECRET_KEY = process.env.MEDIA_HMAC_SECRET;

export async function GET(request: Request) {
  try {
    if (!SECRET_KEY) {
      console.error("CRITICAL SECURITY ERROR: MEDIA_HMAC_SECRET is not configured!");
      return NextResponse.json({ error: "Sunucu yapılandırma hatası." }, { status: 500 });
    }

    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");

    if (!token) {
      return NextResponse.json({ error: "Erişim anahtarı (token) eksik." }, { status: 400 });
    }

    // 1. Token'ı Base64URL'den çözüp JSON nesnesine çevirelim
    let tokenData: any;
    try {
      const decodedStr = Buffer.from(token, "base64url").toString("utf8");
      tokenData = JSON.parse(decodedStr);
    } catch (err) {
      return NextResponse.json({ error: "Geçersiz token formatı." }, { status: 400 });
    }

    const { id, url, exp, sig } = tokenData;

    if (!id || !url || !exp || !sig) {
      return NextResponse.json({ error: "Eksik token bilgileri." }, { status: 400 });
    }

    // 2. Zaman Aşımı Kontrolü (Expiration Check)
    const currentTime = Math.floor(Date.now() / 1000);
    if (currentTime > exp) {
      return NextResponse.json(
        { error: "Token Expired", message: "Bu içeriğin erişim süresi (15 dakika) dolmuş. Lütfen sayfayı yenileyip tekrar deneyin." },
        { status: 403 }
      );
    }

    // 3. HMAC-SHA256 İmza Doğrulaması (Stateless Verify)
    const message = `${id}:${url}:${exp}`;
    const hmac = crypto.createHmac("sha256", SECRET_KEY);
    hmac.update(message);
    const computedSignature = hmac.digest("hex");

    // Timing-safe karşılaştırma (Timing attack koruması - High Concurrency güvenlik standardı)
    const sigBuffer = Buffer.from(sig, "hex");
    const computedBuffer = Buffer.from(computedSignature, "hex");

    if (sigBuffer.length !== computedBuffer.length || !crypto.timingSafeEqual(sigBuffer, computedBuffer)) {
      return NextResponse.json(
        { error: "Invalid Signature", message: "Yetkisiz veya kurcalanmış erişim anahtarı." },
        { status: 403 }
      );
    }

    // 4. Doğrulama Başarılı!
    // High-concurrency desteği için doğrudan dosyayı proxy etmek yerine CDN (Bunny/S3) adresine yönlendiriyoruz (302 Redirect).
    // Bu sayede Next.js sunucumuzda network darboğazı (bandwidth bottleneck) oluşmaz, 100.000+ kullanıcı doğrudan CDN sunucularından beslenir.
    // Eğer url mock veri ise (test için), şık bir yönlendirme yapalım veya mock video döndürelim.
    
    let targetUrl = url;
    if (url.startsWith("mock-video") || !url.startsWith("http")) {
      // Mock video oynatıcısı için varsayılan örnek bir video
      targetUrl = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
    }

    // Yönlendirme yaparak yükü CDN'e bindiriyoruz (CDN Caching ve Optimize Akış)
    return NextResponse.redirect(targetUrl, 302);
  } catch (error: any) {
    console.error("Secure Media Streamer Error:", error);
    return NextResponse.json({ error: "Medya akışı sağlanırken bir sunucu hatası oluştu." }, { status: 500 });
  }
}
