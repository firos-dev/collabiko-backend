import { Platform } from '../types/enums';
import { Influencer } from './Influencer';
export declare class InfluencerPlatform {
    id: string;
    influencerId: string;
    platform: Platform;
    handleUrl: string | null;
    followers: string | null;
    engagementRate: string | null;
    avgLikes: string | null;
    avgComments: string | null;
    createdAt: Date;
    updatedAt: Date;
    influencer: Influencer;
}
//# sourceMappingURL=InfluencerPlatform.d.ts.map