import { SendNotificationProps, ChannelProvider, NotificationChannel } from './types';
import { InAppProvider } from './channels/in-app';
import { EmailProvider } from './channels/email';
import { PushProvider } from './channels/push';
import { SmsProvider } from './channels/sms';

export class NotificationDispatcher {
  private providers: Record<NotificationChannel, ChannelProvider>;

  constructor() {
    this.providers = {
      in_app: new InAppProvider(),
      email: new EmailProvider(),
      push: new PushProvider(),
      sms: new SmsProvider()
    };
  }

  async dispatch(props: SendNotificationProps) {
    const channels = props.channels || ['in_app'];
    const results: Record<string, boolean> = {
      in_app: false,
      email: false,
      push: false,
      sms: false
    };

    console.log(`[NotificationDispatcher] Dispatching to user ${props.userId}...`);

    // In the future, this is where we would send jobs to a queue (e.g. BullMQ / Redis / Celery)
    // For now, we process them concurrently
    const promises = channels.map(async (channel) => {
      const provider = this.providers[channel];
      if (provider) {
        const success = await provider.send({
          userId: props.userId,
          title: props.title,
          message: props.message,
          type: props.type,
          link: props.link
        });
        results[channel] = success;
      } else {
        console.warn(`[NotificationDispatcher] Unknown channel requested: ${channel}`);
      }
    });

    await Promise.allSettled(promises);

    return results;
  }
}

// Singleton instance for easy usage
export const notificationDispatcher = new NotificationDispatcher();
