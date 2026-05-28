import { User } from './User';
import { InfluencerPlatform } from './InfluencerPlatform';
import { InfluencerNiche } from './InfluencerNiche';
import { InfluencerAnalytics } from './InfluencerAnalytics';
import { InfluencerPost } from './InfluencerPost';
import { Application } from './Application';
import { SavedCampaign } from './SavedCampaign';
export declare class Influencer {
    id: string;
    userId: string;
    username: string;
    bio: string | null;
    location: string | null;
    website: string | null;
    coverImageUrl: string | null;
    verified: boolean;
    totalFollowers: string | null;
    avgEngagement: string | null;
    contentRating: string | null;
    responseRate: string | null;
    responseTime: string | null;
    collaborationsCount: number;
    rating: string | null;
    reviewsCount: number;
    priceRange: string | null;
    createdAt: Date;
    updatedAt: Date;
    user: User;
    platforms: InfluencerPlatform[];
    niches: InfluencerNiche[];
    analytics: InfluencerAnalytics[];
    posts: InfluencerPost[];
    applications: Application[];
    savedCampaigns: SavedCampaign[];
}
//# sourceMappingURL=Influencer.d.ts.map