import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';
import { AppError, Errors } from '../middleware/errorHandler.js';

// In-memory OTP store (use Redis in production)
const otpStore = new Map<string, { code: string; expiresAt: Date }>();

// Generate 6-digit OTP
const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP via SMS
export const sendOTP = async (phone: string): Promise<void> => {
  const code = generateOTP();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

  // Store OTP
  otpStore.set(phone, { code, expiresAt });

  // In development, log the OTP
  if (config.nodeEnv === 'development') {
    logger.info({ phone, code }, 'OTP generated (dev mode)');
    return;
  }

  // Send via Twilio in production
  if (config.twilio.accountSid && config.twilio.authToken) {
    try {
      const twilio = await import('twilio');
      const client = twilio.default(
        config.twilio.accountSid,
        config.twilio.authToken
      );

      await client.messages.create({
        body: `خطاف - رمز التحقق ديالك هو: ${code}\nKhattaf - Your verification code is: ${code}`,
        from: config.twilio.phoneNumber,
        to: phone,
      });

      logger.info({ phone }, 'OTP sent via Twilio');
    } catch (error) {
      logger.error({ error, phone }, 'Failed to send OTP via Twilio');
      throw new AppError(
        'Failed to send verification code',
        500,
        'SMS_FAILED',
        'فشل إرسال رمز التحقق'
      );
    }
  } else {
    // Fallback: just log (for demo purposes)
    logger.warn({ phone, code }, 'OTP not sent (Twilio not configured)');
  }
};

// Verify OTP
export const verifyOTP = async (phone: string, code: string): Promise<boolean> => {
  const stored = otpStore.get(phone);

  if (!stored) {
    // In development, accept any 6-digit code
    if (config.nodeEnv === 'development' && code.length === 6) {
      return true;
    }
    throw Errors.INVALID_OTP;
  }

  if (stored.expiresAt < new Date()) {
    otpStore.delete(phone);
    throw Errors.OTP_EXPIRED;
  }

  if (stored.code !== code) {
    return false;
  }

  // OTP is valid, remove it
  otpStore.delete(phone);
  return true;
};

// Moroccan-specific message templates
export const smsTemplates = {
  rideConfirmed: (driverName: string, vehicle: string, plate: string) => ({
    ar: `خطاف: السائق ${driverName} جاي ليك. السيارة: ${vehicle} - ${plate}`,
    fr: `Khattaf: ${driverName} arrive. Véhicule: ${vehicle} - ${plate}`,
    en: `Khattaf: ${driverName} is on the way. Vehicle: ${vehicle} - ${plate}`,
  }),
  driverArrived: (driverName: string) => ({
    ar: `خطاف: السائق ${driverName} وصل!`,
    fr: `Khattaf: ${driverName} est arrivé!`,
    en: `Khattaf: ${driverName} has arrived!`,
  }),
  rideCompleted: (amount: number) => ({
    ar: `خطاف: شكرا! الفاتورة: ${amount} درهم`,
    fr: `Khattaf: Merci! Total: ${amount} MAD`,
    en: `Khattaf: Thanks! Total: ${amount} MAD`,
  }),
  sosAlert: (passengerName: string, location: string) => ({
    ar: `🚨 خطاف SOS: ${passengerName} طلب المساعدة! الموقع: ${location}`,
    fr: `🚨 Khattaf SOS: ${passengerName} a besoin d'aide! Location: ${location}`,
    en: `🚨 Khattaf SOS: ${passengerName} needs help! Location: ${location}`,
  }),
};
