import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';

export const errorHandler = (
  err: Error,
  _req: AuthRequest,
  res: Response,
  _next: NextFunction
) => {
  console.error('Error:', err);

  const statusCode = res.statusCode !== 200 ? res.statusCode : 500;

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

export const notFound = (_req: AuthRequest, res: Response, next: NextFunction) => {
  const error = new Error(`Not Found - ${_req.originalUrl}`);
  res.status(404);
  next(error);
};
