export type WebPushNotification = {
  title: string;
  body: string;
  url: string;
  tag: string;
  renotify: boolean;
  // Only the inbox counts unread items; other senders leave the badge alone.
  badgeCount?: number;
};
