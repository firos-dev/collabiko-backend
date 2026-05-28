"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Brand = void 0;
const typeorm_1 = require("typeorm");
const User_1 = require("./User");
const Campaign_1 = require("./Campaign");
let Brand = class Brand {
    id;
    userId;
    brandName;
    logoUrl;
    bio;
    website;
    industry;
    createdAt;
    updatedAt;
    user;
    campaigns;
};
exports.Brand = Brand;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Brand.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id', type: 'uuid', unique: true }),
    __metadata("design:type", String)
], Brand.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'brand_name', type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], Brand.prototype, "brandName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'logo_url', type: 'varchar', length: 500, nullable: true }),
    __metadata("design:type", Object)
], Brand.prototype, "logoUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'bio', type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Brand.prototype, "bio", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'website', type: 'varchar', length: 500, nullable: true }),
    __metadata("design:type", Object)
], Brand.prototype, "website", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'industry', type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", Object)
], Brand.prototype, "industry", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], Brand.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], Brand.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => User_1.User, (user) => user.brand, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", User_1.User)
], Brand.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => Campaign_1.Campaign, (campaign) => campaign.brand),
    __metadata("design:type", Array)
], Brand.prototype, "campaigns", void 0);
exports.Brand = Brand = __decorate([
    (0, typeorm_1.Entity)('brands')
], Brand);
//# sourceMappingURL=Brand.js.map