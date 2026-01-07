import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { prisma } from '../db/client.js';
import { logger } from '../utils/logger.js';
import { updateDriverLocation, findNearbyDrivers } from '../services/driver.service.js';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  role?: string;
  driverId?: string;
  passengerId?: string;
}

// Track connected users
const connectedUsers = new Map<string, string>(); // userId -> socketId
const connectedDrivers = new Map<string, string>(); // driverId -> socketId

export const setupSocketHandlers = (io: Server) => {
  // Authentication middleware
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = jwt.verify(token, config.jwt.secret) as {
        userId: string;
        role: string;
      };

      socket.userId = decoded.userId;
      socket.role = decoded.role;

      // Get driver/passenger ID
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        include: { driver: true, passenger: true },
      });

      if (user?.driver) {
        socket.driverId = user.driver.id;
      }
      if (user?.passenger) {
        socket.passengerId = user.passenger.id;
      }

      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    logger.info({ userId: socket.userId, role: socket.role }, 'User connected');

    // Track connection
    if (socket.userId) {
      connectedUsers.set(socket.userId, socket.id);
    }
    if (socket.driverId) {
      connectedDrivers.set(socket.driverId, socket.id);
    }

    // Join user-specific room
    socket.join(`user:${socket.userId}`);
    if (socket.driverId) {
      socket.join('drivers');
      socket.join(`driver:${socket.driverId}`);
    }
    if (socket.passengerId) {
      socket.join(`passenger:${socket.passengerId}`);
    }

    // ==================== DRIVER EVENTS ====================

    // Driver location update
    socket.on('driver:location', async (data: {
      latitude: number;
      longitude: number;
      heading?: number;
    }) => {
      if (!socket.driverId) return;

      try {
        await updateDriverLocation(
          socket.driverId,
          data.latitude,
          data.longitude,
          data.heading
        );

        // Broadcast to passengers tracking this driver
        socket.broadcast.emit(`driver:${socket.driverId}:location`, {
          latitude: data.latitude,
          longitude: data.longitude,
          heading: data.heading,
        });
      } catch (error) {
        logger.error({ error, driverId: socket.driverId }, 'Failed to update location');
      }
    });

    // Driver goes online/offline
    socket.on('driver:status', async (data: { isOnline: boolean }) => {
      if (!socket.driverId) return;

      try {
        await prisma.driver.update({
          where: { id: socket.driverId },
          data: {
            isOnline: data.isOnline,
            status: data.isOnline ? 'ONLINE' : 'OFFLINE',
          },
        });

        logger.info({ driverId: socket.driverId, isOnline: data.isOnline }, 'Driver status changed');
      } catch (error) {
        logger.error({ error }, 'Failed to update driver status');
      }
    });

    // Driver makes offer
    socket.on('driver:offer', async (data: {
      requestId: string;
      price: number;
      message?: string;
    }) => {
      if (!socket.driverId) return;

      try {
        const request = await prisma.rideRequest.findUnique({
          where: { id: data.requestId },
          include: { passenger: true },
        });

        if (!request || request.status !== 'SEARCHING') return;

        // Get driver info
        const driver = await prisma.driver.findUnique({
          where: { id: socket.driverId },
          include: {
            user: { select: { firstName: true, avatar: true } },
            vehicles: { where: { isActive: true }, take: 1 },
          },
        });

        if (!driver) return;

        // Calculate ETA
        let eta = 5;
        if (driver.currentLatitude && driver.currentLongitude) {
          const { getDistance } = await import('geolib');
          const distance = getDistance(
            { latitude: driver.currentLatitude, longitude: driver.currentLongitude },
            { latitude: request.pickupLatitude, longitude: request.pickupLongitude }
          );
          eta = Math.ceil((distance / 1000 / 20) * 60);
        }

        // Create offer
        const offer = await prisma.rideOffer.create({
          data: {
            requestId: data.requestId,
            driverId: socket.driverId,
            offeredPrice: data.price,
            estimatedArrival: eta,
            message: data.message,
            expiresAt: new Date(Date.now() + 2 * 60 * 1000),
          },
        });

        // Notify passenger
        io.to(`passenger:${request.passengerId}`).emit('ride:offer', {
          offer: {
            id: offer.id,
            price: offer.offeredPrice,
            eta: offer.estimatedArrival,
            message: offer.message,
          },
          driver: {
            id: driver.id,
            name: driver.user.firstName,
            avatar: driver.user.avatar,
            rating: driver.averageRating,
            vehicle: driver.vehicles[0],
          },
        });

        logger.info({ offerId: offer.id, requestId: data.requestId }, 'Offer sent');
      } catch (error) {
        logger.error({ error }, 'Failed to create offer');
        socket.emit('error', { message: 'Failed to send offer' });
      }
    });

    // ==================== PASSENGER EVENTS ====================

    // Passenger requests ride
    socket.on('ride:request', async (data: {
      requestId: string;
    }) => {
      if (!socket.passengerId) return;

      try {
        const request = await prisma.rideRequest.findUnique({
          where: { id: data.requestId },
        });

        if (!request) return;

        // Find nearby drivers
        const nearbyDrivers = await findNearbyDrivers({
          latitude: request.pickupLatitude,
          longitude: request.pickupLongitude,
          vehicleType: request.type === 'PETIT_TAXI' ? 'PETIT_TAXI' : 'GRAND_TAXI',
          preferWomen: request.preferWomenDriver,
        });

        // Notify nearby drivers
        for (const driver of nearbyDrivers) {
          const driverSocketId = connectedDrivers.get(driver.id);
          if (driverSocketId) {
            io.to(driverSocketId).emit('ride:new-request', {
              request: {
                id: request.id,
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
                distance: request.estimatedDistance,
                duration: request.estimatedDuration,
                suggestedPrice: request.suggestedPrice,
                passengerOffer: request.passengerOffer,
                passengers: request.passengers,
                hasLuggage: request.hasLuggage,
              },
              distance: driver.distance,
              eta: driver.eta,
            });
          }
        }

        logger.info({
          requestId: request.id,
          notifiedDrivers: nearbyDrivers.length,
        }, 'Drivers notified');
      } catch (error) {
        logger.error({ error }, 'Failed to broadcast request');
      }
    });

    // Passenger accepts offer
    socket.on('ride:accept-offer', async (data: {
      offerId: string;
      requestId: string;
    }) => {
      if (!socket.passengerId) return;

      try {
        const offer = await prisma.rideOffer.findUnique({
          where: { id: data.offerId },
          include: { driver: true },
        });

        if (!offer) return;

        // Notify driver
        io.to(`driver:${offer.driverId}`).emit('ride:offer-accepted', {
          offerId: offer.id,
          requestId: data.requestId,
        });

        logger.info({ offerId: offer.id }, 'Offer accepted');
      } catch (error) {
        logger.error({ error }, 'Failed to accept offer');
      }
    });

    // ==================== RIDE EVENTS ====================

    // Ride status update
    socket.on('ride:status-update', async (data: {
      rideId: string;
      status: string;
      location?: { latitude: number; longitude: number };
    }) => {
      try {
        const ride = await prisma.ride.findUnique({
          where: { id: data.rideId },
        });

        if (!ride) return;

        // Notify relevant parties
        if (socket.driverId) {
          io.to(`passenger:${ride.passengerId}`).emit('ride:status', {
            rideId: ride.id,
            status: data.status,
            location: data.location,
          });
        } else {
          io.to(`driver:${ride.driverId}`).emit('ride:status', {
            rideId: ride.id,
            status: data.status,
          });
        }
      } catch (error) {
        logger.error({ error }, 'Failed to broadcast status');
      }
    });

    // ==================== SAFETY EVENTS ====================

    // SOS triggered
    socket.on('safety:sos', async (data: {
      rideId: string;
      location: { latitude: number; longitude: number };
    }) => {
      try {
        const ride = await prisma.ride.findUnique({
          where: { id: data.rideId },
          include: {
            passenger: { include: { user: true } },
            driver: { include: { user: true } },
          },
        });

        if (!ride) return;

        // Create safety incident
        await prisma.safetyIncident.create({
          data: {
            rideId: ride.id,
            type: 'SOS_TRIGGERED',
            reportedBy: socket.role === 'PASSENGER' ? 'passenger' : 'driver',
            latitude: data.location.latitude,
            longitude: data.location.longitude,
          },
        });

        // Get emergency contacts
        const contacts = await prisma.emergencyContact.findMany({
          where: { userId: ride.passenger.userId },
        });

        // TODO: Send SMS to emergency contacts
        // TODO: Alert support team

        logger.warn({
          rideId: ride.id,
          triggeredBy: socket.role,
          location: data.location,
        }, 'SOS TRIGGERED');

        // Acknowledge
        socket.emit('safety:sos-received', {
          message: 'Help is on the way',
          messageAr: 'المساعدة في الطريق',
        });
      } catch (error) {
        logger.error({ error }, 'Failed to process SOS');
      }
    });

    // Share ride with contacts
    socket.on('safety:share-ride', async (data: {
      rideId: string;
      contactIds: string[];
    }) => {
      try {
        await prisma.ride.update({
          where: { id: data.rideId },
          data: { sharedWithContacts: true },
        });

        // TODO: Send ride tracking link to contacts via SMS

        socket.emit('safety:ride-shared', {
          message: 'Ride shared with your contacts',
          messageAr: 'تم مشاركة الرحلة مع جهات الاتصال',
        });
      } catch (error) {
        logger.error({ error }, 'Failed to share ride');
      }
    });

    // ==================== DISCONNECT ====================

    socket.on('disconnect', async () => {
      logger.info({ userId: socket.userId }, 'User disconnected');

      // Clean up tracking
      if (socket.userId) {
        connectedUsers.delete(socket.userId);
      }
      if (socket.driverId) {
        connectedDrivers.delete(socket.driverId);

        // Set driver offline after timeout
        setTimeout(async () => {
          if (!connectedDrivers.has(socket.driverId!)) {
            await prisma.driver.update({
              where: { id: socket.driverId },
              data: { isOnline: false, status: 'OFFLINE' },
            }).catch(() => {});
          }
        }, 30000); // 30 seconds grace period
      }
    });
  });

  logger.info('Socket.IO handlers initialized');
};

// Utility to send notification to user
export const notifyUser = (io: Server, userId: string, event: string, data: any) => {
  io.to(`user:${userId}`).emit(event, data);
};

// Utility to send notification to driver
export const notifyDriver = (io: Server, driverId: string, event: string, data: any) => {
  io.to(`driver:${driverId}`).emit(event, data);
};

// Utility to send notification to passenger
export const notifyPassenger = (io: Server, passengerId: string, event: string, data: any) => {
  io.to(`passenger:${passengerId}`).emit(event, data);
};
