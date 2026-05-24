import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { logSystemEvent } from '@/lib/logger';
import { requireRole } from '@/utils/api-auth';

// Yeni bir şikayet oluşturma (Authenticated User -> Sistem)
export async function POST(request: Request) {
  try {
    // Güvenlik: Kimliği doğrulanmış rastgele bir kullanıcı (role bağımsız)
    const auth = await requireRole();
    if (auth instanceof NextResponse) return auth;
    const { user } = auth;

    const body = await request.json();
    // reporter_id'yi body'den değil, güvenli oturumdan (user.id) alıyoruz.
    const { reported_user_id, type, reason, content, severity } = body;

    if (!type || !reason) {
      return NextResponse.json({ error: 'Eksik parametreler (type, reason).' }, { status: 400 });
    }

    const supabase = await createClient();

    const { data, error } = await supabase
      .from('reports')
      .insert([{
        reporter_id: user.id, // Güvenli kaynaktan
        reported_user_id: reported_user_id || null,
        type,
        reason,
        content: content || '',
        severity: severity || 'low',
        status: 'pending'
      }])
      .select()
      .single();

    if (error) throw error;

    // Log the event
    await logSystemEvent({
      level: severity === 'high' ? 'warning' : 'info',
      source: 'moderation_api',
      message: `Yeni şikayet oluşturuldu: ${type} - ${reason}`,
      userId: user.id
    });

    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (error: any) {
    console.error('Moderation API Error (POST):', error);
    return NextResponse.json({ error: 'Şikayet kaydı oluşturulurken bir sunucu hatası oluştu.' }, { status: 500 });
  }
}

// Şikayet durumunu güncelleme (Admin -> Sistem)
export async function PATCH(request: Request) {
  try {
    // Güvenlik: SADECE admin rolündeki kullanıcılar yapabilir.
    const auth = await requireRole(['admin']);
    if (auth instanceof NextResponse) return auth;
    const { user } = auth;

    const body = await request.json();
    // admin_id'yi body'den değil, güvenli oturumdan (user.id) alıyoruz.
    const { report_id, status } = body;

    if (!report_id || !status) {
      return NextResponse.json({ error: 'Eksik parametreler (report_id, status).' }, { status: 400 });
    }

    const supabase = await createClient();

    const { data, error } = await supabase
      .from('reports')
      .update({ status })
      .eq('id', report_id)
      .select()
      .single();

    if (error) throw error;

    await logSystemEvent({
      level: status === 'resolved' ? 'warning' : 'info',
      source: 'admin_moderation',
      message: `Şikayet (${report_id}) Admin tarafından '${status}' olarak işaretlendi.`,
      userId: user.id
    });

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error('Moderation API Error (PATCH):', error);
    return NextResponse.json({ error: 'Şikayet durumu güncellenirken bir sunucu hatası oluştu.' }, { status: 500 });
  }
}
