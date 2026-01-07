import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db/client.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

export const passengerRouter = Router();

// Get passenger profile
passengerRouter.get('/profile', authenticate, requireRole('PASSENGER'), async (req, res, next) => {
  try {
    const passenger = await prisma.passenger.findUnique({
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
            city: true,
            preferredLanguage: true,
            trustScore: true,
          },
        },
        savedPlaces: true,
        paymentMethods: true,
      },
    });

    if (!passenger) {
      throw new AppError('Passenger not found', 404, 'PASSENGER_NOT_FOUND', 'الراكب غير موجود');
    }

    res.json({
      success: true,
      data: { passenger },
    });
  } catch (error) {
    next(error);
  }
});

// Update passenger preferences
passengerRouter.patch('/preferences', authenticate, requireRole('PASSENGER'), async (req, res, next) => {
  try {
    const schema = z.object({
      preferWomenDrivers: z.boolean().optional(),
      preferredPayment: z.enum(['cash', 'card', 'cashplus', 'inwi_money']).optional(),
    });

    const data = schema.parse(req.body);

    const passenger = await prisma.passenger.update({
      where: { userId: req.user!.id },
      data,
    });

    res.json({
      success: true,
      data: { passenger },
    });
  } catch (error) {
    next(error);
  }
});

// Add saved place
passengerRouter.post('/places', authenticate, requireRole('PASSENGER'), async (req, res, next) => {
  try {
    const schema = z.object({
      name: z.string().min(1),
      nameAr: z.string().optional(),
      address: z.string().min(1),
      addressAr: z.string().optional(),
      latitude: z.number(),
      longitude: z.number(),
      placeId: z.string().optional(),
      icon: z.string().default('location'),
    });

    const data = schema.parse(req.body);

    const passenger = await prisma.passenger.findUnique({
      where: { userId: req.user!.id },
    });

    if (!passenger) {
      throw new AppError('Passenger not found', 404, 'PASSENGER_NOT_FOUND', 'الراكب غير موجود');
    }

    const place = await prisma.savedPlace.create({
      data: {
        passengerId: passenger.id,
        ...data,
      },
    });

    res.json({
      success: true,
      data: {
        place,
        message: 'Place saved',
        messageAr: 'تم حفظ المكان',
      },
    });
  } catch (error) {
    next(error);
  }
});

// Update saved place
passengerRouter.patch('/places/:id', authenticate, requireRole('PASSENGER'), async (req, res, next) => {
  try {
    const schema = z.object({
      name: z.string().min(1).optional(),
      nameAr: z.string().optional(),
      address: z.string().min(1).optional(),
      addressAr: z.string().optional(),
      latitude: z.number().optional(),
      longitude: z.number().optional(),
      icon: z.string().optional(),
    });

    const data = schema.parse(req.body);

    const passenger = await prisma.passenger.findUnique({
      where: { userId: req.user!.id },
    });

    const place = await prisma.savedPlace.findUnique({
      where: { id: req.params.id },
    });

    if (!place || place.passengerId !== passenger?.id) {
      throw new AppError('Place not found', 404, 'PLACE_NOT_FOUND', 'المكان غير موجود');
    }

    const updatedPlace = await prisma.savedPlace.update({
      where: { id: req.params.id },
      data,
    });

    res.json({
      success: true,
      data: { place: updatedPlace },
    });
  } catch (error) {
    next(error);
  }
});

// Delete saved place
passengerRouter.delete('/places/:id', authenticate, requireRole('PASSENGER'), async (req, res, next) => {
  try {
    const passenger = await prisma.passenger.findUnique({
      where: { userId: req.user!.id },
    });

    const place = await prisma.savedPlace.findUnique({
      where: { id: req.params.id },
    });

    if (!place || place.passengerId !== passenger?.id) {
      throw new AppError('Place not found', 404, 'PLACE_NOT_FOUND', 'المكان غير موجود');
    }

    await prisma.savedPlace.delete({
      where: { id: req.params.id },
    });

    res.json({
      success: true,
      data: {
        message: 'Place deleted',
        messageAr: 'تم حذف المكان',
      },
    });
  } catch (error) {
    next(error);
  }
});

// Add emergency contact
passengerRouter.post('/emergency-contacts', authenticate, async (req, res, next) => {
  try {
    const schema = z.object({
      name: z.string().min(1),
      phone: z.string().regex(/^(\+212|0)(6|7)\d{8}$/),
      relation: z.string().min(1),
    });

    const data = schema.parse(req.body);

    // Limit to 3 emergency contacts
    const existingContacts = await prisma.emergencyContact.count({
      where: { userId: req.user!.id },
    });

    if (existingContacts >= 3) {
      throw new AppError(
        'Maximum 3 emergency contacts allowed',
        400,
        'MAX_CONTACTS',
        'يمكنك إضافة 3 جهات اتصال للطوارئ فقط'
      );
    }

    const contact = await prisma.emergencyContact.create({
      data: {
        userId: req.user!.id,
        ...data,
      },
    });

    res.json({
      success: true,
      data: {
        contact,
        message: 'Emergency contact added',
        messageAr: 'تمت إضافة جهة اتصال الطوارئ',
      },
    });
  } catch (error) {
    next(error);
  }
});

// Delete emergency contact
passengerRouter.delete('/emergency-contacts/:id', authenticate, async (req, res, next) => {
  try {
    const contact = await prisma.emergencyContact.findUnique({
      where: { id: req.params.id },
    });

    if (!contact || contact.userId !== req.user!.id) {
      throw new AppError('Contact not found', 404, 'CONTACT_NOT_FOUND', 'جهة الاتصال غير موجودة');
    }

    await prisma.emergencyContact.delete({
      where: { id: req.params.id },
    });

    res.json({
      success: true,
      data: {
        message: 'Emergency contact deleted',
        messageAr: 'تم حذف جهة اتصال الطوارئ',
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get passenger stats
passengerRouter.get('/stats', authenticate, requireRole('PASSENGER'), async (req, res, next) => {
  try {
    const passenger = await prisma.passenger.findUnique({
      where: { userId: req.user!.id },
    });

    if (!passenger) {
      throw new AppError('Passenger not found', 404, 'PASSENGER_NOT_FOUND', 'الراكب غير موجود');
    }

    // Get ride stats
    const completedRides = await prisma.ride.count({
      where: { passengerId: passenger.id, status: 'COMPLETED' },
    });

    const totalSpent = await prisma.ride.aggregate({
      where: { passengerId: passenger.id, status: 'COMPLETED' },
      _sum: { finalPrice: true },
    });

    // Get favorite drivers
    const favoriteDrivers = await prisma.ride.groupBy({
      by: ['driverId'],
      where: { passengerId: passenger.id, status: 'COMPLETED' },
      _count: { driverId: true },
      orderBy: { _count: { driverId: 'desc' } },
      take: 3,
    });

    res.json({
      success: true,
      data: {
        totalRides: completedRides,
        totalSpent: totalSpent._sum.finalPrice || 0,
        cancelledRides: passenger.cancelledRides,
        currency: 'MAD',
        favoriteDrivers: favoriteDrivers.map((d) => ({
          driverId: d.driverId,
          rideCount: d._count.driverId,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
});
