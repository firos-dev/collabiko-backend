import { EventEmitter } from 'events';
import { Notification } from '../entities/Notification';

class NotificationEventEmitter extends EventEmitter {}

export const notificationEvents = new NotificationEventEmitter();

// Increase max listeners for concurrent connected users
notificationEvents.setMaxListeners(2000);

export function emitNotification(notification: Notification): void {
  if (notification && notification.userId) {
    notificationEvents.emit(`notification:${notification.userId}`, notification);
  }
}
