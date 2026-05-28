import { Router } from 'express';
import { IsString, IsOptional, MinLength } from 'class-validator';
import { authenticate } from '../middleware/auth';
import { sendMessage } from '../services/message';

const router = Router();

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

class SendMessageDto {
  @IsString()
  recipientId!: string;

  @IsOptional()
  @IsString()
  subject?: string;

  @IsString()
  @MinLength(1)
  body!: string;

  @IsOptional()
  @IsString()
  campaignId?: string;
}

router.post('/', authenticate, validateBody(SendMessageDto), async (req, res) => {
  try {
    const msg = await sendMessage(req.user!.id, req.body);
    res.status(201).json({ success: true, data: msg });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to send message';
    res.status(400).json({ success: false, message: msg });
  }
});

export const messageRoutes = router;
