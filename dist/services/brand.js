"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getBrandByUserId = getBrandByUserId;
exports.updateMyBrandProfile = updateMyBrandProfile;
const database_1 = require("../config/database");
const Brand_1 = require("../entities/Brand");
const brandRepo = () => database_1.AppDataSource.getRepository(Brand_1.Brand);
async function getBrandByUserId(userId) {
    return brandRepo().findOne({
        where: { userId },
        relations: ['user'],
    });
}
async function updateMyBrandProfile(userId, data) {
    const qr = database_1.AppDataSource.createQueryRunner();
    await qr.connect();
    await qr.startTransaction();
    try {
        const brand = await qr.manager.findOne(Brand_1.Brand, { where: { userId } });
        if (!brand)
            throw new Error(`Brand not found for userId: ${userId}`);
        if ('brandName' in data && data.brandName)
            brand.brandName = data.brandName;
        if ('bio' in data)
            brand.bio = data.bio ?? null;
        if ('website' in data)
            brand.website = data.website ?? null;
        if ('industry' in data)
            brand.industry = data.industry ?? null;
        if ('logoUrl' in data)
            brand.logoUrl = data.logoUrl ?? null;
        await qr.manager.save(Brand_1.Brand, brand);
        await qr.commitTransaction();
    }
    catch (err) {
        await qr.rollbackTransaction();
        throw err;
    }
    finally {
        await qr.release();
    }
    const updated = await getBrandByUserId(userId);
    if (!updated)
        throw new Error(`Brand not found after update for userId: ${userId}`);
    return updated;
}
//# sourceMappingURL=brand.js.map