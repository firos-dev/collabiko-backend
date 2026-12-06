import { EventEmitter } from 'events';
import { Notification } from '../entities/Notification';
declare class NotificationEventEmitter extends EventEmitter {
}
export declare const notificationEvents: NotificationEventEmitter;
export declare function emitNotification(notification: Notification): void;
export {};
//# sourceMappingURL=notificationEvents.d.ts.map