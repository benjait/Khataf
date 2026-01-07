import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db/client.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { AppError, Errors } from '../middleware/errorHandler.js';
import { calculatePrice, getPriceRange } from '../services/pricing.service.js';
import { findNearbyDrivers } from '../services/driver.service.js';
import { logger } from '../utils/logger.js';

export const rideRouter = Router();

// Validation schemas
const rideRequestSchema = z.object({
  type: z.enum(['PETIT_TAXI', 'GRAND_TAXI', 'AIRPORT', 'TOURIST', 'SCHEDULED']).default('PETIT_TAXI'),

  // Pickup
  pickupAddress: z.string().min(1),
  pickupAddressAr: z.string().optional(),
  pickupLatitude: z.number().min(-90).max(90),
  pickupLongitude: z.number().min(-180).max(180),
  pickupPlaceId: z.string().optional(),

  // Dropoff
  dropoffAddress: z.string().min(1),
  dropoffAddressAr: z.string().optional(),
  dropoffLatitude: z.number().min(-90).max(90),
  dropoffLongitude: z.number().min(-180).max(180),
  dropoffPlaceId: z.string().optional(),

  // Stops
  stops: z.array(z.object({
    address: z.string(),
    latitude: z.number(),
    longitude: z.number(),
  })).optional(),

  // Preferences
  passengers: z.number().min(1).max(6).default(1),
  hasLuggage: z.boolean().default(false),
  preferWomenDriver: z.boolean().default(false),
  preferredPayment: z.enum(['cash', 'card', 'cashplus', 'inwi_money']).default('cash'),
  notes: z.string().optional(),
  notesAr: z.string().optional(),

  // Offer
  passengerOffer: z.number().positive().optional(),

  // Scheduling
  isScheduled: z.boolean().default(false),
  scheduledTime: z.string().datetime().optional(),
});

// Get price estimate
rideRouter.post('/estimate', authenticate, async (req, res, next) => {
  try {
    const schema = z.object({
      pickupLatitude: z.number(),
      pickupLongitude: z.number(),
      dropoffLatitude: z.number(),
      dropoffLongitude: z.number(),
      type: z.enum(['PETIT_TAXI', 'GRAND_TAXI', 'AIRPORT']).default('PETIT_TAXI'),
      passengers: z.number().default(1),
    });

    const data = schema.parse(req.body);

    const priceInfo = await calculatePrice({
      pickupLat: data.pickupLatitude,
      pickupLng: data.pickupLongitude,
      dropoffLat: data.dropoffLatitude,
      dropoffLng: data.dropoffLongitude,
      type: data.type,
      passengers: data.passengers,
    });

    const priceRange = getPriceRange(priceInfo.suggestedPrice);

    res.json({
      success: true,
      data: {
        distance: priceInfo.distance,
        duration: priceInfo.duration,
        suggestedPrice: priceInfo.suggestedPrice,
        minPrice: priceRange.min,
        maxPrice: priceRange.max,
        breakdown: priceInfo.breakdown,
        currency: 'MAD',
        currencyAr: 'درهم',
      },
    });
  } catch (error) {
    next(error);
  }
});

