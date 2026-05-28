import { Message } from '../entities/Message';
export interface SendMessageDto {
    recipientId: string;
    subject?: string;
    body: string;
    campaignId?: string;
}
export declare function sendMessage(senderId: string, dto: SendMessageDto): Promise<Message>;
//# sourceMappingURL=message.d.ts.map