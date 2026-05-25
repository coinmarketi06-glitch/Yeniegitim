# 🔴 GÜVENLİK DENETİM RAPORU - KRİTİK AÇIKLAR BULUNDU

**Tarih:** 25 Mayıs 2026  
**Proje:** Bilinir Eğitim Platformu (sametodev)  
**Durum:** ⚠️ **KRİTİK - Çoklu Yüksek Risk Sorunları**

---

## Özet

Bu kod tabanında **13 kritik ve yüksek riskli güvenlik açığı** bulunmaktadır. Bu açıklar şunlara yol açabilir:
- ✅ Veritabanının tamamen ele geçirilmesi
- ✅ Ödeme sistemi dolandırıcılığı
- ✅ Kullanıcı verilerinin sızması
- ✅ Yetkisiz yönetici erişimi
- ✅ HMAC imzasının taklit edilmesi

**GEREKLI İŞLEM:** Bu sorunlar düzeltilmeden üretime alınmaması gerekir.

---

## 🔴 KRİTİK AÇIKLAR

### 1. **`.env.local` Dosyasında Açık Şifreler** [KRİTİK]
**Dosya:** `.env.local` (Satırlar 1-3)  
**Tehdit Seviyesi:** 🔴 KRİTİK

```
NEXT_PUBLIC_SUPABASE_URL=https://zpyjhtkjiyoecvxpsnlu.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Sorunlar:**
- Supabase şifreleri düz metin dosyasında ve git'e yüklenmiş durumda
- Service role anahtarı açığa çıkmış (Supabase'in en yüksek yetki seviyesi)
- Bu anahtarlarla saldırganlar tüm veritabanına erişebilir

**Etki:** Veritabanının tamamen ele geçirilmesi, tüm verilerik çalınması

**Çözüm:** 
- Supabase panelinden bu anahtarları hemen yeniden oluşturun
- Git geçmişinden silin: `git filter-branch --tree-filter "rm .env.local" -- --all`
- `.env.local`i `.gitignore`a ekleyin

---

### 2. **Sabit Kodlanmış Yönetici Şifresi** [KRİTİK]
**Dosya:** `src/app/api/dev/create-admin/route.ts` (Satırlar 28-29)  
**Tehdit Seviyesi:** 🔴 KRİTİK

```typescript
const email = "admin@fetih.com";
const password = "admin123password";
```

**Sorunlar:**
- Yönetici şifresi kaynak kodda yazılı
- Her GET isteğinde yönetici hesabı oluşturabiliyor
- Şifre "admin123password" çok zayıf

**Etki:** Herkes `/api/dev/create-admin` çağırarak tam yönetici erişimi sağlayabilir

**Çözüm:**
```typescript
// Rastgele şifre oluştur veya SSH anahtarı kullan
const password = crypto.randomBytes(32).toString('hex');
// Yalnız kullanıcıya göster, hiçbir yerde depolamayın
```

---

### 3. **HMAC Şifresinin Sabit Kodlanması** [KRİTİK]
**Dosya:** `src/app/api/media/route.ts` (Satır 7)  
**Tehdit Seviyesi:** 🔴 KRİTİK

```typescript
const SECRET_KEY = process.env.MEDIA_HMAC_SECRET || "bilinir_ancient_gatekeeper_secret_key_9876";
```

**Sorunlar:**
- Ortam değişkeni eksikse yedek sabit HMAC şifresi kullanılıyor
- Bu şifreyi bilen herkes geçerli medya erişim jetonları oluşturabilir
- Şifre kaynak kodda ve `.env.local`da açık

**Etki:** Medya erişim kontrolünü bypass edip yetkisiz videolar/belgeler erişilebilir

**Çözüm:**
```typescript
if (!process.env.MEDIA_HMAC_SECRET) {
  throw new Error("MEDIA_HMAC_SECRET ortam değişkeni ayarlanması gerekir");
}
const SECRET_KEY = process.env.MEDIA_HMAC_SECRET;
```

---

### 4. **SQL İnjeksiyonu Açığı Materyaller Sorgusunda** [KRİTİK]
**Dosya:** `src/app/api/materials/route.ts` (Satırlar 114-115)  
**Tehdit Seviyesi:** 🔴 KRİTİK

```typescript
.or(`id.in.(${planSpecificMaterialIds.map(id => `"${id}"`).join(",")}),type.in.(${allowedTypes.map(t => `"${t}"`).join(",")})`)
```

**Sorunlar:**
- Kullanıcı verilerinin şablon değişmez dizilere birleştirilmesi
- Supabase parametrize etse bile, bu desen tehlikelidir
- Supabase parsing değişirse sorun oluşabilir

**Etki:** Veri sızması veya yetkilendirme bypass edilebilir

**Çözüm:**
```typescript
// Supabase'in doğru parametre desteğini kullan
const { data } = await supabase
  .from("materials")
  .select("*")
  .in("id", planSpecificMaterialIds)
