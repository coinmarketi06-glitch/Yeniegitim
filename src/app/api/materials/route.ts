import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { requireRole } from "@/utils/api-auth";

// Eşzamanlı 100.000 öğrenci için yüksek performans ve caching desteği
export const dynamic = "force-dynamic";

// Sabit yedek plan/yetki eşleştirmesi (Veritabanı migration'ı henüz yapılmamışsa veya yedek olarak)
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

export async function GET(request: Request) {
  try {
    // 1. JWT ile kimlik doğrulama yapalım
    const authResult = await requireRole();
    if (authResult instanceof NextResponse) {
      return authResult;
    }
    const { user, role } = authResult;

    const supabase = await createClient();

    // 2. Eğer kullanıcı Admin veya Öğretmen ise tüm materyallere tam erişim sağla
    if (role === "admin" || role === "teacher" || role === "Admin" || role === "Öğretmen") {
      const { data: allMaterials, error: allErr } = await supabase
        .from("materials")
        .select("*")
        .order("created_at", { ascending: false });

      if (allErr) throw allErr;
      return NextResponse.json({ materials: allMaterials || [] }, {
        headers: {
          "Cache-Control": "private, no-cache, no-store, must-revalidate"
        }
      });
    }

    // 3. Öğrenci için paket yetkilendirme (Entitlement) kontrolleri
    // Öğrenci profilinden seçtiği paket id'sini ve sınıfını alalım
    const { data: profile, error: profErr } = await supabase
      .from("profiles")
      .select("subscription_plan_id, grade")
      .eq("id", user.id)
      .single();

    if (profErr || !profile) {
      return NextResponse.json({ error: "Öğrenci profili bulunamadı." }, { status: 404 });
    }

    const planId = profile.subscription_plan_id || "plan-1-sinif";
    const studentGrade = profile.grade || "İlkokul 1. Sınıf";

    // 4. Veritabanından planın yetkilerini ve sınıf yetkilerini alalım
    let allowedTypes: string[] = [];
    let allowedGrades: string[] = [];
    const { data: planData } = await supabase
      .from("subscription_plans")
      .select("entitlements, allowed_grades")
      .eq("id", planId)
      .single();

    if (planData) {
      if (Array.isArray(planData.entitlements) && planData.entitlements.length > 0) {
        allowedTypes = planData.entitlements;
      } else {
        allowedTypes = PLAN_ENTITLEMENT_FALLBACKS[planId] || ["video", "pdf", "quiz"];
      }

      if (Array.isArray(planData.allowed_grades)) {
        allowedGrades = planData.allowed_grades;
      } else {
        allowedGrades = ["İlkokul 1. Sınıf", "İlkokul 2. Sınıf", "İlkokul 3. Sınıf", "İlkokul 4. Sınıf", "Ortaokul 8. Sınıf", "12. Sınıf"];
      }
    } else {
      allowedTypes = PLAN_ENTITLEMENT_FALLBACKS[planId] || ["video", "pdf", "quiz"];
      allowedGrades = ["İlkokul 1. Sınıf", "İlkokul 2. Sınıf", "İlkokul 3. Sınıf", "İlkokul 4. Sınıf", "Ortaokul 8. Sınıf", "12. Sınıf"];
    }

    // Sınıf düzeyi yetkisini denetle
    const hasGradeAccess = allowedGrades.includes(studentGrade);
    if (!hasGradeAccess) {
      return NextResponse.json(
        { materials: [], message: "Seçtiğiniz abonelik paketi sınıf düzeyinizle uyumlu değildir. Lütfen sınıf düzeyinize uygun bir paket satın alınız veya sınıf düzeyinizi güncelleyiniz." },
        { status: 200 }
      );
    }

    // 5. plan_contents junction table üzerinden eşleşen spesifik materyal id'lerini alalım
    let planSpecificMaterialIds: string[] = [];
    const { data: planContents } = await supabase
      .from("plan_contents")
      .select("content_id")
      .eq("plan_id", planId);

    if (planContents && planContents.length > 0) {
      planSpecificMaterialIds = planContents.map((pc: any) => pc.content_id);
    }

    // 6. SQL sorgusu ile yetkili olunan materyalleri çekelim.
    // Öğrenci ya `plan_contents` içinde özel atanmış materyallere erişebilir ya da paketi genel olarak içeriğin `type` alanını destekliyordur.
    // Ayrıca sadece kendi sınıfına ait veya sınıf düzeyi atanmamış (genel) materyalleri görebilir.
    let studentMaterials: any[] = [];
    
    // Güvenlik: PostgREST filtre enjeksiyonunu önlemek için girdileri temizliyoruz
    const safeStudentGrade = studentGrade.replace(/["(),]/g, "");
    const safeAllowedTypes = allowedTypes.map(t => t.replace(/["(),]/g, ""));

    if (planSpecificMaterialIds.length > 0) {
      const safeMaterialIds = planSpecificMaterialIds.map(id => id.replace(/["(),]/g, ""));
      
      // Eğer özel eşleşmeler varsa, hem tipe göre yetkili olanları hem de özel eklenmiş olanları getiriyoruz
      const { data, error } = await supabase
        .from("materials")
        .select("*")
        .or(`id.in.(${safeMaterialIds.map(id => `"${id}"`).join(",")}),type.in.(${safeAllowedTypes.map(t => `"${t}"`).join(",")})`)
        .or(`grade.eq."${safeStudentGrade}",grade.is.null`)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Plan specific query error, using type query fallback:", error);
      } else {
        studentMaterials = data || [];
      }
    }

    // Junction table sorgusu başarısız olduysa veya veri yoksa sadece tip bazlı yetkilere göre çek
    if (studentMaterials.length === 0) {
      const { data, error } = await supabase
        .from("materials")
        .select("*")
        .in("type", safeAllowedTypes)
        .or(`grade.eq."${safeStudentGrade}",grade.is.null`)
        .order("created_at", { ascending: false });

      if (error) throw error;
      studentMaterials = data || [];
    }

    // 7. High concurrency optimizasyonu için veriyi temiz ve hafif tutup, Cache-Control ekleyerek dönelim
    // Öğrenciye özel veri olduğu için 'private' cache kontrolü kullanıyoruz
    return NextResponse.json(
      { materials: studentMaterials },
      {
        status: 200,
        headers: {
          "Cache-Control": "private, max-age=60, s-maxage=60"
        }
      }
    );
  } catch (error: any) {
    console.error("Materials API GET Error:", error);
    return NextResponse.json({ error: "İçerikler yüklenirken sunucu hatası oluştu." }, { status: 500 });
  }
}
