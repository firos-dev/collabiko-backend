"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRoutes = void 0;
const express_1 = require("express");
const class_validator_1 = require("class-validator");
const auth_1 = require("../middleware/auth");
const auth_2 = require("../services/auth");
const enums_1 = require("../types/enums");
const router = (0, express_1.Router)();
class RegisterDto {
    email;
    password;
    userType;
    firstName;
    lastName;
    /** For brand registration: full name (stored in user.fullname) */
    fullName;
    /** For brand registration: brand/company name */
    brandName;
}
__decorate([
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], RegisterDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(8, { message: 'Password must be at least 8 characters' }),
    __metadata("design:type", String)
], RegisterDto.prototype, "password", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(enums_1.UserType),
    __metadata("design:type", String)
], RegisterDto.prototype, "userType", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegisterDto.prototype, "firstName", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegisterDto.prototype, "lastName", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegisterDto.prototype, "fullName", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegisterDto.prototype, "brandName", void 0);
class LoginDto {
    email;
    password;
}
__decorate([
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], LoginDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LoginDto.prototype, "password", void 0);
class GoogleLoginDto {
    idToken;
    userType;
}
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GoogleLoginDto.prototype, "idToken", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(enums_1.UserType),
    __metadata("design:type", String)
], GoogleLoginDto.prototype, "userType", void 0);
class GoogleLinkDto {
    idToken;
}
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GoogleLinkDto.prototype, "idToken", void 0);
class ForgotPasswordDto {
    email;
}
__decorate([
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], ForgotPasswordDto.prototype, "email", void 0);
function validateBody(dtoClass) {
    return async (req, res, next) => {
        const { validate } = await Promise.resolve().then(() => __importStar(require('class-validator')));
        const dto = Object.assign(new dtoClass(), req.body);
        const errors = await validate(dto);
        if (errors.length > 0) {
            const messages = errors.flatMap((e) => Object.values(e.constraints ?? {}));
            res.status(400).json({ success: false, message: messages[0] ?? 'Validation failed' });
            return;
        }
        req.body = dto;
        next();
    };
}
router.post('/register', validateBody(RegisterDto), async (req, res) => {
    try {
        const result = await (0, auth_2.register)(req.body);
        res.status(201).json({ success: true, ...result });
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : 'Registration failed';
        res.status(400).json({ success: false, message: msg });
    }
});
router.post('/login', validateBody(LoginDto), async (req, res) => {
    try {
        const result = await (0, auth_2.login)(req.body);
        res.json({ success: true, ...result });
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : 'Login failed';
        res.status(401).json({ success: false, message: msg });
    }
});
router.post('/google', validateBody(GoogleLoginDto), async (req, res) => {
    try {
        const result = await (0, auth_2.loginWithGoogle)(req.body);
        res.json({ success: true, ...result });
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : 'Google login failed';
        const status = msg.includes('not configured') ? 503 : 401;
        res.status(status).json({ success: false, message: msg });
    }
});
router.get('/me', auth_1.authenticate, (req, res) => {
    res.json({ success: true, user: req.user });
});
router.post('/forgot-password', validateBody(ForgotPasswordDto), async (_req, res) => {
    try {
        // Stub: in production would send reset email
        res.json({ success: true, message: 'If an account exists with this email, you will receive a password reset link.' });
    }
    catch (err) {
        res.status(500).json({ success: false, message: 'Request failed' });
    }
});
router.post('/google/link', auth_1.authenticate, validateBody(GoogleLinkDto), async (req, res) => {
    try {
        const user = req.user;
        const updatedUser = await (0, auth_2.linkGoogleAccount)(user.id, req.body.idToken);
        res.json({ success: true, user: updatedUser });
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to link Google account';
        const status = msg.includes('not configured') ? 503 : 400;
        res.status(status).json({ success: false, message: msg });
    }
});
router.post('/google/unlink', auth_1.authenticate, async (req, res) => {
    try {
        const user = req.user;
        const updatedUser = await (0, auth_2.unlinkGoogleAccount)(user.id);
        res.json({ success: true, user: updatedUser });
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to unlink Google account';
        res.status(400).json({ success: false, message: msg });
    }
});
exports.authRoutes = router;
//# sourceMappingURL=auth.js.map