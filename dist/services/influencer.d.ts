import { Influencer } from '../entities/Influencer';
import { User } from '../entities/User';
import { Platform } from '../types/enums';
export interface ListInfluencersQuery {
    search?: string;
    niche?: string;
    followersMin?: number;
    followersMax?: number;
    engagementMin?: number;
    limit?: number;
    offset?: number;
}
export declare function listInfluencers(query: ListInfluencersQuery): Promise<{
    items: Influencer[];
    total: number;
}>;
export declare function getInfluencerById(id: string): Promise<Influencer | null>;
export declare function getInfluencerByUserId(userId: string): Promise<Influencer | null>;
/** Ensure an Influencer record exists for a user (e.g. after register). */
export declare function ensureInfluencerForUser(user: User): Promise<Influencer>;
export interface UpdateProfileInput {
    bio?: string | null;
    location?: string | null;
    website?: string | null;
    avatarUrl?: string | null;
    logoUrl?: string | null;
    coverImageUrl?: string | null;
    platforms?: Array<{
        platform: Platform;
        followers?: string;
        engagementRate?: string;
    }>;
    niches?: Array<{
        niche: string;
    }>;
}
export declare function updateMyProfile(userId: string, data: UpdateProfileInput): Promise<Influencer>;
//# sourceMappingURL=influencer.d.ts.map