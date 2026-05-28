import { Request, Response, NextFunction } from 'express';
import { UserType } from '../types/enums';
import { AuthUser } from '../services/auth';
declare global {
    namespace Express {
        interface Request {
            user?: AuthUser;
        }
    }
}
export declare function authenticate(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function requireRole(...allowedRoles: UserType[]): (req: Request, res: Response, next: NextFunction) => void;
//# sourceMappingURL=auth.d.ts.map