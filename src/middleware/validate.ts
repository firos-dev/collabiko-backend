import { Request, Response, NextFunction } from 'express';
import { validate } from 'class-validator';

export function validateBody(dtoClass: new () => object) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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
