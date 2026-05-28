import { Router } from 'express';
import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { authenticate } from '../middleware/auth';
import {
  register as registerService,
  login as loginService,
  loginWithGoogle as loginWithGoogleService,
  linkGoogleAccount as linkGoogleAccountService,
  unlinkGoogleAccount as unlinkGoogleAccountService,
} from '../services/auth';
import { UserType } from '../types/enums';

const router = Router();

class RegisterDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  password!: string;

  @IsEnum(UserType)
  userType!: UserType;

  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  /** For brand registration: full name (stored in user.fullname) */
  @IsOptional()
  @IsString()
  fullName?: string;

  /** For brand registration: brand/company name */
  @IsOptional()
  @IsString()
  brandName?: string;
}

class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  password!: string;
}

class GoogleLoginDto {
  @IsString()
  idToken!: string;

  @IsOptional()
  @IsEnum(UserType)
  userType?: UserType;
}

class GoogleLinkDto {
  @IsString()
  idToken!: string;
}

class ForgotPasswordDto {
  @IsEmail()
  email!: string;
}

function validateBody(dtoClass: new () => object) {
  return async (req: import('express').Request, res: import('express').Response, next: import('express').NextFunction) => {
    const { validate } = await import('class-validator');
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
    const result = await registerService(req.body);
    res.status(201).json({ success: true, ...result });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Registration failed';
    res.status(400).json({ success: false, message: msg });
  }
});

router.post('/login', validateBody(LoginDto), async (req, res) => {
  try {
    const result = await loginService(req.body);
    res.json({ success: true, ...result });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Login failed';
    res.status(401).json({ success: false, message: msg });
  }
});

router.post('/google', validateBody(GoogleLoginDto), async (req, res) => {
  try {
    const result = await loginWithGoogleService(req.body);
    res.json({ success: true, ...result });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Google login failed';
    const status = msg.includes('not configured') ? 503 : 401;
    res.status(status).json({ success: false, message: msg });
  }
});

router.get('/me', authenticate, (req, res) => {
  res.json({ success: true, user: req.user });
});

router.post('/forgot-password', validateBody(ForgotPasswordDto), async (_req, res) => {
  try {
    // Stub: in production would send reset email
    res.json({ success: true, message: 'If an account exists with this email, you will receive a password reset link.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Request failed' });
  }
});

router.post('/google/link', authenticate, validateBody(GoogleLinkDto), async (req, res) => {
  try {
    const user = req.user!;
    const updatedUser = await linkGoogleAccountService(user.id, req.body.idToken);
    res.json({ success: true, user: updatedUser });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to link Google account';
    const status = msg.includes('not configured') ? 503 : 400;
    res.status(status).json({ success: false, message: msg });
  }
});

router.post('/google/unlink', authenticate, async (req, res) => {
  try {
    const user = req.user!;
    const updatedUser = await unlinkGoogleAccountService(user.id);
    res.json({ success: true, user: updatedUser });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to unlink Google account';
    res.status(400).json({ success: false, message: msg });
  }
});

export const authRoutes = router;
