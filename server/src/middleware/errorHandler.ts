import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/appError.js';
import { sendError } from '../utils/apiResponse.js';
import { env } from '../config/env.js';

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  if (err instanceof AppError) {
    sendError(res, err.message, err.statusCode, err.errors);
    return;
  }

  // Handle Mongoose CastError or ValidationError
  if (err.name === 'ValidationError') {
    sendError(res, 'Database validation error', 400, err.message);
    return;
  }

  if (err.name === 'CastError') {
    sendError(res, 'Invalid entity identifier', 400);
    return;
  }

  console.error('[Unhandled Error]:', err);

  const message = env.NODE_ENV === 'production' ? 'Internal server error' : err.message;
  const details = env.NODE_ENV === 'production' ? undefined : err.stack;

  sendError(res, message, 500, details);
};
