import { IsNull } from 'typeorm';
import { AppDataSource } from '../config/database';
import type { FindOptionsWhere } from 'typeorm';
import { Notification } from '../entities/Notification';
import { NotificationType } from '../types/enums';

const repo = () => AppDataSource.getRepository(Notification);

export interface ListNotificationsQuery {
  type?: NotificationType;
  unreadOnly?: boolean;
  limit?: number;
  offset?: number;
}

export async function listNotifications(userId: string, query: ListNotificationsQuery) {
  const qb = repo()
    .createQueryBuilder('n')
    .where('n.user_id = :userId', { userId })
    .orderBy('n.createdAt', 'DESC');

  if (query.type) {
    qb.andWhere('n.type = :type', { type: query.type });
  }
  if (query.unreadOnly) {
    qb.andWhere('n.read_at IS NULL');
  }

  const limit = Math.min(query.limit ?? 50, 100);
  const offset = query.offset ?? 0;
  qb.take(limit).skip(offset);

  const [items, total] = await qb.getManyAndCount();
  return { items, total };
}

export async function markAsRead(id: string, userId: string): Promise<Notification | null> {
  const n = await repo().findOne({ where: { id, userId } });
  if (!n) return null;
  n.readAt = new Date();
  await repo().save(n);
  return n;
}

export async function markAllAsRead(userId: string): Promise<number> {
  const result = await repo()
    .createQueryBuilder()
    .update(Notification)
    .set({ readAt: new Date() })
    .where('user_id = :userId', { userId })
    .andWhere('read_at IS NULL')
    .execute();
  return result.affected ?? 0;
}

export async function deleteNotification(id: string, userId: string): Promise<boolean> {
  const n = await repo().findOne({ where: { id, userId } });
  if (!n) return false;
  await repo().remove(n);
  return true;
}

export async function getUnreadCount(userId: string): Promise<number> {
  return repo().count({ where: { userId, readAt: IsNull() } as FindOptionsWhere<Notification> });
}
