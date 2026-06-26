import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireRole, verifyCsrf } from "@/utils/api-auth";
import { logSystemEvent } from "@/lib/logger";

export const dynamic = "force-dynamic";

// Standard collections/tables included in the full system backup
const BACKUP_TABLES = [
  "profiles",
  "courses",
  "subscription_plans",
  "events",
  "notifications",
  "exams",
  "quizzes",
  "student_exams"
];

export async function GET(request: Request) {
  // CSRF verification check
  const csrfViolation = verifyCsrf(request);
  if (csrfViolation) return csrfViolation;

  // 1. Authorize the user (must be admin)
  const authResult = await requireRole(["admin"]);
  if (authResult instanceof NextResponse) {
    return authResult;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    return NextResponse.json(
      { error: "Sunucu yapılandırma hatası (Supabase env vars eksik)." },
      { status: 500 }
    );
  }

  // Create client with service_role to bypass RLS and read all tables
  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });

  try {
    const backupData: Record<string, any[]> = {};
    const tableCounts: Record<string, number> = {};

    // Fetch data from each table sequentially
    for (const table of BACKUP_TABLES) {
      try {
        const { data, error } = await supabase.from(table).select("*");
        if (error) {
          // Gracefully catch and log if table does not exist or has RLS error
          console.warn(`Backup fetch warning for table '${table}':`, error.message);
          backupData[table] = [];
          tableCounts[table] = 0;
        } else {
          backupData[table] = data || [];
          tableCounts[table] = (data || []).length;
        }
      } catch (err) {
        console.warn(`Backup fetch exception for table '${table}':`, err);
        backupData[table] = [];
        tableCounts[table] = 0;
      }
    }

    const backupPayload = {
      metadata: {
        version: "1.0.0",
        platform: "Bilinir Eğitim Platformu",
        created_at: new Date().toISOString(),
        exported_by: authResult.user.id,
        table_counts: tableCounts
      },
      tables: backupData
    };

    // Audit and action logging for system export
    try {
      await logSystemEvent({
        level: "warning",
        source: "admin_system_backup",
        message: `Yönetici (ID: ${authResult.user.id}) tam sistem yedeklemesini dışa aktardı. (${Object.values(tableCounts).reduce((a, b) => a + b, 0)} toplam kayıt).`,
        userId: authResult.user.id
      });
    } catch (logErr) {
      console.error("Audit log failed for system backup:", logErr);
    }

    return new Response(JSON.stringify(backupPayload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename=bilinir-egitim-backup-${new Date().toISOString().slice(0, 10)}.json`
      }
    });

  } catch (err: any) {
    return NextResponse.json({ error: err.message || err }, { status: 500 });
  }
}

export async function POST(request: Request) {
  // CSRF verification check
  const csrfViolation = verifyCsrf(request);
  if (csrfViolation) return csrfViolation;

  // 1. Authorize the user (must be admin)
  const authResult = await requireRole(["admin"]);
  if (authResult instanceof NextResponse) {
    return authResult;
  }

  // 2. Parse the request body
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return NextResponse.json({ error: "Geçersiz JSON formatı." }, { status: 400 });
  }

  const { action, backupData } = body;

  if (action === "export") {
    // Alternate POST handler for export if browser limitations restrict GET parameters
    return GET(request);
  }

  if (action !== "restore") {
    return NextResponse.json({ error: "Geçersiz eylem (action 'restore' olmalıdır)." }, { status: 400 });
  }

  if (!backupData || !backupData.metadata || !backupData.tables) {
    return NextResponse.json(
      { error: "Geçersiz yedek dosyası yapısı. 'metadata' ve 'tables' nesneleri zorunludur." },
      { status: 400 }
    );
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    return NextResponse.json(
      { error: "Sunucu yapılandırma hatası (Supabase env vars eksik)." },
      { status: 500 }
    );
  }

  // Create client with service_role to bypass RLS and restore database
  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });

  const restoreLog: Record<string, { status: "success" | "skipped" | "error"; count: number; message?: string }> = {};

  try {
    const incomingTables = backupData.tables;

    // Process tables in correct dependency order (plans and profiles first, then dependent features)
    const orderedTables = [
      "subscription_plans",
      "profiles",
      "courses",
      "events",
      "notifications",
      "exams",
      "quizzes",
      "student_exams"
    ];

    for (const table of orderedTables) {
      const records = incomingTables[table];
      
      if (!records || !Array.isArray(records)) {
        restoreLog[table] = { status: "skipped", count: 0, message: "Yedek dosyasında bu tabloya ait kayıt bulunamadı." };
        continue;
      }

      if (records.length === 0) {
        restoreLog[table] = { status: "success", count: 0, message: "Kayıt yok." };
        continue;
      }

      try {
        // Safe chunked upserting to prevent massive payload limits
        const chunkSize = 100;
        let successCount = 0;

        for (let i = 0; i < records.length; i += chunkSize) {
          const chunk = records.slice(i, i + chunkSize);
          const { error } = await supabase.from(table).upsert(chunk, { onConflict: "id" });
          
          if (error) {
            throw error;
          }
          successCount += chunk.length;
        }

        restoreLog[table] = { status: "success", count: successCount };
      } catch (err: any) {
        console.error(`Restore error on table '${table}':`, err.message || err);
        restoreLog[table] = {
          status: "error",
          count: 0,
          message: `Veri yazma hatası: ${err.message || JSON.stringify(err)}`
        };
      }
    }

    // Audit and action logging for system restoration (critical event)
    try {
      const statsSummary = Object.entries(restoreLog)
        .map(([table, log]) => `${table}: ${log.status} (${log.count} kayıt)`)
        .join(", ");

      await logSystemEvent({
        level: "warning",
        source: "admin_system_restore",
        message: `Yönetici (ID: ${authResult.user.id}) tam sistem yedeğini geri yükledi (Restore). Sonuçlar: ${statsSummary}`,
        userId: authResult.user.id
      });
    } catch (logErr) {
      console.error("Audit log failed for system restore:", logErr);
    }

    return NextResponse.json({
      success: true,
      message: "Sistem yedeği başarıyla geri yüklendi.",
      restoreLog
    });

  } catch (err: any) {
    return NextResponse.json({ error: err.message || err }, { status: 500 });
  }
}
