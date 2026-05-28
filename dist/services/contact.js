"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createContactInquiry = createContactInquiry;
const database_1 = require("../config/database");
const ContactInquiry_1 = require("../entities/ContactInquiry");
const repo = () => database_1.AppDataSource.getRepository(ContactInquiry_1.ContactInquiry);
async function createContactInquiry(input) {
    const inquiry = repo().create({
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        message: input.message.trim(),
    });
    await repo().save(inquiry);
    return inquiry;
}
//# sourceMappingURL=contact.js.map