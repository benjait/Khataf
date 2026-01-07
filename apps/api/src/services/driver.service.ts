import { getDistance } from 'geolib';
import { prisma } from '../db/client.js';
import { logger } from '../utils/logger.js';

interface NearbyDriversInput {
  latitude: number;
  longitude: number;
  vehicleType: 'PETIT_TAXI' | 'GRAND_TAXI' | 'VTC' | 'PREMIUM';
  preferWomen?: boolean;
  radius?: number; // km
  limit?: number;
}

interface NearbyDriver {
  id: string;
  userId: string;
  name: string;
  nameAr?: string;
  avatar?: string;
  rating: number;
  distance: number; // km
  eta: number; // minutes
  vehicle: {
    type: string;
    make: string;
    model: string;
    color: string;
    plateNumber: string;
  };
  badges: string[];
  isWomanDriver: boolean;
}

export const findNearbyDrivers = async (input: NearbyDriversInput): Promise<NearbyDriver[]> => {
  const { latitude, longitude, vehicleType, preferWomen, radius = 5, limit = 10 } = input;

  // Get all online drivers with matching vehicle type
  const drivers = await prisma.driver.findMany({
    where: {
      status: 'ONLINE',
      isOnline: true,
      currentLatitude: { not: null },
      currentLongitude: { not: null },
      vehicles: {
        some: {
          type: vehicleType,
          isActive: true,
          isVerified: true,
        },
      },
    },
    include: {
      user: {
        select: {
          firstName: true,
          firstNameAr: true,
          avatar: true,
          gender: true,
        },
      },
      vehicles: {
        where: {
          type: vehicleType,
          isActive: true,
        },
        take: 1,
      },
      badges: true,
    },
  });

  // Calculate distance and filter by radius
  const nearbyDrivers: NearbyDriver[] = [];

  for (const driver of drivers) {
    if (!driver.currentLatitude || !driver.currentLongitude) continue;

    const distanceMeters = getDistance(
      { latitude, longitude },
      { latitude: driver.currentLatitude, longitude: driver.currentLongitude }
    );

    const distanceKm = distanceMeters / 1000;

    if (distanceKm <= radius) {
      // Estimate ETA (assuming 20 km/h average in city)
      const eta = Math.ceil((distanceKm / 20) * 60);

      const isWomanDriver = driver.user.gender === 'FEMALE';

      // Skip non-women drivers if preferWomen is true and there are women drivers available
      if (preferWomen && !isWomanDriver) {
        continue;
      }

      nearbyDrivers.push({
        id: driver.id,
        userId: driver.userId,
        name: driver.user.firstName,
        nameAr: driver.user.firstNameAr || undefined,
        avatar: driver.user.avatar || undefined,
        rating: driver.averageRating,
        distance: Math.round(distanceKm * 10) / 10,
        eta,
        vehicle: {
          type: driver.vehicles[0].type,
          make: driver.vehicles[0].make,
          model: driver.vehicles[0].model,
          color: driver.vehicles[0].color,
          plateNumber: driver.vehicles[0].plateNumber,
        },
        badges: driver.badges.map((b) => b.type),
        isWomanDriver,
      });
    }
  }

  // Sort by distance (closest first)
  nearbyDrivers.sort((a, b) => a.distance - b.distance);

  // Return limited results
  return nearbyDrivers.slice(0, limit);
};

// Update driver location
export const updateDriverLocation = async (
  driverId: string,
  latitude: number,
  longitude: number,
  heading?: number
): Promise<void> => {
  await prisma.driver.update({
    where: { id: driverId },
    data: {
      currentLatitude: latitude,
      currentLongitude: longitude,
      heading,
      lastLocationUpdate: new Date(),
    },
  });
};

// Toggle driver online status
export const setDriverOnlineStatus = async (
  driverId: string,
  isOnline: boolean
): Promise<void> => {
  await prisma.driver.update({
    where: { id: driverId },
    data: {
      isOnline,
      status: isOnline ? 'ONLINE' : 'OFFLINE',
      lastLocationUpdate: new Date(),
    },
  });

  logger.info({ driverId, isOnline }, 'Driver status updated');
};

// Get driver stats
export const getDriverStats = async (driverId: string) => {
  const driver = await prisma.driver.findUnique({
    where: { id: driverId },
  });

  if (!driver) return null;

  // Get today's stats
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayRides = await prisma.ride.count({
    where: {
      driverId,
      status: 'COMPLETED',
      createdAt: { gte: today },
    },
  });

  const todayEarnings = await prisma.earning.aggregate({
    where: {
      driverId,
      createdAt: { gte: today },
    },
    _sum: { netAmount: true },
  });

  // Get weekly stats
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const weeklyRides = await prisma.ride.count({
    where: {
      driverId,
      status: 'COMPLETED',
      createdAt: { gte: weekAgo },
    },
  });

  const weeklyEarnings = await prisma.earning.aggregate({
    where: {
      driverId,
      createdAt: { gte: weekAgo },
    },
    _sum: { netAmount: true },
  });

  return {
    totalRides: driver.totalRides,
    totalEarnings: driver.totalEarnings,
    averageRating: driver.averageRating,
    acceptanceRate: driver.acceptanceRate,
    today: {
      rides: todayRides,
      earnings: todayEarnings._sum.netAmount || 0,
    },
    weekly: {
      rides: weeklyRides,
      earnings: weeklyEarnings._sum.netAmount || 0,
    },
  };
};

// Award badges
export const checkAndAwardBadges = async (driverId: string): Promise<void> => {
  const driver = await prisma.driver.findUnique({
    where: { id: driverId },
    include: { badges: true, user: true },
  });

  if (!driver) return;

  const existingBadges = new Set(driver.badges.map((b) => b.type));
  const newBadges: string[] = [];

  // Veteran badge: 1000+ rides
  if (driver.totalRides >= 1000 && !existingBadges.has('VETERAN')) {
    newBadges.push('VETERAN');
  }

  // Top rated: 4.9+ rating with 100+ rides
  if (driver.averageRating >= 4.9 && driver.totalRides >= 100 && !existingBadges.has('TOP_RATED')) {
    newBadges.push('TOP_RATED');
  }

  // Gold driver: 4.7+ rating for 6+ months
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  if (driver.createdAt <= sixMonthsAgo && driver.averageRating >= 4.7 && !existingBadges.has('GOLD_DRIVER')) {
    newBadges.push('GOLD_DRIVER');
  }

  // Award new badges
  if (newBadges.length > 0) {
    await prisma.driverBadge.createMany({
      data: newBadges.map((type) => ({
        driverId,
        type: type as any,
      })),
    });

    logger.info({ driverId, badges: newBadges }, 'Badges awarded');
  }
};
