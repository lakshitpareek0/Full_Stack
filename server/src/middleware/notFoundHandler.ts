import { Request, Response } from 'express';
import { sendError } from '../utils/apiResponse.js';

export const notFoundHandler = (req: Request, res: Response): void => {
  sendError(res, `Route ${req.method} ${req.originalUrl} not found`, 404, undefined, 'NOT_FOUND');
};
