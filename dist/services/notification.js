"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listNotifications = listNotifications;
exports.markAsRead = markAsRead;
exports.markAllAsRead = markAllAsRead;
exports.deleteNotification = deleteNotification;
exports.getUnreadCount = getUnreadCount;
const typeorm_1 = require("typeorm");
const database_1 = require("../config/database");
const Notification_1 = require("../entities/Notification");
const repo = () => database_1.AppDataSource.getRepository(Notification_1.Notification);
async function listNotifications(userId, query) {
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
async function markAsRead(id, userId) {
    const n = await repo().findOne({ where: { id, userId } });
    if (!n)
        return null;
    n.readAt = new Date();
    await repo().save(n);
    return n;
}
async function markAllAsRead(userId) {
    const result = await repo()
        .createQueryBuilder()
        .update(Notification_1.Notification)
        .set({ readAt: new Date() })
        .where('user_id = :userId', { userId })
        .andWhere('read_at IS NULL')
        .execute();
    return result.affected ?? 0;
}
async function deleteNotification(id, userId) {
    const n = await repo().findOne({ where: { id, userId } });
    if (!n)
        return false;
    await repo().remove(n);
    return true;
}
async function getUnreadCount(userId) {
    return repo().count({ where: { userId, readAt: (0, typeorm_1.IsNull)() } });
}
//# sourceMappingURL=notification.js.map