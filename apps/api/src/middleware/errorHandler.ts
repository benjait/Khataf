import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { logger } from '../utils/logger.js';

export class AppError extends Error {
  statusCode: number;
  code: string;
  messageAr?: string;

  constructor(
    message: string,
    statusCode: number = 500,
    code: string = 'INTERNAL_ERROR',
    messageAr?: string
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.messageAr = messageAr;
  }
}

// Common errors in English and Arabic (Darija)
export const Errors = {
  UNAUTHORIZED: new AppError(
    'Unauthorized',
    401,
    'UNAUTHORIZED',
    'ماعندكش الصلاحية'
  ),
  INVALID_TOKEN: new AppError(
    'Invalid or expired token',
    401,
    'INVALID_TOKEN',
    'التوكن غير صالح أو منتهي الصلاحية'
  ),
  USER_NOT_FOUND: new AppError(
    'User not found',
    404,
    'USER_NOT_FOUND',
    'المستخدم غير موجود'
  ),
  DRIVER_NOT_FOUND: new AppError(
    'Driver not found',
    404,
    'DRIVER_NOT_FOUND',
    'السائق غير موجود'
  ),
  RIDE_NOT_FOUND: new AppError(
    'Ride not found',
    404,
    'RIDE_NOT_FOUND',
    'الرحلة غير موجودة'
  ),
  INVALID_OTP: new AppError(
    'Invalid verification code',
    400,
    'INVALID_OTP',
    'رمز التحقق غير صحيح'
  ),
  OTP_EXPIRED: new AppError(
    'Verification code expired',
    400,
    'OTP_EXPIRED',
    'رمز التحقق منتهي الصلاحية'
  ),
  PHONE_EXISTS: new AppError(
    'Phone number already registered',
    409,
    'PHONE_EXISTS',
    'رقم الهاتف مسجل من قبل'
  ),
  DRIVER_OFFLINE: new AppError(
    'Driver is offline',
    400,
    'DRIVER_OFFLINE',
    'السائق غير متصل'
  ),
  NO_DRIVERS: new AppError(
    'No drivers available',
    400,
    'NO_DRIVERS',
    'مكاينش سياقة دابا'
  ),
  RIDE_CANCELLED: new AppError(
    'Ride has been cancelled',
    400,
    'RIDE_CANCELLED',
    'تم إلغاء الرحلة'
  ),
  PAYMENT_FAILED: new AppError(
    'Payment failed',
    400,
    'PAYMENT_FAILED',
    'فشل الدفع'
  ),
  INVALID_LOCATION: new AppError(
    'Invalid location',
    400,
    'INVALID_LOCATION',
    'الموقع غير صالح'
  ),
  OUTSIDE_SERVICE_AREA: new AppError(
    'Location is outside service area',
    400,
    'OUTSIDE_SERVICE_AREA',
    'الموقع خارج منطقة الخدمة'
  ),
};

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  logger.error({
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        messageAr: 'خطأ في البيانات',
        details: err.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      },
    });
  }

  // Handle AppError
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        messageAr: err.messageAr,
      },
    });
  }

  // Handle unknown errors
  return res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
      messageAr: 'حدث خطأ غير متوقع',
    },
  });
};
