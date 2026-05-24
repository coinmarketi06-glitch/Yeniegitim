import { supabase } from './supabase/client';

export type LogLevel = 'info' | 'warning' | 'error' | 'critical' | 'success';

export interface LogEntry {
  level: LogLevel;
  source: string;
  message: string;
  code?: string;
  userId?: string;
  ipAddress?: string;
}

/**
 * Merkezi Sistem Log Yöneticisi (Audit Logs)
 * 
 * Yapılan kritik işlemleri (Giriş, Ödeme, Sınav tamamlama, Admin değişiklikleri)
 * veritabanındaki system_logs tablosuna yazar. Bu kayıtlar Admin panelinden
 * canlı izlenebilir.
 */
export async function logSystemEvent(entry: LogEntry) {
  try {
    const { error } = await supabase
      .from('system_logs')
      .insert([{
        level: entry.level,
        source: entry.source,
        message: entry.message,
        code: entry.code || 'SYS-000',
        user_id: entry.userId,
        ip_address: entry.ipAddress || 'internal'
      }]);

    if (error) {
      console.error('[Logger] Failed to write system log:', error);
    } else {
      console.log(`[Logger] [${entry.level.toUpperCase()}] ${entry.message}`);
    }
  } catch (err) {
    console.error('[Logger] Critical failure in logging system:', err);
  }
}
