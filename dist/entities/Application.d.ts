import { ApplicationStatus } from '../types/enums';
import { Campaign } from './Campaign';
import { Influencer } from './Influencer';
import { Payment } from './Payment';
export declare class Application {
    id: string;
    campaignId: string;
    influencerId: string;
    coverLetter: string | null;
    proposedContent: string | null;
    deliverables: string | null;
    timeline: string | null;
    socialLinks: string | null;
    status: ApplicationStatus;
    proposedPrice: string | null;
    createdAt: Date;
    updatedAt: Date;
    campaign: Campaign;
    influencer: Influencer;
    payments: Payment[];
}
//# sourceMappingURL=Application.d.ts.map