import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('3000'),
  DATABASE_URL: z.string().default('postgresql://postgres:postgres@localhost:5432/khattaf'),
  REDIS_URL: z.string().default('redis://localhost:6379'),

  // JWT
  JWT_SECRET: z.string().default('khattaf-super-secret-key-change-in-production'),
  JWT_EXPIRES_IN: z.string().default('7d'),

  // Twilio (SMS)
  TWILIO_ACCOUNT_SID: z.string().optional(),
  TWILIO_AUTH_TOKEN: z.string().optional(),
  TWILIO_PHONE_NUMBER: z.string().optional(),

  // Firebase (Push Notifications)
  FIREBASE_PROJECT_ID: z.string().optional(),
  FIREBASE_PRIVATE_KEY: z.string().optional(),
  FIREBASE_CLIENT_EMAIL: z.string().optional(),

  // Payment Gateways
  CASHPLUS_API_KEY: z.string().optional(),
  CASHPLUS_MERCHANT_ID: z.string().optional(),
  INWI_MONEY_API_KEY: z.string().optional(),
  STRIPE_SECRET_KEY: z.string().optional(),

  // CORS
  CORS_ORIGINS: z.string().default('http://localhost:3000,http://localhost:8081'),
});

const env = envSchema.parse(process.env);

export const config = {
  nodeEnv: env.NODE_ENV,
  port: parseInt(env.PORT, 10),
  databaseUrl: env.DATABASE_URL,
  redisUrl: env.REDIS_URL,

  jwt: {
    secret: env.JWT_SECRET,
    expiresIn: env.JWT_EXPIRES_IN,
  },

  twilio: {
    accountSid: env.TWILIO_ACCOUNT_SID,
    authToken: env.TWILIO_AUTH_TOKEN,
    phoneNumber: env.TWILIO_PHONE_NUMBER,
  },

  firebase: {
    projectId: env.FIREBASE_PROJECT_ID,
    privateKey: env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    clientEmail: env.FIREBASE_CLIENT_EMAIL,
  },

  payment: {
    cashplus: {
      apiKey: env.CASHPLUS_API_KEY,
      merchantId: env.CASHPLUS_MERCHANT_ID,
    },
    inwiMoney: {
      apiKey: env.INWI_MONEY_API_KEY,
    },
    stripe: {
      secretKey: env.STRIPE_SECRET_KEY,
    },
  },

  corsOrigins: env.CORS_ORIGINS.split(','),

  // Moroccan cities with their taxi colors
  cities: {
    casablanca: { nameAr: 'الدار البيضاء', nameFr: 'Casablanca', color: '#E53935' },
    marrakech: { nameAr: 'مراكش', nameFr: 'Marrakech', color: '#FFB300' },
    rabat: { nameAr: 'الرباط', nameFr: 'Rabat', color: '#1E88E5' },
    tangier: { nameAr: 'طنجة', nameFr: 'Tanger', color: '#43A047' },
    fes: { nameAr: 'فاس', nameFr: 'Fès', color: '#6D4C41' },
    agadir: { nameAr: 'أكادير', nameFr: 'Agadir', color: '#FB8C00' },
    meknes: { nameAr: 'مكناس', nameFr: 'Meknès', color: '#8E24AA' },
    oujda: { nameAr: 'وجدة', nameFr: 'Oujda', color: '#00897B' },
  },

  // Pricing defaults (in MAD)
  pricing: {
    petitTaxi: {
      baseFare: 7,
      perKm: 3,
      perMin: 0.5,
      minimum: 10,
    },
    grandTaxi: {
      baseFare: 0,
      perKm: 1.5,
      perPerson: true,
    },
    peakMultiplier: 1.3,
    nightMultiplier: 1.5, // 10 PM - 6 AM
  },

  // Commission rate
  commission: {
    standard: 0.15, // 15%
    premium: 0.20,  // 20%
    grandTaxi: 0.10, // 10%
  },
};
