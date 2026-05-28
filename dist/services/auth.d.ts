import { UserType } from '../types/enums';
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
export declare function signToken(payload: {
    sub: string;
    userType: UserType;
}): string;
export declare function register(input: RegisterInput): Promise<AuthResult>;
export declare function login(input: LoginInput): Promise<AuthResult>;
export interface GoogleLoginInput {
    idToken: string;
    /** Required when creating a new user (first-time Google sign-in). Ignored if account exists. */
    userType?: UserType;
}
/**
 * Verify Google ID token and return existing user or create one.
 * New users require userType in the request; default is INFLUENCER.
 */
export declare function loginWithGoogle(input: GoogleLoginInput): Promise<AuthResult>;
/**
 * Link a Google account to an existing authenticated user.
 * Google email must match the user's email.
 */
export declare function linkGoogleAccount(userId: string, idToken: string): Promise<AuthUser>;
/**
 * Unlink Google from the user's account.
 * User must have a password set; otherwise they would be unable to log in.
 */
export declare function unlinkGoogleAccount(userId: string): Promise<AuthUser>;
//# sourceMappingURL=auth.d.ts.map