import { BaseNotificationPayload, ChannelProvider } from '../types';

export class SmsProvider implements ChannelProvider {
  async send(payload: BaseNotificationPayload): Promise<boolean> {
    // TODO: Gerçek NetGSM/Twilio entegrasyonu
    console.log(`[SmsProvider] MOCK SMS delivered to ${payload.userId}: ${payload.message.substring(0, 20)}...`);
    return true;
  }
}
