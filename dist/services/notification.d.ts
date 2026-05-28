import { Notification } from '../entities/Notification';
import { NotificationType } from '../types/enums';
export interface ListNotificationsQuery {
    type?: NotificationType;
    unreadOnly?: boolean;
    limit?: number;
    offset?: number;
}
export declare function listNotifications(userId: string, query: ListNotificationsQuery): Promise<{
    items: Notification[];
    total: number;
}>;
export declare function markAsRead(id: string, userId: string): Promise<Notification | null>;
export declare function markAllAsRead(userId: string): Promise<number>;
export declare function deleteNotification(id: string, userId: string): Promise<boolean>;
export declare function getUnreadCount(userId: string): Promise<number>;
//# sourceMappingURL=notification.d.ts.map