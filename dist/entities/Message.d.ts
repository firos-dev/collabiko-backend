import { User } from './User';
import { Campaign } from './Campaign';
export declare class Message {
    id: string;
    senderId: string;
    recipientId: string;
    subject: string | null;
    body: string;
    campaignId: string | null;
    readAt: Date | null;
    createdAt: Date;
    sender: User;
    recipient: User;
    campaign: Campaign | null;
}
//# sourceMappingURL=Message.d.ts.map