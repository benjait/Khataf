import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db/client.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { AppError, Errors } from '../middleware/errorHandler.js';
import { setDriverOnlineStatus, getDriverStats, checkAndAwardBadges } from '../services/driver.service.js';

export const driverRouter = Router();

// Register as driver
driverRouter.post('/register', authenticate, async (req, res, next) => {
  try {
    const schema = z.object({
      licenseType: z.enum(['PETIT_TAXI_LICENSE', 'GRAND_TAXI_LICENSE', 'VTC_LICENSE']),
      licenseNumber: z.string().min(5),
      licenseExpiry: z.string().datetime(),
      nationalId: z.string().optional(),

      // Vehicle info
      vehicle: z.object({
        type: z.enum(['PETIT_TAXI', 'GRAND_TAXI', 'VTC', 'PREMIUM']),
        make: z.string().min(1),
        model: z.string().min(1),
        year: z.number().min(2000).max(new Date().getFullYear() + 1),
        color: z.string().min(1),
        colorAr: z.string().optional(),
        plateNumber: z.string().min(1),
        registrationExpiry: z.string().datetime(),
        maxPassengers: z.number().min(1).max(7).default(3),
        hasAC: z.boolean().default(true),
      }),
    });

    const data = schema.parse(req.body);

    // Check if already a driver
    const existingDriver = await prisma.driver.findUnique({
      where: { userId: req.user!.id },
    });

    if (existingDriver) {
      throw new AppError('Already registered as driver', 409, 'ALREADY_DRIVER', 'مسجل كسائق من قبل');
    }

    // Check license number uniqueness
    const existingLicense = await prisma.driver.findUnique({
      where: { licenseNumber: data.licenseNumber },
    });

    if (existingLicense) {
      throw new AppError('License already registered', 409, 'LICENSE_EXISTS', 'الرخصة مسجلة من قبل');
    }

    // Create driver with vehicle
    const driver = await prisma.driver.create({
      data: {
        userId: req.user!.id,
        licenseType: data.licenseType,
        licenseNumber: data.licenseNumber,
        licenseExpiry: new Date(data.licenseExpiry),
        nationalId: data.nationalId,
        status: 'PENDING_APPROVAL',
        vehicles: {
          create: {
            type: data.vehicle.type,
            make: data.vehicle.make,
            model: data.vehicle.model,
            year: data.vehicle.year,
            color: data.vehicle.color,
            colorAr: data.vehicle.colorAr,
            plateNumber: data.vehicle.plateNumber,
            registrationExpiry: new Date(data.vehicle.registrationExpiry),
            maxPassengers: data.vehicle.maxPassengers,
            hasAC: data.vehicle.hasAC,
          },
        },
      },
      include: { vehicles: true },
    });

    // Update user role
    await prisma.user.update({
      where: { id: req.user!.id },
      data: { role: 'DRIVER' },
    });

    res.json({
      success: true,
      data: {
        driver,
        message: 'Driver registration submitted for approval',
        messageAr: 'تم تقديم طلب التسجيل كسائق للموافقة',
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get driver profile
driverRouter.get('/profile', authenticate, requireRole('DRIVER'), async (req, res, next) => {
  try {
    const driver = await prisma.driver.findUnique({
      where: { userId: req.user!.id },
      include: {
        user: {
          select: {
            firstName: true,
            firstNameAr: true,
            lastName: true,
            lastNameAr: true,
            phone: true,
            email: true,
            avatar: true,
            trustScore: true,
          },
        },
        vehicles: true,
        badges: true,
      },
    });

    if (!driver) {
      throw Errors.DRIVER_NOT_FOUND;
    }

    const stats = await getDriverStats(driver.id);

    res.json({
      success: true,
      data: { driver, stats },
    });
  } catch (error) {
    next(error);
  }
});

// Toggle online status
driverRouter.post('/toggle-online', authenticate, requireRole('DRIVER'), async (req, res, next) => {
  try {
    const driver = await prisma.driver.findUnique({
      where: { userId: req.user!.id },
    });

    if (!driver) {
      throw Errors.DRIVER_NOT_FOUND;
    }

    if (driver.status === 'PENDING_APPROVAL' || driver.status === 'SUSPENDED') {
      throw new AppError(
        'Cannot go online with current status',
        400,
        'INVALID_STATUS',
        'لا يمكنك الاتصال بالحالة الحالية'
      );
    }

    const newStatus = !driver.isOnline;
    await setDriverOnlineStatus(driver.id, newStatus);

    res.json({
      success: true,
      data: {
        isOnline: newStatus,
        message: newStatus ? 'You are now online' : 'You are now offline',
        messageAr: newStatus ? 'أنت متصل الآن' : 'أنت غير متصل',
      },
    });
  } catch (error) {
    next(error);
  }
});

// Update location
driverRouter.post('/location', authenticate, requireRole('DRIVER'), async (req, res, next) => {
  try {
    const schema = z.object({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
      heading: z.number().min(0).max(360).optional(),
    });

    const { latitude, longitude, heading } = schema.parse(req.body);

    const driver = await prisma.driver.findUnique({
      where: { userId: req.user!.id },
    });

    if (!driver) {
      throw Errors.DRIVER_NOT_FOUND;
    }

    await prisma.driver.update({
      where: { id: driver.id },
      data: {
        currentLatitude: latitude,
        currentLongitude: longitude,
        heading,
        lastLocationUpdate: new Date(),
      },
    });

    res.json({
      success: true,
      data: { updated: true },
    });
  } catch (error) {
    next(error);
  }
});

// Get ride requests nearby
driverRouter.get('/requests', authenticate, requireRole('DRIVER'), async (req, res, next) => {
  try {
    const driver = await prisma.driver.findUnique({
      where: { userId: req.user!.id },
      include: { vehicles: { where: { isActive: true } } },
    });

    if (!driver) {
      throw Errors.DRIVER_NOT_FOUND;
    }

    if (!driver.isOnline) {
      return res.json({
        success: true,
        data: { requests: [], message: 'Go online to see requests' },
      });
    }

    // Get nearby requests
    const requests = await prisma.rideRequest.findMany({
      where: {
        status: 'SEARCHING',
        expiresAt: { gt: new Date() },
        // TODO: Filter by distance using PostGIS
      },
      include: {
        passenger: {
          include: {
            user: {
              select: {
                firstName: true,
                avatar: true,
                trustScore: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    res.json({
      success: true,
      data: { requests },
    });
  } catch (error) {
    next(error);
  }
});

// Make offer on request
driverRouter.post('/requests/:id/offer', authenticate, requireRole('DRIVER'), async (req, res, next) => {
  try {
    const schema = z.object({
      offeredPrice: z.number().positive(),
      message: z.string().max(200).optional(),
      messageAr: z.string().max(200).optional(),
    });

    const data = schema.parse(req.body);

    const driver = await prisma.driver.findUnique({
      where: { userId: req.user!.id },
    });

    if (!driver) {
      throw Errors.DRIVER_NOT_FOUND;
    }

    if (!driver.isOnline) {
      throw Errors.DRIVER_OFFLINE;
    }

    const request = await prisma.rideRequest.findUnique({
      where: { id: req.params.id },
    });

    if (!request || request.status !== 'SEARCHING') {
      throw Errors.RIDE_NOT_FOUND;
    }

    // Check if already made an offer
    const existingOffer = await prisma.rideOffer.findFirst({
      where: {
        requestId: request.id,
        driverId: driver.id,
      },
    });

    if (existingOffer) {
      throw new AppError('Already made an offer', 409, 'OFFER_EXISTS', 'سبق لك تقديم عرض');
    }

    // Calculate ETA
    let eta = 5; // default
    if (driver.currentLatitude && driver.currentLongitude) {
      const { getDistance } = await import('geolib');
      const distance = getDistance(
        { latitude: driver.currentLatitude, longitude: driver.currentLongitude },
        { latitude: request.pickupLatitude, longitude: request.pickupLongitude }
      );
      eta = Math.ceil((distance / 1000 / 20) * 60); // 20 km/h average
    }

    const offer = await prisma.rideOffer.create({
      data: {
        requestId: request.id,
        driverId: driver.id,
        offeredPrice: data.offeredPrice,
        estimatedArrival: eta,
        message: data.message,
        messageAr: data.messageAr,
        expiresAt: new Date(Date.now() + 2 * 60 * 1000), // 2 minutes
      },
    });

    res.json({
      success: true,
      data: {
        offer,
        message: 'Offer sent',
        messageAr: 'تم إرسال العرض',
      },
    });
  } catch (error) {
    next(error);
  }
});

// Update ride status
driverRouter.post('/rides/:id/status', authenticate, requireRole('DRIVER'), async (req, res, next) => {
  try {
    const schema = z.object({
      status: z.enum(['DRIVER_ARRIVING', 'ARRIVED', 'IN_PROGRESS', 'COMPLETED']),
    });

    const { status } = schema.parse(req.body);

    const driver = await prisma.driver.findUnique({
      where: { userId: req.user!.id },
    });

    if (!driver) {
      throw Errors.DRIVER_NOT_FOUND;
    }

    const ride = await prisma.ride.findUnique({
      where: { id: req.params.id },
    });

    if (!ride || ride.driverId !== driver.id) {
      throw Errors.RIDE_NOT_FOUND;
    }

    const updateData: any = { status };

    switch (status) {
      case 'ARRIVED':
        updateData.driverArrivedAt = new Date();
        break;
      case 'IN_PROGRESS':
        updateData.rideStartedAt = new Date();
        break;
      case 'COMPLETED':
        updateData.rideCompletedAt = new Date();
        updateData.finalPrice = ride.agreedPrice;
        updateData.paymentStatus = 'completed';

        // Update driver status back to online
        await prisma.driver.update({
          where: { id: driver.id },
          data: {
            status: 'ONLINE',
            totalRides: { increment: 1 },
          },
        });

        // Check for badges
        await checkAndAwardBadges(driver.id);
        break;
    }

    const updatedRide = await prisma.ride.update({
      where: { id: ride.id },
      data: updateData,
    });

    res.json({
      success: true,
      data: {
        ride: updatedRide,
        message: `Ride ${status.toLowerCase().replace('_', ' ')}`,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get earnings
driverRouter.get('/earnings', authenticate, requireRole('DRIVER'), async (req, res, next) => {
  try {
    const driver = await prisma.driver.findUnique({
      where: { userId: req.user!.id },
    });

    if (!driver) {
      throw Errors.DRIVER_NOT_FOUND;
    }

    const stats = await getDriverStats(driver.id);

    // Get pending payout
    const pendingPayout = await prisma.earning.aggregate({
      where: { driverId: driver.id, isPaid: false },
      _sum: { netAmount: true },
    });

    res.json({
      success: true,
      data: {
        ...stats,
        pendingPayout: pendingPayout._sum.netAmount || 0,
        currency: 'MAD',
      },
    });
  } catch (error) {
    next(error);
  }
});

// Add vehicle
driverRouter.post('/vehicles', authenticate, requireRole('DRIVER'), async (req, res, next) => {
  try {
    const schema = z.object({
      type: z.enum(['PETIT_TAXI', 'GRAND_TAXI', 'VTC', 'PREMIUM']),
      make: z.string().min(1),
      model: z.string().min(1),
      year: z.number().min(2000).max(new Date().getFullYear() + 1),
      color: z.string().min(1),
      colorAr: z.string().optional(),
      plateNumber: z.string().min(1),
      registrationExpiry: z.string().datetime(),
      maxPassengers: z.number().min(1).max(7).default(3),
      hasAC: z.boolean().default(true),
      hasWifi: z.boolean().default(false),
      acceptsLuggage: z.boolean().default(true),
      wheelchairAccess: z.boolean().default(false),
    });

    const data = schema.parse(req.body);

    const driver = await prisma.driver.findUnique({
      where: { userId: req.user!.id },
    });

    if (!driver) {
      throw Errors.DRIVER_NOT_FOUND;
    }

    const vehicle = await prisma.vehicle.create({
      data: {
        driverId: driver.id,
        ...data,
        registrationExpiry: new Date(data.registrationExpiry),
      },
    });

    res.json({
      success: true,
      data: {
        vehicle,
        message: 'Vehicle added',
        messageAr: 'تمت إضافة السيارة',
      },
    });
  } catch (error) {
    next(error);
  }
});
