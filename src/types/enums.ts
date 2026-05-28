/**
 * Shared enums for Collabiko entities.
 * Used with TypeORM's column type: { type: 'enum', enum: EnumName }
 */

export enum UserType {
  ADMIN = 'admin',
  BRAND = 'brand',
  INFLUENCER = 'influencer',
}

export enum Platform {
  INSTAGRAM = 'instagram',
  YOUTUBE = 'youtube',
  TWITTER = 'twitter',
  FACEBOOK = 'facebook',
  TIKTOK = 'tiktok',
  LINKEDIN = 'linkedin',
}

export enum CampaignStatus {
  DRAFT = 'draft',
  OPEN = 'open',
  CLOSING_SOON = 'closing-soon',
  FEATURED = 'featured',
  CLOSED = 'closed',
  DELETED = 'deleted',
}

export enum ApplicationStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  EXPIRED = 'expired',
}

export enum NotificationType {
  APPLICATION = 'application',
  MESSAGE = 'message',
  CAMPAIGN = 'campaign',
  PAYMENT = 'payment',
  DEADLINE = 'deadline',
  SYSTEM = 'system',
}

export enum PaymentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}
