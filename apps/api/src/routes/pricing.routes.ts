import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db/client.js';
import { config } from '../config/index.js';
import { optionalAuth } from '../middleware/auth.js';
import { getIntercityPrice, applyPromo } from '../services/pricing.service.js';

export const pricingRouter = Router();

// Get cities
pricingRouter.get('/cities', async (req, res) => {
  const cities = await prisma.city.findMany({
    where: { isActive: true },
    include: { popularPlaces: true },
  });

  // If no cities in DB, return from config
  if (cities.length === 0) {
    const configCities = Object.entries(config.cities).map(([key, value]) => ({
      id: key,
      name: key.charAt(0).toUpperCase() + key.slice(1),
      nameAr: value.nameAr,
      nameFr: value.nameFr,
      taxiColor: value.color,
    }));

    return res.json({
      success: true,
      data: { cities: configCities },
    });
  }

  res.json({
    success: true,
    data: { cities },
  });
});

// Get intercity routes
pricingRouter.get('/intercity-routes', async (req, res) => {
  const routes = await prisma.interCityRoute.findMany({
    where: { isPopular: true },
    orderBy: { fromCity: 'asc' },
  });

  // Sample routes if none in DB
  if (routes.length === 0) {
    const sampleRoutes = [
      { fromCity: 'casablanca', toCity: 'rabat', distance: 90, time: 90, price: 50 },
      { fromCity: 'casablanca', toCity: 'marrakech', distance: 240, time: 180, price: 120 },
      { fromCity: 'casablanca', toCity: 'tangier', distance: 340, time: 240, price: 150 },
      { fromCity: 'marrakech', toCity: 'agadir', distance: 250, time: 180, price: 100 },
      { fromCity: 'rabat', toCity: 'fes', distance: 200, time: 150, price: 80 },
      { fromCity: 'tangier', toCity: 'chefchaouen', distance: 115, time: 120, price: 60 },
    ];

    return res.json({
      success: true,
      data: {
        routes: sampleRoutes.map((r) => ({
          ...r,
          fromCityAr: config.cities[r.fromCity as keyof typeof config.cities]?.nameAr,
          toCityAr: config.cities[r.toCity as keyof typeof config.cities]?.nameAr,
        })),
      },
    });
  }

  res.json({
    success: true,
    data: { routes },
  });
});

// Get intercity price
pricingRouter.get('/intercity', async (req, res, next) => {
  try {
    const schema = z.object({
      from: z.string(),
      to: z.string(),
      passengers: z.string().transform(Number).default('1'),
    });

    const { from, to, passengers } = schema.parse(req.query);

    const price = await getIntercityPrice(from, to, passengers);

    if (!price) {
      return res.json({
        success: false,
        error: {
          code: 'ROUTE_NOT_FOUND',
          message: 'Route not available',
          messageAr: 'هذا المسار غير متاح',
        },
      });
    }

    res.json({
      success: true,
      data: {
        ...price,
        passengers,
        currency: 'MAD',
      },
    });
  } catch (error) {
    next(error);
  }
});

// Validate promo code
pricingRouter.post('/promo/validate', optionalAuth, async (req, res, next) => {
  try {
    const schema = z.object({
      code: z.string().min(3),
      amount: z.number().positive(),
      city: z.string().optional(),
      rideType: z.string().optional(),
    });

    const { code, amount, city, rideType } = schema.parse(req.body);

    const result = await applyPromo(code, amount, city, rideType);

    if (!result) {
      return res.json({
        success: false,
        error: {
          code: 'INVALID_PROMO',
          message: 'Promo code is invalid or expired',
          messageAr: 'رمز الخصم غير صالح أو منتهي الصلاحية',
        },
      });
    }

    res.json({
      success: true,
      data: {
        originalPrice: amount,
        discount: result.discount,
        finalPrice: result.discountedPrice,
        currency: 'MAD',
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get active promos (for display)
pricingRouter.get('/promos', async (req, res) => {
  const now = new Date();

  const promos = await prisma.promo.findMany({
    where: {
      isActive: true,
      validFrom: { lte: now },
      validUntil: { gte: now },
    },
    select: {
      code: true,
      description: true,
      descriptionAr: true,
      discountType: true,
      discountValue: true,
      maxDiscount: true,
      minRideAmount: true,
      cities: true,
    },
  });

  res.json({
    success: true,
    data: { promos },
  });
});

// Get pricing info
pricingRouter.get('/info', async (req, res) => {
  res.json({
    success: true,
    data: {
      petitTaxi: {
        ...config.pricing.petitTaxi,
        description: 'City taxi pricing',
        descriptionAr: 'تسعيرة تاكسي المدينة',
      },
      grandTaxi: {
        ...config.pricing.grandTaxi,
        description: 'Intercity taxi pricing (per person)',
        descriptionAr: 'تسعيرة الطاكسي الكبير (للشخص)',
      },
      surcharges: {
        peak: {
          multiplier: config.pricing.peakMultiplier,
          hours: '7-9 AM, 5-8 PM',
          description: 'Peak hour surcharge',
          descriptionAr: 'زيادة ساعة الذروة',
        },
        night: {
          multiplier: config.pricing.nightMultiplier,
          hours: '10 PM - 6 AM',
          description: 'Night surcharge',
          descriptionAr: 'زيادة ليلية',
        },
      },
      currency: 'MAD',
      currencyAr: 'درهم',
    },
  });
});
