import { NextResponse } from 'next/server';
import { notificationDispatcher } from '@/services/notifications';
import { NotificationType, NotificationChannel } from '../types';
import { requireRole, verifyCsrf } from '@/utils/api-auth';

export async function handleNotificationRequest(request: Request) {
  // CSRF verification check
  const csrfViolation = verifyCsrf(request);
  if (csrfViolation) return csrfViolation;

  try {
    // 1. Yetkilendirme Kontrolü (Sadece yönetici ve öğretmenler bildirim gönderebilir)
    const auth = await requireRole(['admin', 'teacher']);
    if (auth instanceof NextResponse) return auth;

    const body = await request.json();
    const { userId, title, message, type, channels, link } = body;

    if (!userId || !title || !message) {
      return NextResponse.json(
        { error: 'Eksik parametreler (userId, title, message zorunludur).' },
        { status: 400 }
      );
    }

    const typedType = (type as NotificationType) || 'system';
    const typedChannels = (channels as NotificationChannel[]) || ['in_app'];

    const results = await notificationDispatcher.dispatch({
      userId,
      title,
      message,
      type: typedType,
      channels: typedChannels,
      link
    });

    return NextResponse.json({ success: true, results });
  } catch (error: any) {
    console.error('[NotificationAPI] Error:', error);
    return NextResponse.json(
      { error: 'Bildirim gönderilirken bir sunucu hatası oluştu.' },
      { status: 500 }
    );
  }
}
