import { NotificationType } from '../types/enums';
import { User } from './User';
export declare class Notification {
    id: string;
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    relatedEntityType: string | null;
    relatedEntityId: string | null;
    readAt: Date | null;
    createdAt: Date;
    user: User;
}
//# sourceMappingURL=Notification.d.ts.map