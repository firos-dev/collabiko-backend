import { Router } from 'express';
import { IsEmail, IsString, MinLength } from 'class-validator';
import { createContactInquiry } from '../services/contact';

const router = Router();

class ContactDto {
  @IsString()
  @MinLength(1)
  name!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(1)
  message!: string;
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

router.post('/', validateBody(ContactDto), async (req, res) => {
  try {
    await createContactInquiry(req.body);
    res.status(201).json({ success: true, message: 'Message sent successfully' });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to submit';
    res.status(400).json({ success: false, message: msg });
  }
});

export const contactRoutes = router;
