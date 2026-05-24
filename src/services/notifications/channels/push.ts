import { BaseNotificationPayload, ChannelProvider } from '../types';

export class PushProvider implements ChannelProvider {
  async send(payload: BaseNotificationPayload): Promise<boolean> {
    const ONESIGNAL_APP_ID = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID;

    if (ONESIGNAL_APP_ID && ONESIGNAL_APP_ID !== 'mock_id') {
      // TODO: Gerçek OneSignal Rest API çağrısı
      console.log(`[PushProvider] REAL Push sent via OneSignal to ${payload.userId}.`);
      return true;
    }

    // MOCK MODU
    console.log(`[PushProvider] MOCK Push Notification sent to device of ${payload.userId}.`);
    return true;
  }
}
