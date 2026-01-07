import { prisma } from '../db/client.js';
import { logger } from '../utils/logger.js';
import { sendOTP, smsTemplates } from './sms.service.js';

// Trigger SOS alert
export const triggerSOS = async (
  rideId: string,
  triggeredBy: 'passenger' | 'driver',
  location: { latitude: number; longitude: number }
) => {
  const ride = await prisma.ride.findUnique({
    where: { id: rideId },
    include: {
      passenger: {
        include: {
          user: {
            include: { emergencyContacts: true },
          },
        },
      },
      driver: {
        include: { user: true },
      },
    },
  });

  if (!ride) {
    throw new Error('Ride not found');
  }

  // Create incident
  const incident = await prisma.safetyIncident.create({
    data: {
      rideId,
      type: 'SOS_TRIGGERED',
      reportedBy: triggeredBy,
      latitude: location.latitude,
      longitude: location.longitude,
    },
  });

  // Get Google Maps link
  const mapsLink = `https://maps.google.com/?q=${location.latitude},${location.longitude}`;

  // Notify emergency contacts
  const contacts = ride.passenger.user.emergencyContacts;
  const passengerName = ride.passenger.user.firstName;

  for (const contact of contacts) {
    try {
      // Send SMS with location
      const message = smsTemplates.sosAlert(passengerName, mapsLink);

      // In production, use the SMS service
      logger.info({
        contact: contact.phone,
        message: message.ar,
      }, 'SOS SMS sent');

      // TODO: Actually send SMS
      // await sendSMS(contact.phone, message.ar);
    } catch (error) {
      logger.error({ error, contactId: contact.id }, 'Failed to notify emergency contact');
    }
  }

  // Log critical incident
  logger.warn({
    incidentId: incident.id,
    rideId,
    triggeredBy,
    location,
    passengerPhone: ride.passenger.user.phone,
    driverPhone: ride.driver.user.phone,
  }, '🚨 SOS ALERT TRIGGERED');

  return incident;
};

// Report unsafe driving
export const reportUnsafeDriving = async (
  rideId: string,
  description: string
) => {
  const incident = await prisma.safetyIncident.create({
    data: {
      rideId,
      type: 'UNSAFE_DRIVING',
      description,
      reportedBy: 'passenger',
    },
  });

  logger.warn({ incidentId: incident.id, rideId }, 'Unsafe driving reported');

  return incident;
};

// Report harassment
export const reportHarassment = async (
  rideId: string,
  reportedBy: 'passenger' | 'driver',
  description: string
) => {
  const ride = await prisma.ride.findUnique({
    where: { id: rideId },
    include: { passenger: true, driver: true },
  });

  if (!ride) {
    throw new Error('Ride not found');
  }

  const incident = await prisma.safetyIncident.create({
    data: {
      rideId,
      type: 'HARASSMENT',
      description,
      reportedBy,
      status: 'ESCALATED', // Immediate escalation for harassment
    },
  });

  // TODO: Auto-suspend reported user pending investigation

  logger.warn({
    incidentId: incident.id,
    rideId,
    reportedBy,
  }, '⚠️ Harassment reported - ESCALATED');

  return incident;
};

// Share ride with contacts
export const shareRideWithContacts = async (
  rideId: string,
  contactIds: string[]
) => {
  const ride = await prisma.ride.findUnique({
    where: { id: rideId },
    include: {
      passenger: { include: { user: true } },
      driver: {
        include: {
          user: true,
          vehicles: { where: { isActive: true }, take: 1 },
        },
      },
    },
  });

  if (!ride) {
    throw new Error('Ride not found');
  }

  // Get contacts
  const contacts = await prisma.emergencyContact.findMany({
    where: {
      id: { in: contactIds },
      userId: ride.passenger.userId,
    },
  });

  // Generate tracking link (in production, this would be a real tracking URL)
  const trackingLink = `https://khattaf.ma/track/${rideId}`;

  const passengerName = ride.passenger.user.firstName;
  const driverName = ride.driver.user.firstName;
  const vehicle = ride.driver.vehicles[0];

  for (const contact of contacts) {
    const message = {
      ar: `${passengerName} شارك معاك رحلته على خطاف. السائق: ${driverName}، السيارة: ${vehicle?.make} ${vehicle?.model} (${vehicle?.plateNumber}). تتبع الرحلة: ${trackingLink}`,
      fr: `${passengerName} a partagé son trajet Khattaf avec vous. Chauffeur: ${driverName}, Véhicule: ${vehicle?.make} ${vehicle?.model} (${vehicle?.plateNumber}). Suivre: ${trackingLink}`,
    };

    logger.info({
      contact: contact.phone,
      rideId,
    }, 'Ride shared with contact');

    // TODO: Send SMS
  }

  // Update ride
  await prisma.ride.update({
    where: { id: rideId },
    data: { sharedWithContacts: true },
  });

  return { sharedWith: contacts.length };
};

// Check for route deviation
export const checkRouteDeviation = async (
  rideId: string,
  currentLocation: { latitude: number; longitude: number },
  expectedRoute: { latitude: number; longitude: number }[]
) => {
  // Calculate distance from expected route
  const { getDistance } = await import('geolib');

  let minDistance = Infinity;

  for (const point of expectedRoute) {
    const distance = getDistance(
      { latitude: currentLocation.latitude, longitude: currentLocation.longitude },
      { latitude: point.latitude, longitude: point.longitude }
    );
    minDistance = Math.min(minDistance, distance);
  }

  // If more than 500m off route, flag it
  if (minDistance > 500) {
    logger.warn({
      rideId,
      deviation: minDistance,
      location: currentLocation,
    }, 'Route deviation detected');

    // Create incident
    await prisma.safetyIncident.create({
      data: {
        rideId,
        type: 'ROUTE_DEVIATION',
        description: `Vehicle deviated ${Math.round(minDistance)}m from expected route`,
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        reportedBy: 'system',
      },
    });

    return { deviated: true, distance: minDistance };
  }

  return { deviated: false, distance: minDistance };
};

// Get women-friendly drivers
export const getWomenFriendlyDrivers = async (
  latitude: number,
  longitude: number,
  radius: number = 5
) => {
  // Get female drivers or drivers with WOMEN_FRIENDLY badge
  const drivers = await prisma.driver.findMany({
    where: {
      isOnline: true,
      status: 'ONLINE',
      OR: [
        { user: { gender: 'FEMALE' } },
        { badges: { some: { type: 'WOMEN_FRIENDLY' } } },
      ],
    },
    include: {
      user: { select: { firstName: true, avatar: true, gender: true } },
      badges: true,
      vehicles: { where: { isActive: true }, take: 1 },
    },
  });

  // Filter by distance
  const { getDistance } = await import('geolib');
  const nearbyDrivers = [];

  for (const driver of drivers) {
    if (!driver.currentLatitude || !driver.currentLongitude) continue;

    const distance = getDistance(
      { latitude, longitude },
      { latitude: driver.currentLatitude, longitude: driver.currentLongitude }
    );

    if (distance / 1000 <= radius) {
      nearbyDrivers.push({
        ...driver,
        distance: distance / 1000,
        isFemale: driver.user.gender === 'FEMALE',
      });
    }
  }

  return nearbyDrivers.sort((a, b) => a.distance - b.distance);
};
