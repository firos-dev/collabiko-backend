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
exports.InfluencerNiche = void 0;
const typeorm_1 = require("typeorm");
const Influencer_1 = require("./Influencer");
let InfluencerNiche = class InfluencerNiche {
    id;
    influencerId;
    niche;
    influencer;
};
exports.InfluencerNiche = InfluencerNiche;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], InfluencerNiche.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'influencer_id', type: 'uuid' }),
    __metadata("design:type", String)
], InfluencerNiche.prototype, "influencerId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], InfluencerNiche.prototype, "niche", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Influencer_1.Influencer, (influencer) => influencer.niches, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'influencer_id' }),
    __metadata("design:type", Influencer_1.Influencer)
], InfluencerNiche.prototype, "influencer", void 0);
exports.InfluencerNiche = InfluencerNiche = __decorate([
    (0, typeorm_1.Entity)('influencer_niches'),
    (0, typeorm_1.Unique)(['influencerId', 'niche'])
], InfluencerNiche);
//# sourceMappingURL=InfluencerNiche.js.map