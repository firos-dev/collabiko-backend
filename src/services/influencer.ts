import { AppDataSource } from '../config/database';
import { Influencer } from '../entities/Influencer';
import { InfluencerPlatform } from '../entities/InfluencerPlatform';
import { InfluencerNiche } from '../entities/InfluencerNiche';
import { User } from '../entities/User';
import { Platform } from '../types/enums';

const influencerRepo = () => AppDataSource.getRepository(Influencer);
const userRepo = () => AppDataSource.getRepository(User);

export interface ListInfluencersQuery {
  search?: string;
  niche?: string;
  followersMin?: number;
  followersMax?: number;
  engagementMin?: number;
  limit?: number;
  offset?: number;
}

export async function listInfluencers(query: ListInfluencersQuery) {
  const qb = influencerRepo()
    .createQueryBuilder('i')
    .leftJoinAndSelect('i.user', 'user')
    .leftJoinAndSelect('i.platforms', 'platforms')
    .leftJoinAndSelect('i.niches', 'niches')
    .where('1=1');

  if (query.search?.trim()) {
    const term = `%${query.search.trim().toLowerCase()}%`;
    qb.andWhere(
      '(LOWER(i.username) LIKE :term OR LOWER(i.bio) LIKE :term OR LOWER(i.location) LIKE :term OR LOWER(user.first_name) LIKE :term OR LOWER(user.last_name) LIKE :term)',
      { term }
    );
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

export async function getInfluencerById(id: string) {
  const influencer = await influencerRepo().findOne({
    where: { id },
    relations: ['user', 'platforms', 'niches', 'analytics', 'posts'],
  });
  return influencer;
}

export async function getInfluencerByUserId(userId: string) {
  return influencerRepo().findOne({
    where: { userId },
    relations: ['user', 'platforms', 'niches'],
  });
}

/** Ensure an Influencer record exists for a user (e.g. after register). */
export async function ensureInfluencerForUser(user: User): Promise<Influencer> {
  const existing = await influencerRepo().findOne({ where: { userId: user.id } });
  if (existing) return existing;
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

export interface UpdateProfileInput {
  bio?: string | null;
  location?: string | null;
  website?: string | null;
  avatarUrl?: string | null;
  logoUrl?: string | null;
  coverImageUrl?: string | null;
  platforms?: Array<{ platform: Platform; followers?: string; engagementRate?: string }>;
  niches?: Array<{ niche: string }>;
}

export async function updateMyProfile(userId: string, data: UpdateProfileInput): Promise<Influencer> {
  const qr = AppDataSource.createQueryRunner();
  await qr.connect();
  await qr.startTransaction();
  try {
    const influencer = await qr.manager.findOne(Influencer, { where: { userId } });
    if (!influencer) throw new Error(`Influencer not found for userId: ${userId}`);

    // Patch scalar fields — only keys present in data
    if ('bio' in data) influencer.bio = data.bio ?? null;
    if ('location' in data) influencer.location = data.location ?? null;
    if ('website' in data) influencer.website = data.website ?? null;
    if ('coverImageUrl' in data) influencer.coverImageUrl = data.coverImageUrl ?? null;

    await qr.manager.save(Influencer, influencer);

    const newAvatar = data.avatarUrl !== undefined ? data.avatarUrl : data.logoUrl;
    if (newAvatar !== undefined) {
      await qr.manager.update(User, { id: userId }, { avatarUrl: newAvatar ? String(newAvatar).trim() : null });
    }

    if (data.platforms !== undefined) {
      // Deduplicate: last entry wins
      const seen = new Map<Platform, { platform: Platform; followers?: string; engagementRate?: string }>();
      for (const p of data.platforms) seen.set(p.platform, p);
      const unique = Array.from(seen.values());

      await qr.manager.delete(InfluencerPlatform, { influencerId: influencer.id });
      if (unique.length > 0) {
        const rows = unique.map((p) =>
          qr.manager.create(InfluencerPlatform, {
            influencerId: influencer.id,
            platform: p.platform,
            followers: p.followers ?? null,
            engagementRate: p.engagementRate ?? null,
          })
        );
        await qr.manager.save(InfluencerPlatform, rows);
      }
    }

    if (data.niches !== undefined) {
      // Deduplicate niche strings
      const seen = new Set(data.niches.map((n) => n.niche));
      const unique = Array.from(seen);

      await qr.manager.delete(InfluencerNiche, { influencerId: influencer.id });
      if (unique.length > 0) {
        const rows = unique.map((niche) =>
          qr.manager.create(InfluencerNiche, { influencerId: influencer.id, niche })
        );
        await qr.manager.save(InfluencerNiche, rows);
      }
    }

    await qr.commitTransaction();
  } catch (err) {
    await qr.rollbackTransaction();
    throw err;
  } finally {
    await qr.release();
  }

  const updated = await getInfluencerByUserId(userId);
  if (!updated) throw new Error(`Influencer not found after update for userId: ${userId}`);
  return updated;
}
