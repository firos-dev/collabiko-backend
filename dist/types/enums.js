"use strict";
/**
 * Shared enums for Collabiko entities.
 * Used with TypeORM's column type: { type: 'enum', enum: EnumName }
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentStatus = exports.NotificationType = exports.ApplicationStatus = exports.CampaignStatus = exports.Platform = exports.UserType = void 0;
var UserType;
(function (UserType) {
    UserType["ADMIN"] = "admin";
    UserType["BRAND"] = "brand";
    UserType["INFLUENCER"] = "influencer";
})(UserType || (exports.UserType = UserType = {}));
var Platform;
(function (Platform) {
    Platform["INSTAGRAM"] = "instagram";
    Platform["YOUTUBE"] = "youtube";
    Platform["TWITTER"] = "twitter";
    Platform["FACEBOOK"] = "facebook";
    Platform["TIKTOK"] = "tiktok";
    Platform["LINKEDIN"] = "linkedin";
})(Platform || (exports.Platform = Platform = {}));
var CampaignStatus;
(function (CampaignStatus) {
    CampaignStatus["DRAFT"] = "draft";
    CampaignStatus["OPEN"] = "open";
    CampaignStatus["CLOSING_SOON"] = "closing-soon";
    CampaignStatus["FEATURED"] = "featured";
    CampaignStatus["CLOSED"] = "closed";
    CampaignStatus["DELETED"] = "deleted";
})(CampaignStatus || (exports.CampaignStatus = CampaignStatus = {}));
var ApplicationStatus;
(function (ApplicationStatus) {
    ApplicationStatus["PENDING"] = "pending";
    ApplicationStatus["ACCEPTED"] = "accepted";
    ApplicationStatus["REJECTED"] = "rejected";
    ApplicationStatus["EXPIRED"] = "expired";
})(ApplicationStatus || (exports.ApplicationStatus = ApplicationStatus = {}));
var NotificationType;
(function (NotificationType) {
    NotificationType["APPLICATION"] = "application";
    NotificationType["MESSAGE"] = "message";
    NotificationType["CAMPAIGN"] = "campaign";
    NotificationType["PAYMENT"] = "payment";
    NotificationType["DEADLINE"] = "deadline";
    NotificationType["SYSTEM"] = "system";
})(NotificationType || (exports.NotificationType = NotificationType = {}));
var PaymentStatus;
(function (PaymentStatus) {
    PaymentStatus["PENDING"] = "pending";
    PaymentStatus["PROCESSING"] = "processing";
    PaymentStatus["COMPLETED"] = "completed";
    PaymentStatus["FAILED"] = "failed";
})(PaymentStatus || (exports.PaymentStatus = PaymentStatus = {}));
//# sourceMappingURL=enums.js.map