import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppDataSource } from '../config/database';
import { env } from '../config/env';
import { User } from '../entities/User';
import { UserType } from '../types/enums';
import { AuthUser } from '../services/auth';

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

const userRepo = () => AppDataSource.getRepository(User);

export async function authenticate(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    const token =
      authHeader?.startsWith('Bearer ')
        ? authHeader.slice(7)
        : typeof req.query.token === 'string'
        ? req.query.token
        : null;
    if (!token) {
      res.status(401).json({ success: false, message: 'Authorization token required' });
      return;
    }

    const decoded = jwt.verify(token, env.JWT_SECRET) as { sub: string; userType: UserType };
    const user = await userRepo().findOne({
      where: { id: decoded.sub },
      select: ['id', 'email', 'userType', 'firstName', 'lastName', 'avatarUrl', 'isActive'],
    });
    if (!user) {
      res.status(401).json({ success: false, message: 'User not found' });
      return;
    }
    if (!user.isActive) {
      res.status(401).json({ success: false, message: 'Account is deactivated' });
      return;
    }

    req.user = {
      id: user.id,
      email: user.email,
      userType: user.userType,
      firstName: user.firstName,
      lastName: user.lastName,
      avatarUrl: user.avatarUrl ?? null,
    };
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}

export function requireRole(...allowedRoles: UserType[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }
    if (!allowedRoles.includes(req.user.userType)) {
      res.status(403).json({ success: false, message: 'Insufficient permissions' });
      return;
    }
    next();
  };
}
