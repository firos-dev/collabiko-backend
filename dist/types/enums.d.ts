/**
 * Shared enums for Collabiko entities.
 * Used with TypeORM's column type: { type: 'enum', enum: EnumName }
 */
export declare enum UserType {
    ADMIN = "admin",
    BRAND = "brand",
    INFLUENCER = "influencer"
}
export declare enum Platform {
    INSTAGRAM = "instagram",
    YOUTUBE = "youtube",
    WHATSAPP = "whatsapp",
    FACEBOOK = "facebook",
    TIKTOK = "tiktok",
    LINKEDIN = "linkedin",
    X = "x.com",
    TWITTER = "twitter",
    THREADS = "threads"
}
export declare const PLATFORM_MAP: Record<string, Platform>;
export declare enum CampaignStatus {
    DRAFT = "draft",
    OPEN = "open",
    CLOSING_SOON = "closing-soon",
    FEATURED = "featured",
    CLOSED = "closed",
    DELETED = "deleted"
}
export declare enum ApplicationStatus {
    PENDING = "pending",
    ACCEPTED = "accepted",
    REJECTED = "rejected",
    EXPIRED = "expired"
}
export declare enum NotificationType {
    APPLICATION = "application",
    MESSAGE = "message",
    CAMPAIGN = "campaign",
    PAYMENT = "payment",
    DEADLINE = "deadline",
    SYSTEM = "system"
}
export declare enum PaymentStatus {
    PENDING = "pending",
    PROCESSING = "processing",
    COMPLETED = "completed",
    FAILED = "failed"
}
//# sourceMappingURL=enums.d.ts.map