```

---

### 5. **Mock Ödeme Doğrulama Bypass** [KRİTİK]
**Dosya:** `src/features/payments/services/providers/iyzico.ts` (Satırlar 113-115)  
**Tehdit Seviyesi:** 🔴 KRİTİK

```typescript
if (token.startsWith("mock_tok_")) {
  // Mock ödeme her zaman başarılı kabul ediliyor
  return { success: true };
}
```

**Sorunlar:**
- `mock_tok_` ile başlayan herhangi bir jeton ödeme olarak kabul ediliyor
- Gerçek doğrulama yapılmıyor
- Üretimde NODE_ENV kontrolü başarısız olursa ödemeler sahte olabilir

**Etki:** Saldırganlar ücretli aboneliği ödemeden alabilir

**Çözüm:**
```typescript
if (process.env.NODE_ENV !== "development") {
  throw new Error("Mock ödemeler üretimde devre dışı");
}
if (token.startsWith("mock_tok_")) {
  return { success: true }; // Yalnız geliştirmede
}
```

---

### 6. **Sabit Kodlanmış Türk Kimlik Numarası** [YÜKSEK]
**Dosya:** `src/features/payments/services/providers/iyzico.ts` (Satır 59)  
**Tehdit Seviyesi:** 🟠 YÜKSEK

```typescript
identityNumber: "74300864791",
```

**Sorunlar:**
- Gerçek bir Türk kimlik numarası ödeme isteklerinde yazılı
- Gerçek bir kişi ile ilişkilendirilebilir
- Kişisel bilgi işleme standartlarını ihlal ediyor

**Etki:** Gizlilik ihlali, dolandırıcılık flaglenmesi riski

**Çözüm:**
```typescript
// Kullanıcının gerçek bilgilerini Supabase'den al
const profile = await supabase.from('profiles').select('identity_number').eq('id', userId).single();
identityNumber: profile.identity_number || "00000000000",
```

---

### 7. **Zayıf Medya Jetonu Üretimi** [YÜKSEK]
**Dosya:** `src/app/api/payment/checkout/route.ts` (Satır 30)  
**Tehdit Seviyesi:** 🟠 YÜKSEK

```typescript
const conversationId = `conv_${Date.now()}_${user.id.substring(0,8)}`;
```

**Sorunlar:**
- `Date.now()` sadece milisaniye hassasiyeti (saniye başına 1000 seçenek)
- Kullanıcı ID'sinin 8 karakteri tahmin edilebilir
- Toplam entropy ~40 bit (güvenlik jetonları için çok zayıf)

**Etki:** Saldırganlar conversationId'leri tahmin edip diğer kullanıcıların ödemelerine erişebilir

**Çözüm:**
```typescript
const conversationId = `conv_${crypto.randomBytes(16).toString('hex')}`;
```

---

### 8. **Abonelik Güncellemesinde Yarış Durumu** [YÜKSEK]
**Dosya:** `src/app/api/payment/callback/route.ts` (Satırlar 44-83)  
**Tehdit Seviyesi:** 🟠 YÜKSEK

```typescript
// Beklemede olan aboneliği getir
const { data: subscription } = await supabase
  .from('subscriptions')
  .select('*')
  .eq('iyzico_subscription_reference', conversationId)
  .eq('status', 'pending')
  .single();

// ... daha sonra ...

// Aboneliği güncelle
const { error: subErr } = await supabase
  .from('subscriptions')
  .update({ status: 'active' })
  .eq('id', subscription.id);
