import { UserType } from '../types/enums';
import { Brand } from './Brand';
import { Influencer } from './Influencer';
import { Message } from './Message';
import { Notification } from './Notification';
import { BlogPost } from './BlogPost';
export declare class User {
    id: string;
    email: string;
    passwordHash: string | null;
    googleId: string | null;
    userType: UserType;
    firstName: string | null;
    lastName: string | null;
    fullname: string | null;
    phone: string | null;
    avatarUrl: string | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    brand: Brand | null;
    influencer: Influencer | null;
    sentMessages: Message[];
    receivedMessages: Message[];
    notifications: Notification[];
    blogPosts: BlogPost[];
}
//# sourceMappingURL=User.d.ts.map