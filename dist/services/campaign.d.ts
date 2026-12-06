import { Campaign } from '../entities/Campaign';
import { Application } from '../entities/Application';
import { CampaignStatus, ApplicationStatus, Platform } from '../types/enums';
export interface CreateCampaignDto {
    title: string;
    description: string;
    niche: string;
    platforms: string[];
    contentType: string;
    startDate: string;
    endDate: string;
    budget: string;
    minFollowers?: string;
    maxFollowers?: string;
    targetAudience?: string;
    requirements?: string;
    deliverables: string[];
    location?: string;
}
export declare function createCampaign(brandId: string, dto: CreateCampaignDto): Promise<Campaign>;
export interface ListCampaignsQuery {
    search?: string;
    category?: string;
    platform?: string;
    limit?: number;
    offset?: number;
}
export declare function listCampaignsForInfluencer(query: ListCampaignsQuery): Promise<{
    items: Campaign[];
    total: number;
}>;
export declare function getCampaignById(id: string): Promise<Campaign | null>;
export declare function getCampaignByIdInternal(id: string): Promise<Campaign | null>;
export interface CreateApplicationDto {
    coverLetter?: string;
    proposedContent?: string;
    deliverables?: string;
    timeline?: string;
    socialLinks?: string;
}
export declare function createApplication(campaignId: string, influencerId: string, dto: CreateApplicationDto): Promise<Application>;
export declare function toggleSaveCampaign(influencerId: string, campaignId: string): Promise<{
    saved: boolean;
}>;
export declare function getSavedCampaignIds(influencerId: string): Promise<string[]>;
/**
 * Expires all PENDING applications for a campaign and notifies affected influencers.
 * Must be called inside an active QueryRunner transaction.
 */
export declare function expireApplicationsForCampaign(qr: import('typeorm').QueryRunner, campaignId: string, campaignTitle: string): Promise<void>;
export declare function listMyCampaigns(brandId: string, query: {
    limit?: number;
    offset?: number;
}): Promise<{
    items: Campaign[];
    total: number;
}>;
export interface UpdateCampaignDto {
    title?: string;
    description?: string;
    niche?: string;
    platforms?: string[];
    contentType?: string;
    startDate?: string;
    endDate?: string;
    budget?: string;
    minFollowers?: string;
    maxFollowers?: string;
    targetAudience?: string;
    requirements?: string;
    deliverables?: string[];
    location?: string;
    status?: CampaignStatus;
}
export declare function updateCampaign(campaignId: string, dto: UpdateCampaignDto): Promise<Campaign>;
export declare function softDeleteCampaign(campaignId: string): Promise<void>;
export declare function listApplicationsForCampaign(campaignId: string, query: {
    limit?: number;
    offset?: number;
}): Promise<{
    items: {
        id: string;
        status: ApplicationStatus;
        coverLetter: string | null;
        proposedContent: string | null;
        deliverables: string | null;
        timeline: string | null;
        socialLinks: string | null;
        proposedPrice: string | null;
        createdAt: Date;
        influencer: {
            id: string;
            username: string;
            name: string | null;
            avatarUrl: string | null;
            bio: string | null;
            location: string | null;
            verified: boolean;
            totalFollowers: string | null;
            avgEngagement: string | null;
            rating: string | null;
            reviewsCount: number;
            collaborationsCount: number;
            niches: string[];
            platforms: {
                platform: Platform;
                followers: string | null;
            }[];
        };
    }[];
    total: number;
}>;
export declare function updateApplicationStatus(campaignId: string, appId: string, newStatus: ApplicationStatus.ACCEPTED | ApplicationStatus.REJECTED): Promise<{
    id: string;
    status: ApplicationStatus;
    campaignId: string;
    influencerId: string;
    createdAt: Date;
}>;
export declare function listMyApplications(influencerId: string, query: {
    limit?: number;
    offset?: number;
}): Promise<{
    items: {
        id: string;
        status: ApplicationStatus;
        coverLetter: string | null;
        proposedContent: string | null;
        deliverables: string | null;
        timeline: string | null;
        socialLinks: string | null;
        createdAt: Date;
        campaign: {
            id: string;
            title: string;
            status: CampaignStatus;
            brand: {
                brandName: string;
                logoUrl: string | null;
            };
        };
    }[];
    total: number;
}>;
//# sourceMappingURL=campaign.d.ts.map