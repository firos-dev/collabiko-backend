import { AppDataSource } from '../config/database';
import { Brand } from '../entities/Brand';
import { User } from '../entities/User';

const brandRepo = () => AppDataSource.getRepository(Brand);

export async function getBrandByUserId(userId: string): Promise<Brand | null> {
  return brandRepo().findOne({
    where: { userId },
    relations: ['user'],
  });
}

export interface UpdateBrandProfileInput {
  brandName?: string;
  bio?: string | null;
  website?: string | null;
  industry?: string | null;
  logoUrl?: string | null;
}

export async function updateMyBrandProfile(userId: string, data: UpdateBrandProfileInput): Promise<Brand> {
  const qr = AppDataSource.createQueryRunner();
  await qr.connect();
  await qr.startTransaction();
  try {
    const brand = await qr.manager.findOne(Brand, { where: { userId } });
    if (!brand) throw new Error(`Brand not found for userId: ${userId}`);

    if ('brandName' in data && data.brandName) brand.brandName = data.brandName;
    if ('bio' in data) brand.bio = data.bio ?? null;
    if ('website' in data) brand.website = data.website ?? null;
    if ('industry' in data) brand.industry = data.industry ?? null;
    if ('logoUrl' in data) brand.logoUrl = data.logoUrl ?? null;

    await qr.manager.save(Brand, brand);
    await qr.commitTransaction();
  } catch (err) {
    await qr.rollbackTransaction();
    throw err;
  } finally {
    await qr.release();
  }

  const updated = await getBrandByUserId(userId);
  if (!updated) throw new Error(`Brand not found after update for userId: ${userId}`);
  return updated;
}
