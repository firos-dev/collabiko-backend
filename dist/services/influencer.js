"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listInfluencers = listInfluencers;
exports.getInfluencerById = getInfluencerById;
exports.getInfluencerByUserId = getInfluencerByUserId;
exports.ensureInfluencerForUser = ensureInfluencerForUser;
exports.updateMyProfile = updateMyProfile;
const database_1 = require("../config/database");
const Influencer_1 = require("../entities/Influencer");
const InfluencerPlatform_1 = require("../entities/InfluencerPlatform");
const InfluencerNiche_1 = require("../entities/InfluencerNiche");
const User_1 = require("../entities/User");
const influencerRepo = () => database_1.AppDataSource.getRepository(Influencer_1.Influencer);
const userRepo = () => database_1.AppDataSource.getRepository(User_1.User);
async function listInfluencers(query) {
    const qb = influencerRepo()
        .createQueryBuilder('i')
        .leftJoinAndSelect('i.user', 'user')
        .leftJoinAndSelect('i.platforms', 'platforms')
        .leftJoinAndSelect('i.niches', 'niches')
        .where('1=1');
    if (query.search?.trim()) {
        const term = `%${query.search.trim().toLowerCase()}%`;
        qb.andWhere('(LOWER(i.username) LIKE :term OR LOWER(i.bio) LIKE :term OR LOWER(i.location) LIKE :term OR LOWER(user.first_name) LIKE :term OR LOWER(user.last_name) LIKE :term)', { term });
    }
    if (query.niche?.trim()) {
        qb.andWhere('niches.niche = :niche', { niche: query.niche.trim() });
    }
    if (query.engagementMin != null) {
        qb.andWhere('i.avg_engagement >= :eng', { eng: query.engagementMin });
    }
    const limit = Math.min(query.limit ?? 50, 100);
    const offset = query.offset ?? 0;
    qb.orderBy('i.createdAt', 'DESC').take(limit).skip(offset);
    const [items, total] = await qb.getManyAndCount();
    return { items, total };
}
async function getInfluencerById(id) {
    const influencer = await influencerRepo().findOne({
        where: { id },
        relations: ['user', 'platforms', 'niches', 'analytics', 'posts'],
    });
    return influencer;
}
async function getInfluencerByUserId(userId) {
    return influencerRepo().findOne({
        where: { userId },
        relations: ['user', 'platforms', 'niches'],
    });
}
/** Ensure an Influencer record exists for a user (e.g. after register). */
async function ensureInfluencerForUser(user) {
    const existing = await influencerRepo().findOne({ where: { userId: user.id } });
    if (existing)
        return existing;
    const username = (user.email?.split('@')[0] || 'user').replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 50) || 'influencer';
    const unique = await influencerRepo().findOne({ where: { username } });
    const finalUsername = unique ? `${username}_${user.id.slice(0, 8)}` : username;
    const influencer = influencerRepo().create({
        userId: user.id,
        username: finalUsername,
        bio: null,
        location: null,
        website: null,
        verified: false,
    });
    await influencerRepo().save(influencer);
    return influencer;
}
async function updateMyProfile(userId, data) {
    const qr = database_1.AppDataSource.createQueryRunner();
    await qr.connect();
    await qr.startTransaction();
    try {
        const influencer = await qr.manager.findOne(Influencer_1.Influencer, { where: { userId } });
        if (!influencer)
            throw new Error(`Influencer not found for userId: ${userId}`);
        // Patch scalar fields — only keys present in data
        if ('bio' in data)
            influencer.bio = data.bio ?? null;
        if ('location' in data)
            influencer.location = data.location ?? null;
        if ('website' in data)
            influencer.website = data.website ?? null;
        if ('coverImageUrl' in data)
            influencer.coverImageUrl = data.coverImageUrl ?? null;
        await qr.manager.save(Influencer_1.Influencer, influencer);
        const newAvatar = data.avatarUrl !== undefined ? data.avatarUrl : data.logoUrl;
        if (newAvatar !== undefined) {
            await qr.manager.update(User_1.User, { id: userId }, { avatarUrl: newAvatar ? String(newAvatar).trim() : null });
        }
        if (data.platforms !== undefined) {
            // Deduplicate: last entry wins
            const seen = new Map();
            for (const p of data.platforms)
                seen.set(p.platform, p);
            const unique = Array.from(seen.values());
            await qr.manager.delete(InfluencerPlatform_1.InfluencerPlatform, { influencerId: influencer.id });
            if (unique.length > 0) {
                const rows = unique.map((p) => qr.manager.create(InfluencerPlatform_1.InfluencerPlatform, {
                    influencerId: influencer.id,
                    platform: p.platform,
                    followers: p.followers ?? null,
                    engagementRate: p.engagementRate ?? null,
                }));
                await qr.manager.save(InfluencerPlatform_1.InfluencerPlatform, rows);
            }
        }
        if (data.niches !== undefined) {
            // Deduplicate niche strings
            const seen = new Set(data.niches.map((n) => n.niche));
            const unique = Array.from(seen);
            await qr.manager.delete(InfluencerNiche_1.InfluencerNiche, { influencerId: influencer.id });
            if (unique.length > 0) {
                const rows = unique.map((niche) => qr.manager.create(InfluencerNiche_1.InfluencerNiche, { influencerId: influencer.id, niche }));
                await qr.manager.save(InfluencerNiche_1.InfluencerNiche, rows);
            }
        }
        await qr.commitTransaction();
    }
    catch (err) {
        await qr.rollbackTransaction();
        throw err;
    }
    finally {
        await qr.release();
    }
    const updated = await getInfluencerByUserId(userId);
    if (!updated)
        throw new Error(`Influencer not found after update for userId: ${userId}`);
    return updated;
}
//# sourceMappingURL=influencer.js.map