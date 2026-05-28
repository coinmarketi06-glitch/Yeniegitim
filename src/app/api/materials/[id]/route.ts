import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { requireRole } from "@/utils/api-auth";
import crypto from "crypto";

export const dynamic = "force-dynamic";

// Sabit yedek plan/yetki eşleştirmesi (Fallback)
const PLAN_ENTITLEMENT_FALLBACKS: Record<string, string[]> = {
  "plan-1-sinif": ["video", "pdf", "quiz"],
  "plan-2-sinif": ["video", "pdf", "quiz"],
  "plan-3-sinif": ["video", "pdf", "quiz"],
  "plan-8-sinif": ["video", "pdf", "quiz", "homework", "live_lesson"],
  "plan-12-sinif": ["video", "pdf", "quiz", "homework", "live_lesson", "coaching", "club"],
  "plan-vip": ["video", "pdf", "quiz", "homework", "live_lesson", "coaching", "club"],
  "plan-camp": ["video", "pdf", "live_lesson"],
  "plan-premium": ["video", "pdf", "quiz", "homework", "live_lesson", "coaching", "club"]
};

// HMAC için kullanılacak gizli anahtar
const SECRET_KEY = process.env.MEDIA_HMAC_SECRET || "kapasitemax_ancient_gatekeeper_secret_key_9876";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const materialId = resolvedParams.id;

    if (!materialId) {
      return NextResponse.json({ error: "Materyal ID belirtilmedi." }, { status: 400 });
    }

    // 1. JWT ile kimlik doğrulama
    const authResult = await requireRole();
    if (authResult instanceof NextResponse) {
      return authResult;
    }
    const { user, role } = authResult;

    const supabase = await createClient();

    // 2. Materyal veritabanından sorgula
    const { data: material, error: matErr } = await supabase
      .from("materials")
      .select("*")
      .eq("id", materialId)
      .single();

    if (matErr || !material) {
      return NextResponse.json({ error: "Materyal bulunamadı veya kaydı silinmiş." }, { status: 404 });
    }

    let isAuthorized = false;

    // 3. Admin ve Öğretmen ise doğrudan yetkilendir
    if (role === "admin" || role === "teacher" || role === "Admin" || role === "Öğretmen") {
      isAuthorized = true;
    } else {
      // 4. Öğrenci ise paket yetkilerini denetle
      const { data: profile } = await supabase
        .from("profiles")
        .select("subscription_plan_id")
        .eq("id", user.id)
        .single();

      const planId = profile?.subscription_plan_id || "plan-1-sinif";

      // A) plan_contents tablosundan spesifik eşleşme var mı kontrol et
      const { data: planSpecificMatch } = await supabase
        .from("plan_contents")
        .select("content_id")
        .eq("plan_id", planId)
        .eq("content_id", materialId)
        .maybeSingle();

      if (planSpecificMatch) {
        isAuthorized = true;
      } else {
        // B) Eğer spesifik eşleşme yoksa, plan yetki tiplerine bak
        let allowedTypes: string[] = [];
        const { data: planData } = await supabase
          .from("subscription_plans")
          .select("entitlements")
          .eq("id", planId)
          .single();

        if (planData && Array.isArray(planData.entitlements) && planData.entitlements.length > 0) {
          allowedTypes = planData.entitlements;
        } else {
          allowedTypes = PLAN_ENTITLEMENT_FALLBACKS[planId] || ["video", "pdf", "quiz"];
        }

        // Eğer içerik tipi allowedTypes içindeyse yetkilendir
        if (allowedTypes.includes(material.type)) {
          isAuthorized = true;
        }
      }
    }

    // 5. Yetki yoksa, KESİNLİKLE METADATA VE URL sızdırmadan 403 dön
    if (!isAuthorized) {
      return NextResponse.json(
        {
          error: "Forbidden",
          message: "Bu kadim ders içeriğine erişim yetkiniz bulunmamaktadır. Lütfen paketinizi yükseltin!"
        },
        { status: 403 }
      );
    }

    // 6. Yetki var ise, dosyaya güvenli erişim için 15 dakika geçerli HMAC-SHA256 token üret
    const expiresAt = Math.floor(Date.now() / 1000) + 15 * 60; // 15 dakika sonra
    const rawUrl = material.file_url || "";
    
    // HMAC İmzası Oluşturma: contentId + rawUrl + expiresAt
    const message = `${materialId}:${rawUrl}:${expiresAt}`;
    const hmac = crypto.createHmac("sha256", SECRET_KEY);
    hmac.update(message);
    const signature = hmac.digest("hex");

    // Token objesini Base64URL formatına çevirelim
    const tokenObj = {
      id: materialId,
      url: rawUrl,
      exp: expiresAt,
      sig: signature
    };
    
    const signedToken = Buffer.from(JSON.stringify(tokenObj)).toString("base64url");
    const securedMediaUrl = `/api/media?token=${signedToken}`;

    // Öğrenciye döneceğimiz güvenli materyal objesi (Gerçek URL yerine Signed URL dönecek!)
    const securedMaterial = {
      id: material.id,
      class_id: material.class_id,
      uploader_id: material.uploader_id,
      title: material.title,
      type: material.type,
      description: material.description,
      metadata: material.metadata,
      file_url: securedMediaUrl, // Stateless Signed URL!
      created_at: material.created_at
    };

    return NextResponse.json(
      { material: securedMaterial },
      {
        status: 200,
        headers: {
          "Cache-Control": "private, no-cache, no-store, must-revalidate"
        }
      }
    );
  } catch (error: any) {
    console.error("Material Details API Error:", error);
    return NextResponse.json(
      { error: "Ders içeriği detayları yüklenirken sunucu hatası oluştu." },
      { status: 500 }
    );
  }
}
