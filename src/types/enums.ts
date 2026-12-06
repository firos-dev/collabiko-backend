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
  WHATSAPP = 'whatsapp',
  FACEBOOK = 'facebook',
  TIKTOK = 'tiktok',
  LINKEDIN = 'linkedin',
  X = 'x.com',
  TWITTER = 'twitter',
  THREADS = 'threads',
}

export const PLATFORM_MAP: Record<string, Platform> = {
  instagram: Platform.INSTAGRAM,
  Instagram: Platform.INSTAGRAM,
  youtube: Platform.YOUTUBE,
  YouTube: Platform.YOUTUBE,
  Youtube: Platform.YOUTUBE,
  whatsapp: Platform.WHATSAPP,
  WhatsApp: Platform.WHATSAPP,
  Whatsapp: Platform.WHATSAPP,
  facebook: Platform.FACEBOOK,
  Facebook: Platform.FACEBOOK,
  tiktok: Platform.TIKTOK,
  TikTok: Platform.TIKTOK,
  Tiktok: Platform.TIKTOK,
  linkedin: Platform.LINKEDIN,
  LinkedIn: Platform.LINKEDIN,
  'x.com': Platform.X,
  'X.com': Platform.X,
  x: Platform.X,
  X: Platform.X,
  twitter: Platform.TWITTER,
  Twitter: Platform.TWITTER,
  threads: Platform.THREADS,
  Threads: Platform.THREADS,
};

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
