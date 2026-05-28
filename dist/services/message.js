"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendMessage = sendMessage;
const database_1 = require("../config/database");
const Message_1 = require("../entities/Message");
const repo = () => database_1.AppDataSource.getRepository(Message_1.Message);
async function sendMessage(senderId, dto) {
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
//# sourceMappingURL=message.js.map