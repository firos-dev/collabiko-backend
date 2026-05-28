import bcrypt from 'bcrypt';
import { OAuth2Client } from 'google-auth-library';
import jwt, { type Secret, type SignOptions } from 'jsonwebtoken';
import { AppDataSource } from '../config/database';
import { env } from '../config/env';
import { User } from '../entities/User';
import { Brand } from '../entities/Brand';
import { Influencer } from '../entities/Influencer';
import { UserType } from '../types/enums';

const userRepo = () => AppDataSource.getRepository(User);
const brandRepo = () => AppDataSource.getRepository(Brand);
const influencerRepo = () => AppDataSource.getRepository(Influencer);

const SALT_ROUNDS = 12;

export interface RegisterInput {
  email: string;
  password: string;
  userType: UserType;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  brandName?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  email: string;
  userType: UserType;
  firstName: string | null;
  lastName: string | null;
  avatarUrl: string | null;
}

export interface AuthResult {
  user: AuthUser;
  accessToken: string;
}

export function signToken(payload: { sub: string; userType: UserType }): string {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  };
  return jwt.sign(
    { sub: payload.sub, userType: payload.userType },
    env.JWT_SECRET as Secret,
    options
  );
}

export async function register(input: RegisterInput): Promise<AuthResult> {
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
    } else {
      firstName = fullname;
    }
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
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

  if (user.userType === UserType.BRAND) {
    const brandName = input.brandName?.trim() || (user.firstName ? `${user.firstName}'s Brand` : null) || user.email.split('@')[0] || 'My Brand';
    await brandRepo().save(brandRepo().create({ userId: user.id, brandName }));
  } else if (user.userType === UserType.INFLUENCER) {
    const username = (user.email.split('@')[0] || 'user').replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 50) || 'influencer';
    const taken = await influencerRepo().findOne({ where: { username } });
    await influencerRepo().save(
      influencerRepo().create({ userId: user.id, username: taken ? `${username}_${user.id.slice(0, 8)}` : username })
    );
  }

  const authUser: AuthUser = {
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

function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export async function login(input: LoginInput): Promise<AuthResult> {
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

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) {
    throw new Error('Invalid email or password');
  }

  const authUser: AuthUser = {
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

export interface GoogleLoginInput {
  idToken: string;
  /** Required when creating a new user (first-time Google sign-in). Ignored if account exists. */
  userType?: UserType;
}

/**
 * Verify Google ID token and return existing user or create one.
 * New users require userType in the request; default is INFLUENCER.
 */
export async function loginWithGoogle(input: GoogleLoginInput): Promise<AuthResult> {
  if (!env.GOOGLE_CLIENT_ID) {
    throw new Error('Google login is not configured (missing GOOGLE_CLIENT_ID)');
  }

  const client = new OAuth2Client(env.GOOGLE_CLIENT_ID);
  const ticket = await client.verifyIdToken({
    idToken: input.idToken,
    audience: env.GOOGLE_CLIENT_ID,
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
  } else {
    const userType = input.userType ?? UserType.INFLUENCER;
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
    if (userType === UserType.BRAND) {
      const brandName = firstName ? `${firstName}'s Brand` : email.split('@')[0] || 'My Brand';
      await brandRepo().save(brandRepo().create({ userId: user.id, brandName }));
    } else if (userType === UserType.INFLUENCER) {
      const username = (email.split('@')[0] || 'user').replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 50) || 'influencer';
      const taken = await influencerRepo().findOne({ where: { username } });
      await influencerRepo().save(
        influencerRepo().create({ userId: user.id, username: taken ? `${username}_${user.id.slice(0, 8)}` : username })
      );
    }
  }

  const authUser: AuthUser = {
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
export async function linkGoogleAccount(userId: string, idToken: string): Promise<AuthUser> {
  if (!env.GOOGLE_CLIENT_ID) {
    throw new Error('Google login is not configured (missing GOOGLE_CLIENT_ID)');
  }

  const user = await userRepo().findOne({
    where: { id: userId },
    select: ['id', 'email', 'userType', 'firstName', 'lastName', 'avatarUrl', 'googleId', 'passwordHash', 'isActive'],
  });
  if (!user) throw new Error('User not found');
  if (!user.isActive) throw new Error('Account is deactivated');
  if (user.googleId) throw new Error('Google account is already linked');

  const client = new OAuth2Client(env.GOOGLE_CLIENT_ID);
  const ticket = await client.verifyIdToken({
    idToken,
    audience: env.GOOGLE_CLIENT_ID,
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
export async function unlinkGoogleAccount(userId: string): Promise<AuthUser> {
  const user = await userRepo().findOne({
    where: { id: userId },
    select: ['id', 'email', 'userType', 'firstName', 'lastName', 'avatarUrl', 'googleId', 'passwordHash', 'isActive'],
  });
  if (!user) throw new Error('User not found');
  if (!user.isActive) throw new Error('Account is deactivated');
  if (!user.googleId) throw new Error('Google account is not linked');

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
