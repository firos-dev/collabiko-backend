import { AppDataSource } from '../config/database';
import { Message } from '../entities/Message';

const repo = () => AppDataSource.getRepository(Message);

export interface SendMessageDto {
  recipientId: string;
  subject?: string;
  body: string;
  campaignId?: string;
}

export async function sendMessage(senderId: string, dto: SendMessageDto) {
  const msg = repo().create({
    senderId,
    recipientId: dto.recipientId,
    subject: dto.subject?.trim() || null,
    body: dto.body.trim(),
    campaignId: dto.campaignId || null,
  });
  await repo().save(msg);
  return msg;
}
