"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.signToken = signToken;
exports.register = register;
exports.login = login;
exports.loginWithGoogle = loginWithGoogle;
exports.linkGoogleAccount = linkGoogleAccount;
exports.unlinkGoogleAccount = unlinkGoogleAccount;
const bcrypt_1 = __importDefault(require("bcrypt"));
const google_auth_library_1 = require("google-auth-library");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const database_1 = require("../config/database");
const env_1 = require("../config/env");
const User_1 = require("../entities/User");
const Brand_1 = require("../entities/Brand");
const Influencer_1 = require("../entities/Influencer");
const enums_1 = require("../types/enums");
const userRepo = () => database_1.AppDataSource.getRepository(User_1.User);
const brandRepo = () => database_1.AppDataSource.getRepository(Brand_1.Brand);
const influencerRepo = () => database_1.AppDataSource.getRepository(Influencer_1.Influencer);
const SALT_ROUNDS = 12;
function signToken(payload) {
    const options = {
        expiresIn: env_1.env.JWT_EXPIRES_IN,
    };
    return jsonwebtoken_1.default.sign({ sub: payload.sub, userType: payload.userType }, env_1.env.JWT_SECRET, options);
}
async function register(input) {
    const existing = await userRepo().findOne({ where: { email: input.email.toLowerCase() } });
    if (existing) {
        throw new Error('Email already registered');
    }
    // Parse fullName into firstName/lastName for brand registration
    let firstName = input.firstName ?? null;
    let lastName = input.lastName ?? null;
    const fullname = input.fullName?.trim() || null;
    if (fullname && !firstName) {
        const parts = fullname.split(/\s+/).filter(Boolean);
        if (parts.length >= 2) {
            firstName = parts[0] ?? null;
            lastName = parts.slice(1).join(' ') || null;
        }
        else {
            firstName = fullname;
        }
    }
    const passwordHash = await bcrypt_1.default.hash(input.password, SALT_ROUNDS);
    const user = userRepo().create({
        email: input.email.toLowerCase(),
        passwordHash,
        userType: input.userType,
        firstName,
        lastName,
        fullname: fullname ?? (firstName && lastName ? `${firstName} ${lastName}`.trim() : null),
        isActive: true,
    });
    await userRepo().save(user);
    if (user.userType === enums_1.UserType.BRAND) {
        const brandName = input.brandName?.trim() || (user.firstName ? `${user.firstName}'s Brand` : null) || user.email.split('@')[0] || 'My Brand';
        await brandRepo().save(brandRepo().create({ userId: user.id, brandName }));
    }
    else if (user.userType === enums_1.UserType.INFLUENCER) {
        const username = (user.email.split('@')[0] || 'user').replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 50) || 'influencer';
        const taken = await influencerRepo().findOne({ where: { username } });
        await influencerRepo().save(influencerRepo().create({ userId: user.id, username: taken ? `${username}_${user.id.slice(0, 8)}` : username }));
    }
    const authUser = {
        id: user.id,
        email: user.email,
        userType: user.userType,
        firstName: user.firstName,
        lastName: user.lastName,
        avatarUrl: null,
    };
    const accessToken = signToken({ sub: user.id, userType: user.userType });
    return { user: authUser, accessToken };
}
function looksLikeEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}
async function login(input) {
    const identifier = input.email.trim().toLowerCase();
    const byEmail = looksLikeEmail(identifier);
    const user = byEmail
        ? await userRepo().findOne({ where: { email: identifier } })
        : await userRepo().findOne({ where: { phone: input.email.trim() } });
    if (!user || !user.passwordHash) {
        throw new Error('Invalid email or password');
    }
    if (!user.isActive) {
        throw new Error('Account is deactivated');
    }
    const valid = await bcrypt_1.default.compare(input.password, user.passwordHash);
    if (!valid) {
        throw new Error('Invalid email or password');
    }
    const authUser = {
        id: user.id,
        email: user.email,
        userType: user.userType,
        firstName: user.firstName,
        lastName: user.lastName,
        avatarUrl: user.avatarUrl ?? null,
    };
    const accessToken = signToken({ sub: user.id, userType: user.userType });
    return { user: authUser, accessToken };
}
/**
 * Verify Google ID token and return existing user or create one.
 * New users require userType in the request; default is INFLUENCER.
 */