```

**Sorunlar:**
- Kontrol-sonra-işlem deseni (TOCTOU - Time of Check Time of Use)
- Eşzamanlı ödeme callback'leri aynı aboneliği iki kez işleyebilir
- İşlem/kilit mekanizması yok

**Etki:** Çift abonelikler, çift ücretlendirme

**Çözüm:**
```typescript
// RLS + atomik güncelleme kullan
const { data: updated, error: subErr } = await supabase
  .from('subscriptions')
  .update({ status: 'active' })
  .eq('iyzico_subscription_reference', conversationId)
  .eq('status', 'pending')
  .select()
  .single();

if (!updated || subErr?.code === 'PGRST116') {
  // Zaten işlenmiş
  return NextResponse.redirect(...success...);
}
```

---

## 🟠 YÜKSEK ÖNCELİKLİ SORUNLAR

### 9. **Dev Endpointleri İçin Ortam Kontrolü** [YÜKSEK]
**Dosya:** `src/middleware.ts` (Satır 7)  
**Tehdit Seviyesi:** 🟠 YÜKSEK

```typescript
if (process.env.NODE_ENV === "production") {
  return new NextResponse("Not Found", { status: 404 });
}
```

**Sorunlar:**
- `NODE_ENV` sahtelenebilir/yanlış yapılandırılabilir
- Açık feature flag'ler veya rol tabanlı kontrol kullanılmalı
- Dev endpointleri kimlik doğrulama + admin rolü gerektirmeli

**Çözüm:**
```typescript
if (process.env.ENVIRONMENT !== "development") {
  return NextResponse.json({ error: "Yetkisiz" }, { status: 403 });
}
const { data: { user } } = await supabase.auth.getUser();
if (user?.app_metadata?.role !== 'admin') {
  return NextResponse.json({ error: "Yasak" }, { status: 403 });
}
```

---

### 10. **CSRF Belirteci Doğrulaması Eksik** [ORTA]
**Dosya:** `src/app/api/payment/callback/route.ts`  
**Tehdit Seviyesi:** 🟡 ORTA

**Sorunlar:**
- POST endpointi yalnız `conversationId` ile CSRF koruması sağlıyor
- `SameSite` cookie özelliği görünmüyor
- CSRF belirteci doğrulaması yok

**Etki:** Kötü amaçlı web sitelerinden siteler arası istek sahteciliği

**Çözüm:**
```typescript
// Checkout formuna CSRF belirteci ekle
const csrfToken = crypto.randomBytes(32).toString('hex');
// Oturuma kaydet
// Callback'te doğrula:
if (!checkCsrfToken(token)) {
  return NextResponse.json({ error: "Geçersiz CSRF belirteci" }, { status: 403 });
}
```

---

### 11. **Açık SQL Göçü Fonksiyonları** [YÜKSEK]
**Dosya:** `src/app/api/dev/exec-sql/route.ts`  
**Tehdit Seviyesi:** 🟠 YÜKSEK

**Sorunlar:**
- İsteğe bağlı SQL çalıştırmak için rota var
- NODE_ENV kontrolü ile korunmuş olsa da daha güçlü kontrol gerekli
- Supabase `exec_sql` RPC işlevi çok tehlikeli

**Etki:** NODE_ENV kontrolü başarısız olursa veritabanı tamamen yok edilebilir

**Çözüm:**
```typescript
// Yalnız localhost'tan izin ver
const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
if (ip !== '127.0.0.1' && process.env.NODE_ENV !== 'development') {
  return NextResponse.json({ error: "Yasak" }, { status: 403 });
}
```

---

### 12. **Zayıf Rol Tabanlı Erişim Kontrolü** [ORTA]
**Dosya:** `src/utils/supabase/middleware.ts` (Satırlar 62-89)  
**Tehdit Seviyesi:** 🟡 ORTA

**Sorunlar:**
- Birden fazla rol formatı kontrol ediliyor: 'teacher', 'ogretmen', 'öğretmen'
- Normalleştirilmiş rol depolaması yok
- Büyük/küçük harf duyarlı karşılaştırmalar bypass edilebilir
- JWT metadata'sından rol alınıyor

**Etki:** Rol sahtelemesi ile yetkilendirme bypass

**Çözüm:**
```typescript
// Tüm rolleri auth sırasında normalleştir
const normalizeRole = (role: string): 'admin' | 'teacher' | 'student' | 'parent' => {
  return role.toLowerCase().trim() as any;
};
```

---

### 13. **Ödeme Verilerinin Günlüğe Kaydedilmesi** [ORTA]
**Dosya:** Birden fazla dosyada `console.error`  
**Tehdit Seviyesi:** 🟡 ORTA

**Sorunlar:**
- Hata mesajları hassas ödeme verisi içerebilir
- Günlüklerde jetonlar, kullanıcı ID'leri, tutarlar olabilir
- Günlük erişim kontrolü görünmüyor

**Etki:** Günlük dosyalarından bilgi açıklanması

**Çözüm:**
```typescript
// Hata mesajlarını temizle
const sanitizeError = (err: any) => {
  const safe = String(err.message).replace(/token|key|secret|password/gi, '[GİZLİ]');
  return safe;
};
```

---

## 📊 AÇIK ÖZETİ

| Tehdit Seviyesi | Sayı | Sorunlar |
|----------|------|---------|
| 🔴 KRİTİK | 7 | Şifreler, yönetici erişimi, ödeme bypass, SQL injection, HMAC, mock bypass, sabit şifreler |
| 🟠 YÜKSEK | 4 | Yarış durumları, ortam kontrolleri, dev endpoint'i, SQL fonksiyonları |
| 🟡 ORTA | 2 | CSRF, günlüğe kayıt, RBAC |
| **TOPLAM** | **13** | **Üretimden önce düzeltilmesi şart** |

---

## 🛠️ ACIL IŞLEMLER (Üretimden Önce)

### 1. Hafta: KRİTİK
- [ ] Tüm Supabase API anahtarlarını yeniden oluşturun
- [ ] `.env.local`ı git geçmişinden silin
- [ ] Sabit kodlanmış şifreleri ve anahtarları kaldırın
- [ ] Mock ödeme bypass'ını kaldırın
- [ ] HMAC şifre işlemini düzeltin

### 2. Hafta: YÜKSEK
- [ ] Tüm `/api/dev/*` endpointlerine kimlik doğrulama ekleyin
- [ ] Ödeme işlemindeki yarış durumlarını düzeltin
- [ ] Düzgün CSRF belirteçleri uygulayın
- [ ] Sabit kodlanmış ödeme verilerini kaldırın

### 3. Hafta: ORTA
- [ ] Rol normalleştirmesini uygulayın
- [ ] Günlük temizlemesi ekleyin
- [ ] Kapsamlı giriş doğrulaması ekleyin
- [ ] API hız sınırlaması uygulayın

---

## 🔍 TEST ÖNERİLERİ

```bash
# Test 1: Medya jetonlarını tahmin etmeye çalış
curl "http://localhost:3000/api/media?token=$(base64 '{\"id\":\"test\",\"url\":\"malicious\",\"exp\":9999999999,\"sig\":\"fake\"}')"

# Test 2: Giriş olmadan yönetici erişimine çalış
curl http://localhost:3000/api/dev/create-admin

# Test 3: Mock jeton ile ödeme yap
# mock_tok_* jetonlu istek üretimde reddedilmeli

# Test 4: Ödeme yarış durumunu test et
# Aynı conversationId ile iki eşzamanlı ödeme callback'i gönder
```

---

## 📚 GÜVENLİK STANDARTLARI

Bu proje şunlara uymalıdır:
- ✅ OWASP Top 10 2023
- ✅ PCI DSS 3.2.1 (ödeme işleme için)
- ✅ KVKK (Türk kullanıcı verisi için)
- ✅ Güvenli Kodlama Uygulamaları

---

## 👤 ÖNERİLER

1. **Güvenlik Danışmanı İsteyin:** Üretime almadan önce profesyonel penetrasyon testi yaptırın
2. **WAF Kurun:** Cloudflare veya AWS WAF kullanın
3. **Supabase RLS Etkinleştirin:** Tüm tablolarda satır seviyesi güvenlik
4. **Secrets Manager Kullanın:** AWS Secrets Manager, HashiCorp Vault veya GitHub Secrets
5. **SIEM Ekleyin:** Sentry, LogRocket gibi izleme sistemleri
6. **Düzenli Taraması Yapın:** OWASP ZAP veya Burp Suite ile

---

**Rapor Oluşturma Tarihi:** 25 Mayıs 2026  
**Denetim Türü:** Otomatik + Manuel Kod İncelemesi  
**Durum:** ⚠️ **ÜRETIM İÇİN HAZIR DEĞİL**
