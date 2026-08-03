import { Request, Response, NextFunction } from 'express';
import ResponseHandler from '../../utils/ResponseHandler.js';
import HTTP_STATUS from '../../utils/httpStatusCodes.js';
import { logger } from '../../infrastructure/Di/shared.di.js';

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  logger.error(err.message, err.stack);

  let statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR;
  let message = 'Internal Server Error';

  if ('statusCode' in err && typeof (err as any).statusCode === 'number') {
    statusCode = (err as any).statusCode;
    message = err.message;
  } else if (err instanceof Error) {
    message = err.message;
  }

  ResponseHandler.error(res, message, statusCode, err);
};