async function loginWithGoogle(input) {
    if (!env_1.env.GOOGLE_CLIENT_ID) {
        throw new Error('Google login is not configured (missing GOOGLE_CLIENT_ID)');
    }
    const client = new google_auth_library_1.OAuth2Client(env_1.env.GOOGLE_CLIENT_ID);
    const ticket = await client.verifyIdToken({
        idToken: input.idToken,
        audience: env_1.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    if (!payload?.sub || !payload.email) {
        throw new Error('Invalid Google token: missing sub or email');
    }
    const googleId = payload.sub;
    const email = payload.email.toLowerCase();
    const firstName = payload.given_name ?? null;
    const lastName = payload.family_name ?? null;
    const avatarUrl = payload.picture ?? null;
    let user = await userRepo().findOne({
        where: [{ googleId }, { email }],
        select: ['id', 'email', 'userType', 'firstName', 'lastName', 'avatarUrl', 'googleId', 'isActive'],
    });
    if (user) {
        if (!user.isActive) {
            throw new Error('Account is deactivated');
        }
        if (!user.googleId) {
            await userRepo().update(user.id, { googleId, avatarUrl, firstName, lastName });
            user.firstName = firstName;
            user.lastName = lastName;
            user.avatarUrl = avatarUrl;
        }
    }
    else {
        const userType = input.userType ?? enums_1.UserType.INFLUENCER;
        const newUser = userRepo().create({
            email,
            passwordHash: null,
            googleId,
            userType,
            firstName,
            lastName,
            avatarUrl,
            isActive: true,
        });
        await userRepo().save(newUser);
        user = newUser;
        if (userType === enums_1.UserType.BRAND) {
            const brandName = firstName ? `${firstName}'s Brand` : email.split('@')[0] || 'My Brand';
            await brandRepo().save(brandRepo().create({ userId: user.id, brandName }));
        }
        else if (userType === enums_1.UserType.INFLUENCER) {
            const username = (email.split('@')[0] || 'user').replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 50) || 'influencer';
            const taken = await influencerRepo().findOne({ where: { username } });
            await influencerRepo().save(influencerRepo().create({ userId: user.id, username: taken ? `${username}_${user.id.slice(0, 8)}` : username }));
        }
    }
    const authUser = {
        id: user.id,
        email: user.email,
        userType: user.userType,
        firstName: user.firstName,
        lastName: user.lastName,
        avatarUrl: user.avatarUrl ?? null,
    };
    const accessToken = signToken({ sub: user.id, userType: user.userType });
    return { user: authUser, accessToken };
}
/**
 * Link a Google account to an existing authenticated user.
 * Google email must match the user's email.
 */
async function linkGoogleAccount(userId, idToken) {
    if (!env_1.env.GOOGLE_CLIENT_ID) {
        throw new Error('Google login is not configured (missing GOOGLE_CLIENT_ID)');
    }
    const user = await userRepo().findOne({
        where: { id: userId },
        select: ['id', 'email', 'userType', 'firstName', 'lastName', 'avatarUrl', 'googleId', 'passwordHash', 'isActive'],
    });
    if (!user)
        throw new Error('User not found');
    if (!user.isActive)
        throw new Error('Account is deactivated');
    if (user.googleId)
        throw new Error('Google account is already linked');
    const client = new google_auth_library_1.OAuth2Client(env_1.env.GOOGLE_CLIENT_ID);
    const ticket = await client.verifyIdToken({
        idToken,
        audience: env_1.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    if (!payload?.sub || !payload.email) {
        throw new Error('Invalid Google token: missing sub or email');
    }
    const googleId = payload.sub;
    const email = payload.email.toLowerCase();
    if (email !== user.email.toLowerCase()) {
        throw new Error('Google account email must match your account email');
    }
    const existingByGoogleId = await userRepo().findOne({ where: { googleId } });
    if (existingByGoogleId && existingByGoogleId.id !== userId) {
        throw new Error('This Google account is already linked to another user');
    }
    const firstName = payload.given_name ?? user.firstName;
    const lastName = payload.family_name ?? user.lastName;
    const avatarUrl = payload.picture ?? user.avatarUrl;
    await userRepo().update(userId, { googleId, avatarUrl, firstName, lastName });
    return {
        id: user.id,
        email: user.email,
        userType: user.userType,
        firstName,
        lastName,
        avatarUrl,
    };
}
/**
 * Unlink Google from the user's account.
 * User must have a password set; otherwise they would be unable to log in.
 */
async function unlinkGoogleAccount(userId) {
    const user = await userRepo().findOne({
        where: { id: userId },
        select: ['id', 'email', 'userType', 'firstName', 'lastName', 'avatarUrl', 'googleId', 'passwordHash', 'isActive'],
    });
    if (!user)
        throw new Error('User not found');
    if (!user.isActive)
        throw new Error('Account is deactivated');
    if (!user.googleId)
        throw new Error('Google account is not linked');
    if (!user.passwordHash) {
        throw new Error('Add a password to your account before unlinking Google');
    }
    await userRepo().update(userId, { googleId: null, avatarUrl: null });
    return {
        id: user.id,
        email: user.email,
        userType: user.userType,
        firstName: user.firstName,
        lastName: user.lastName,
        avatarUrl: null,
    };
}
//# sourceMappingURL=auth.js.map