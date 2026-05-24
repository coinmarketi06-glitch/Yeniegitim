import { supabase } from '@/lib/supabase/client';
import { BaseNotificationPayload, ChannelProvider } from '../types';

export class InAppProvider implements ChannelProvider {
  async send(payload: BaseNotificationPayload): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('notifications')
        .insert([{
          user_id: payload.userId,
          title: payload.title,
          message: payload.message,
          type: payload.type || 'system',
          link: payload.link,
          read: false
        }]);

      if (error) {
        console.error('[InAppProvider] Supabase Insert Error:', error.message);
        return false;
      }
      
      console.log(`[InAppProvider] In-app notification delivered to ${payload.userId}.`);
      return true;
    } catch (err) {
      console.error('[InAppProvider] Catch error:', err);
      return false;
    }
  }
}
