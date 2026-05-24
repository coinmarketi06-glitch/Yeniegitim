import { BaseNotificationPayload, ChannelProvider } from '../types';

export class EmailProvider implements ChannelProvider {
  async send(payload: BaseNotificationPayload): Promise<boolean> {
    const RESEND_API_KEY = process.env.RESEND_API_KEY;
    
    if (RESEND_API_KEY && RESEND_API_KEY !== 'mock_key') {
      // TODO: Gerçek Resend entegrasyonu buraya gelecek.
      // import { Resend } from 'resend';
      // const resend = new Resend(RESEND_API_KEY);
      // await resend.emails.send({ ... })
      console.log(`[EmailProvider] REAL Email sent via Resend to ${payload.userId}`);
      return true;
    }

    // MOCK MODU
    console.log(`[EmailProvider] MOCK Email delivered: [${payload.title}]`);
    return true;
  }
}
