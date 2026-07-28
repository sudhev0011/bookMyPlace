import { Request, Response, NextFunction } from 'express';
import { ZodError, ZodSchema } from 'zod';
import ResponseHandler from '../../utils/ResponseHandler.js';
import HTTP_STATUS from '../../utils/httpStatusCodes.js';

export const validateRequest = (schema: ZodSchema) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = (await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      })) as Record<string, any>;

      if (parsed.body) {
        req.body = parsed.body;
      }
      if (parsed.query) {
        Object.defineProperty(req, 'query', {
          value: parsed.query,
          writable: true,
          configurable: true,
          enumerable: true,
        });
      }
      if (parsed.params) {
        Object.defineProperty(req, 'params', {
          value: parsed.params,
          writable: true,
          configurable: true,
          enumerable: true,
        });
      }

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const formattedErrors = error.issues.map((err) => ({
          field: err.path.slice(1).join('.'), 
          message: err.message,
        }));

        ResponseHandler.error(
          res, 
          'Validation failed', 
          HTTP_STATUS.BAD_REQUEST, 
          formattedErrors
        );
        return;
      }
      next(error);
    }
  };
};