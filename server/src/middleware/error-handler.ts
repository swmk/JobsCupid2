import { Request, Response, NextFunction } from 'express';
import { AppError, ApiError } from '@jobscupid/shared';
import { ZodError } from 'zod';

export function errorHandler(
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Log error (without PII)
  console.error('Error:', {
    name: err.name,
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });

  // Handle AppError
  if (err instanceof AppError) {
    const response: ApiError = {
      error: err.name,
      message: err.message,
      statusCode: err.statusCode,
      details: err.details,
    };
    res.status(err.statusCode).json(response);
    return;
  }

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    const response: ApiError = {
      error: 'ValidationError',
      message: 'Invalid request data',
      statusCode: 400,
      details: err.errors,
    };
    res.status(400).json(response);
    return;
  }

  // Handle Multer errors
  if (err.name === 'MulterError') {
    const response: ApiError = {
      error: 'UploadError',
      message: err.message,
      statusCode: 400,
    };
    res.status(400).json(response);
    return;
  }

  // Default server error
  const response: ApiError = {
    error: 'InternalServerError',
    message: process.env.NODE_ENV === 'development'
      ? err.message
      : 'An unexpected error occurred',
    statusCode: 500,
  };
  res.status(500).json(response);
}
