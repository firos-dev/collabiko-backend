export declare const env: {
    readonly NODE_ENV: string;
    readonly PORT: number;
    readonly DB_HOST: string;
    readonly DB_PORT: number;
    readonly DB_NAME: string;
    readonly DB_USER: string;
    readonly DB_PASSWORD: string;
    readonly DB_SSL: boolean;
    readonly ALLOWED_ORIGINS: string[];
    readonly RATE_LIMIT_WINDOW_MS: number;
    readonly RATE_LIMIT_MAX: number;
    readonly JWT_SECRET: string;
    readonly JWT_EXPIRES_IN: string;
    /** Google OAuth – required for Google login. Create at https://console.cloud.google.com/apis/credentials */
    readonly GOOGLE_CLIENT_ID: string;
};
export declare const isProduction: boolean;
//# sourceMappingURL=env.d.ts.map