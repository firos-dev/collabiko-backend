import { Brand } from '../entities/Brand';
export declare function getBrandByUserId(userId: string): Promise<Brand | null>;
export interface UpdateBrandProfileInput {
    brandName?: string;
    bio?: string | null;
    website?: string | null;
    industry?: string | null;
    logoUrl?: string | null;
}
export declare function updateMyBrandProfile(userId: string, data: UpdateBrandProfileInput): Promise<Brand>;
//# sourceMappingURL=brand.d.ts.map