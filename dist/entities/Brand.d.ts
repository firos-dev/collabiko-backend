import { User } from './User';
import { Campaign } from './Campaign';
export declare class Brand {
    id: string;
    userId: string;
    brandName: string;
    logoUrl: string | null;
    bio: string | null;
    website: string | null;
    industry: string | null;
    createdAt: Date;
    updatedAt: Date;
    user: User;
    campaigns: Campaign[];
}
//# sourceMappingURL=Brand.d.ts.map