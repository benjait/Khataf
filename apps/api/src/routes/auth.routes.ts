import { Router } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { nanoid } from 'nanoid';
import { prisma } from '../db/client.js';
import { config } from '../config/index.js';
import { AppError, Errors } from '../middleware/errorHandler.js';
import { authenticate } from '../middleware/auth.js';
import { sendOTP, verifyOTP } from '../services/sms.service.js';
import { logger } from '../utils/logger.js';

export const authRouter = Router();

// Validation schemas
const phoneSchema = z.object({
  phone: z
    .string()
    .regex(/^(\+212|0)(6|7)\d{8}$/, 'Invalid Moroccan phone number'),
});

const verifyOTPSchema = z.object({
  phone: z.string(),
  code: z.string().length(6),
  deviceId: z.string().optional(),
  deviceType: z.enum(['ios', 'android', 'web']).optional(),
  deviceName: z.string().optional(),
  pushToken: z.string().optional(),
});

const registerSchema = z.object({
  phone: z.string(),
  firstName: z.string().min(2),
  firstNameAr: z.string().optional(),
  lastName: z.string().min(2),
  lastNameAr: z.string().optional(),
  email: z.string().email().optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
  preferredLanguage: z.enum(['ar-MA', 'fr', 'en']).default('ar-MA'),
  role: z.enum(['PASSENGER', 'DRIVER']).default('PASSENGER'),
});

// Request OTP
authRouter.post('/request-otp', async (req, res, next) => {
  try {
    const { phone } = phoneSchema.parse(req.body);

    // Normalize phone number to +212 format
    const normalizedPhone = phone.startsWith('0')
      ? `+212${phone.slice(1)}`
      : phone;

    // Generate and send OTP
    await sendOTP(normalizedPhone);

    res.json({
      success: true,
      data: {
        message: 'OTP sent successfully',
        messageAr: 'تم إرسال رمز التحقق',
        phone: normalizedPhone,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Verify OTP and login/register
authRouter.post('/verify-otp', async (req, res, next) => {
  try {
    const data = verifyOTPSchema.parse(req.body);

    // Normalize phone
    const normalizedPhone = data.phone.startsWith('0')
      ? `+212${data.phone.slice(1)}`
      : data.phone;

    // Verify OTP
    const isValid = await verifyOTP(normalizedPhone, data.code);
    if (!isValid) {
      throw Errors.INVALID_OTP;
    }

    // Check if user exists
    let user = await prisma.user.findUnique({
      where: { phone: normalizedPhone },
      include: { passenger: true, driver: true },
    });

    const isNewUser = !user;

    if (!user) {
      // Create new user (will complete registration later)
      user = await prisma.user.create({
        data: {
          phone: normalizedPhone,
          phoneVerified: true,
          firstName: '',
          lastName: '',
          status: 'PENDING_VERIFICATION',
        },
        include: { passenger: true, driver: true },
      });
    } else {
      // Update phone verified status
      user = await prisma.user.update({
        where: { id: user.id },
        data: { phoneVerified: true },
        include: { passenger: true, driver: true },
      });
    }

    // Create session
    const session = await prisma.session.create({
      data: {
        userId: user.id,
        token: nanoid(64),
        deviceId: data.deviceId,
        deviceType: data.deviceType,
        deviceName: data.deviceName,
        pushToken: data.pushToken,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      },
    });

    // Generate JWT
    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role,
        sessionId: session.id,
      },
      config.jwt.secret,
      { expiresIn: '30d' }
    );

    logger.info({ userId: user.id, isNewUser }, 'User authenticated');

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          phone: user.phone,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          status: user.status,
          preferredLanguage: user.preferredLanguage,
          isNewUser,
          needsRegistration: !user.firstName,
          passenger: user.passenger,
          driver: user.driver,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// Complete registration
authRouter.post('/register', authenticate, async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);

    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        firstName: data.firstName,
        firstNameAr: data.firstNameAr,
        lastName: data.lastName,
        lastNameAr: data.lastNameAr,
        email: data.email,
        gender: data.gender,
        preferredLanguage: data.preferredLanguage,
        role: data.role,
        status: 'ACTIVE',
      },
    });

    // Create passenger or driver profile
    if (data.role === 'PASSENGER') {
      await prisma.passenger.create({
        data: { userId: user.id },
      });
    }
    // Driver needs additional verification, created separately

    res.json({
      success: true,
      data: {
        message: 'Registration completed',
        messageAr: 'تم التسجيل بنجاح',
        user: {
          id: user.id,
          phone: user.phone,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          status: user.status,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get current user
authRouter.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: {
        passenger: {
          include: { savedPlaces: true, paymentMethods: true },
        },
        driver: {
          include: { vehicles: true, badges: true },
        },
        emergencyContacts: true,
      },
    });

    if (!user) {
      throw Errors.USER_NOT_FOUND;
    }

    res.json({
      success: true,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
});

// Update profile
authRouter.patch('/profile', authenticate, async (req, res, next) => {
  try {
    const updateSchema = z.object({
      firstName: z.string().min(2).optional(),
      firstNameAr: z.string().optional(),
      lastName: z.string().min(2).optional(),
      lastNameAr: z.string().optional(),
      email: z.string().email().optional(),
      avatar: z.string().url().optional(),
      preferredLanguage: z.enum(['ar-MA', 'fr', 'en']).optional(),
      city: z.string().optional(),
    });

    const data = updateSchema.parse(req.body);

    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data,
    });

    res.json({
      success: true,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
});

// Logout
authRouter.post('/logout', authenticate, async (req, res, next) => {
  try {
    await prisma.session.delete({
      where: { id: req.user!.sessionId },
    });

    res.json({
      success: true,
      data: {
        message: 'Logged out successfully',
        messageAr: 'تم تسجيل الخروج',
      },
    });
  } catch (error) {
    next(error);
  }
});

// Logout all devices
authRouter.post('/logout-all', authenticate, async (req, res, next) => {
  try {
    await prisma.session.deleteMany({
      where: { userId: req.user!.id },
    });

    res.json({
      success: true,
      data: {
        message: 'Logged out from all devices',
        messageAr: 'تم تسجيل الخروج من جميع الأجهزة',
      },
    });
  } catch (error) {
    next(error);
  }
});