// Request a ride
rideRouter.post('/request', authenticate, requireRole('PASSENGER'), async (req, res, next) => {
  try {
    const data = rideRequestSchema.parse(req.body);

    // Get passenger
    const passenger = await prisma.passenger.findUnique({
      where: { userId: req.user!.id },
    });

    if (!passenger) {
      throw new AppError(
        'Passenger profile not found',
        404,
        'PASSENGER_NOT_FOUND',
        'ملف الراكب غير موجود'
      );
    }

    // Calculate price
    const priceInfo = await calculatePrice({
      pickupLat: data.pickupLatitude,
      pickupLng: data.pickupLongitude,
      dropoffLat: data.dropoffLatitude,
      dropoffLng: data.dropoffLongitude,
      type: data.type,
      passengers: data.passengers,
    });

    const priceRange = getPriceRange(priceInfo.suggestedPrice);

    // Create ride request
    const request = await prisma.rideRequest.create({
      data: {
        passengerId: passenger.id,
        type: data.type,

        pickupAddress: data.pickupAddress,
        pickupAddressAr: data.pickupAddressAr,
        pickupLatitude: data.pickupLatitude,
        pickupLongitude: data.pickupLongitude,
        pickupPlaceId: data.pickupPlaceId,

        dropoffAddress: data.dropoffAddress,
        dropoffAddressAr: data.dropoffAddressAr,
        dropoffLatitude: data.dropoffLatitude,
        dropoffLongitude: data.dropoffLongitude,
        dropoffPlaceId: data.dropoffPlaceId,

        stops: data.stops,

        estimatedDistance: priceInfo.distance,
        estimatedDuration: priceInfo.duration,
        suggestedPrice: priceInfo.suggestedPrice,
        minPrice: priceRange.min,
        maxPrice: priceRange.max,
        passengerOffer: data.passengerOffer,

        passengers: data.passengers,
        hasLuggage: data.hasLuggage,
        preferWomenDriver: data.preferWomenDriver,
        preferredPayment: data.preferredPayment,
        notes: data.notes,
        notesAr: data.notesAr,

        isScheduled: data.isScheduled,
        scheduledTime: data.scheduledTime ? new Date(data.scheduledTime) : null,

        status: 'SEARCHING',
        expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
      },
    });

    // Find nearby drivers
    const nearbyDrivers = await findNearbyDrivers({
      latitude: data.pickupLatitude,
      longitude: data.pickupLongitude,
      vehicleType: data.type === 'PETIT_TAXI' ? 'PETIT_TAXI' : 'GRAND_TAXI',
      preferWomen: data.preferWomenDriver,
      radius: 5, // 5km
    });

    logger.info({
      requestId: request.id,
      passengerId: passenger.id,
      driversFound: nearbyDrivers.length,
    }, 'Ride requested');

    // TODO: Notify drivers via Socket.IO

    res.json({
      success: true,
      data: {
        request: {
          id: request.id,
          status: request.status,
          estimatedDistance: priceInfo.distance,
          estimatedDuration: priceInfo.duration,
          suggestedPrice: priceInfo.suggestedPrice,
          minPrice: priceRange.min,
          maxPrice: priceRange.max,
          pickup: {
            address: request.pickupAddress,
            latitude: request.pickupLatitude,
            longitude: request.pickupLongitude,
          },
          dropoff: {
            address: request.dropoffAddress,
            latitude: request.dropoffLatitude,
            longitude: request.dropoffLongitude,
          },
        },
        nearbyDrivers: nearbyDrivers.length,
        message: 'Looking for drivers',
        messageAr: 'كنقلبو على سياقة',
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get ride request status
rideRouter.get('/request/:id', authenticate, async (req, res, next) => {
  try {
    const request = await prisma.rideRequest.findUnique({
      where: { id: req.params.id },
      include: {
        offers: {
          include: {
            driver: {
              include: {
                user: {
                  select: {
                    firstName: true,
                    firstNameAr: true,
                    avatar: true,
                    trustScore: true,
                  },
                },
                vehicles: {
                  where: { isActive: true },
                  take: 1,
                },
                badges: true,
              },
            },
          },
        },
        ride: true,
      },
    });

    if (!request) {
      throw Errors.RIDE_NOT_FOUND;
    }

    res.json({
      success: true,
      data: { request },
    });
  } catch (error) {
    next(error);
  }
});

// Cancel ride request
rideRouter.post('/request/:id/cancel', authenticate, async (req, res, next) => {
  try {
    const schema = z.object({
      reason: z.enum([
        'PASSENGER_CHANGED_MIND',
        'DRIVER_TOO_FAR',
        'PRICE_TOO_HIGH',
        'FOUND_ALTERNATIVE',
        'EMERGENCY',
        'OTHER',
      ]),
    });

    const { reason } = schema.parse(req.body);

    const request = await prisma.rideRequest.findUnique({
      where: { id: req.params.id },
      include: { passenger: true },
    });

    if (!request) {
      throw Errors.RIDE_NOT_FOUND;
    }

    if (request.passenger.userId !== req.user!.id) {
      throw Errors.UNAUTHORIZED;
    }

    if (request.status === 'CANCELLED') {
      throw Errors.RIDE_CANCELLED;
    }

    await prisma.rideRequest.update({
      where: { id: req.params.id },
      data: { status: 'CANCELLED' },
    });

    // Update passenger stats
    await prisma.passenger.update({
      where: { id: request.passengerId },
      data: { cancelledRides: { increment: 1 } },
    });

    res.json({
      success: true,
      data: {
        message: 'Ride cancelled',
        messageAr: 'تم إلغاء الرحلة',
      },
    });
  } catch (error) {
    next(error);
  }
});

// Accept driver offer
rideRouter.post('/request/:id/accept-offer/:offerId', authenticate, async (req, res, next) => {
  try {
    const request = await prisma.rideRequest.findUnique({
      where: { id: req.params.id },
      include: { passenger: true },
    });

    if (!request) {
      throw Errors.RIDE_NOT_FOUND;
    }

    if (request.passenger.userId !== req.user!.id) {
      throw Errors.UNAUTHORIZED;
    }

    const offer = await prisma.rideOffer.findUnique({
      where: { id: req.params.offerId },
      include: {
        driver: {
          include: {
            user: true,
            vehicles: { where: { isActive: true }, take: 1 },
          },
        },
      },
    });

    if (!offer || offer.requestId !== request.id) {
      throw new AppError('Offer not found', 404, 'OFFER_NOT_FOUND', 'العرض غير موجود');
    }

    // Create ride
    const ride = await prisma.ride.create({
      data: {
        requestId: request.id,
        passengerId: request.passengerId,
        driverId: offer.driverId,
        vehicleId: offer.driver.vehicles[0].id,

        type: request.type,
        status: 'DRIVER_ASSIGNED',

        pickupAddress: request.pickupAddress,
        pickupLatitude: request.pickupLatitude,
        pickupLongitude: request.pickupLongitude,
        dropoffAddress: request.dropoffAddress,
        dropoffLatitude: request.dropoffLatitude,
        dropoffLongitude: request.dropoffLongitude,

        estimatedDistance: request.estimatedDistance,
        estimatedDuration: request.estimatedDuration,
        agreedPrice: offer.offeredPrice,

        paymentMethod: request.preferredPayment,
      },
    });

    // Update request and offer
    await prisma.rideRequest.update({
      where: { id: request.id },
      data: { status: 'DRIVER_ASSIGNED' },
    });

    await prisma.rideOffer.update({
      where: { id: offer.id },
      data: { isAccepted: true },
    });

    // Update driver status
    await prisma.driver.update({
      where: { id: offer.driverId },
      data: { status: 'ON_RIDE' },
    });

    // Reject other offers
    await prisma.rideOffer.updateMany({
      where: {
        requestId: request.id,
        id: { not: offer.id },
      },
      data: { isRejected: true },
    });

    logger.info({
      rideId: ride.id,
      passengerId: request.passengerId,
      driverId: offer.driverId,
      price: offer.offeredPrice,
    }, 'Ride confirmed');

    res.json({
      success: true,
      data: {
        ride: {
          id: ride.id,
          status: ride.status,
          driver: {
            name: offer.driver.user.firstName,
            nameAr: offer.driver.user.firstNameAr,
            avatar: offer.driver.user.avatar,
            phone: offer.driver.user.phone,
            rating: offer.driver.averageRating,
          },
          vehicle: {
            make: offer.driver.vehicles[0].make,
            model: offer.driver.vehicles[0].model,
            color: offer.driver.vehicles[0].color,
            colorAr: offer.driver.vehicles[0].colorAr,
            plateNumber: offer.driver.vehicles[0].plateNumber,
          },
          price: offer.offeredPrice,
          eta: offer.estimatedArrival,
        },
        message: 'Driver on the way!',
        messageAr: 'السائق جاي!',
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get active ride
rideRouter.get('/active', authenticate, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { passenger: true, driver: true },
    });

    let ride;

    if (user?.passenger) {
      ride = await prisma.ride.findFirst({
        where: {
          passengerId: user.passenger.id,
          status: {
            in: ['DRIVER_ASSIGNED', 'DRIVER_ARRIVING', 'ARRIVED', 'IN_PROGRESS'],
          },
        },
        include: {
          driver: {
            include: {
              user: {
                select: {
                  firstName: true,
                  firstNameAr: true,
                  avatar: true,
                  phone: true,
                },
              },
            },
          },
          vehicle: true,
        },
      });
    } else if (user?.driver) {
      ride = await prisma.ride.findFirst({
        where: {
          driverId: user.driver.id,
          status: {
            in: ['DRIVER_ASSIGNED', 'DRIVER_ARRIVING', 'ARRIVED', 'IN_PROGRESS'],
          },
        },
        include: {
          passenger: {
            include: {
              user: {
                select: {
                  firstName: true,
                  firstNameAr: true,
                  avatar: true,
                  phone: true,
                },
              },
            },
          },
        },
      });
    }

    res.json({
      success: true,
      data: { ride },
    });
  } catch (error) {
    next(error);
  }
});

// Get ride history
rideRouter.get('/history', authenticate, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { passenger: true, driver: true },
    });

    let rides;
    let total;

    if (user?.passenger) {
      [rides, total] = await Promise.all([
        prisma.ride.findMany({
          where: {
            passengerId: user.passenger.id,
            status: { in: ['COMPLETED', 'CANCELLED'] },
          },
          include: {
            driver: {
              include: {
                user: {
                  select: { firstName: true, avatar: true },
                },
              },
            },
            vehicle: true,
          },
          orderBy: { createdAt: 'desc' },
          skip,
          take: limit,
        }),
        prisma.ride.count({
          where: {
            passengerId: user.passenger.id,
            status: { in: ['COMPLETED', 'CANCELLED'] },
          },
        }),
      ]);
    } else if (user?.driver) {
      [rides, total] = await Promise.all([
        prisma.ride.findMany({
          where: {
            driverId: user.driver.id,
            status: { in: ['COMPLETED', 'CANCELLED'] },
          },
          include: {
            passenger: {
              include: {
                user: {
                  select: { firstName: true, avatar: true },
                },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          skip,
          take: limit,
        }),
        prisma.ride.count({
          where: {
            driverId: user.driver.id,
            status: { in: ['COMPLETED', 'CANCELLED'] },
          },
        }),
      ]);
    } else {
      rides = [];
      total = 0;
    }

    res.json({
      success: true,
      data: {
        rides,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// Rate ride
rideRouter.post('/:id/rate', authenticate, async (req, res, next) => {
  try {
    const schema = z.object({
      rating: z.number().min(1).max(5),
      review: z.string().max(500).optional(),
    });

    const { rating, review } = schema.parse(req.body);

    const ride = await prisma.ride.findUnique({
      where: { id: req.params.id },
      include: { passenger: true, driver: true },
    });

    if (!ride) {
      throw Errors.RIDE_NOT_FOUND;
    }

    if (ride.status !== 'COMPLETED') {
      throw new AppError('Ride not completed', 400, 'RIDE_NOT_COMPLETED', 'الرحلة لم تكتمل');
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { passenger: true, driver: true },
    });

    if (user?.passenger?.id === ride.passengerId) {
      // Passenger rating driver
      await prisma.ride.update({
        where: { id: ride.id },
        data: { driverRating: rating, driverReview: review },
      });

      // Update driver average rating
      const driverRides = await prisma.ride.aggregate({
        where: { driverId: ride.driverId, driverRating: { not: null } },
        _avg: { driverRating: true },
        _count: true,
      });

      await prisma.driver.update({
        where: { id: ride.driverId },
        data: {
          averageRating: driverRides._avg.driverRating || 5,
        },
      });

      // Update driver user trust score
      await prisma.user.update({
        where: { id: ride.driver.userId },
        data: {
          trustScore: driverRides._avg.driverRating || 5,
          totalRatings: driverRides._count,
        },
      });
    } else if (user?.driver?.id === ride.driverId) {
      // Driver rating passenger
      await prisma.ride.update({
        where: { id: ride.id },
        data: { passengerRating: rating, passengerReview: review },
      });

      // Update passenger user trust score
      const passengerRides = await prisma.ride.aggregate({
        where: { passengerId: ride.passengerId, passengerRating: { not: null } },
        _avg: { passengerRating: true },
        _count: true,
      });

      await prisma.user.update({
        where: { id: ride.passenger.userId },
        data: {
          trustScore: passengerRides._avg.passengerRating || 5,
          totalRatings: passengerRides._count,
        },
      });
    } else {
      throw Errors.UNAUTHORIZED;
    }

    res.json({
      success: true,
      data: {
        message: 'Rating submitted',
        messageAr: 'شكرا على التقييم',
      },
    });
  } catch (error) {
    next(error);
  }
});
