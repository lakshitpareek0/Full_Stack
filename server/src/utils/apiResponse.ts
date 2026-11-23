import { Response } from 'express';

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: {
    code?: string;
    message: string;
    details?: unknown;
  };
  meta?: Record<string, unknown>;
}

export const sendSuccess = <T>(
  res: Response,
  data?: T,
  message?: string,
  statusCode = 200,
  meta?: Record<string, unknown>,
): Response => {
  const payload: ApiResponse<T> = {
    success: true,
    ...(message && { message }),
    ...(data !== undefined && { data }),
    ...(meta && { meta }),
  };
  return res.status(statusCode).json(payload);
};

export const sendError = (
  res: Response,
  message: string,
  statusCode = 500,
  details?: unknown,
  code?: string,
): Response => {
  const errorPayload: { message: string; code?: string; details?: unknown } = {
    message,
  };
  if (code) {
    errorPayload.code = code;
  }
  if (details !== undefined) {
    errorPayload.details = details;
  }

  const payload: ApiResponse = {
    success: false,
    error: errorPayload,
  };
  return res.status(statusCode).json(payload);
};
