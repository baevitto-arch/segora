import { Response, NextFunction, Request } from 'express';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    campusId: string;
    isVerified: boolean;
  };
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

export const successResponse = <T>(
  res: Response,
  data: T,
  message?: string,
  meta?: ApiResponse['meta'],
  statusCode = 200
): void => {
  const response: ApiResponse<T> = {
    success: true,
    message,
    data,
    meta,
  };
  res.status(statusCode).json(response);
};

export const errorResponse = (
  res: Response,
  message: string,
  statusCode = 400
): void => {
  const response: ApiResponse = {
    success: false,
    message,
  };
  res.status(statusCode).json(response);
};

export const asyncHandler = (fn: Function) => async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    await fn(req, res, next);
  } catch (error) {
    next(error);
  }
};

// ============================================================
// Alias untuk admin.ts dan transaction.ts yang menggunakan
// format respons berbeda (sendResponse / sendError)
// ============================================================

export const sendResponse = (
  res: Response,
  options: {
    message?: string;
    data?: unknown;
    statusCode?: number;
  }
): void => {
  res.status(options.statusCode || 200).json({
    success: true,
    message: options.message,
    data: options.data,
  });
};

export const sendError = (
  res: Response,
  statusCode: number,
  message: string,
  details?: unknown
): void => {
  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
  });
};
