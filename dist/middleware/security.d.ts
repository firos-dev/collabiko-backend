import cors from 'cors';
/**
 * SQL injection prevention: use TypeORM parameterized queries only.
 * Never concatenate or interpolate user input into raw SQL strings.
 * Use QueryBuilder with parameters or repository methods that accept objects.
 */
export declare const helmetMiddleware: (req: import("http").IncomingMessage, res: import("http").ServerResponse, next: (err?: unknown) => void) => void;
export declare const corsMiddleware: (req: cors.CorsRequest, res: {
    statusCode?: number | undefined;
    setHeader(key: string, value: string): any;
    end(): any;
}, next: (err?: any) => any) => void;
export declare const rateLimitMiddleware: import("express-rate-limit").RateLimitRequestHandler;
export declare const hppMiddleware: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
/** Default body size limit: 10kb. Apply with express.json({ limit: '10kb' }) where app is created. */
//# sourceMappingURL=security.d.ts.map