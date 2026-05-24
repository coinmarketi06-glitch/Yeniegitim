export type NotificationChannel = 'email' | 'push' | 'in_app' | 'sms';
export type NotificationType = 'system' | 'alert' | 'course' | 'payment' | 'achievement' | 'message';

export interface BaseNotificationPayload {
  userId: string;
  title: string;
  message: string;
  type?: NotificationType;
  link?: string;
}

export interface SendNotificationProps extends BaseNotificationPayload {
  channels?: NotificationChannel[];
}

export interface ChannelProvider {
  send(payload: BaseNotificationPayload): Promise<boolean>;
}
