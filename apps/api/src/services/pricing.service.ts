import { getDistance } from 'geolib';
import { config } from '../config/index.js';
import { prisma } from '../db/client.js';

interface PriceCalculationInput {
  pickupLat: number;
  pickupLng: number;
  dropoffLat: number;
  dropoffLng: number;
  type: 'PETIT_TAXI' | 'GRAND_TAXI' | 'AIRPORT';
  passengers?: number;
}

interface PriceBreakdown {
  baseFare: number;
  distanceCharge: number;
  timeCharge: number;
  surcharge: number;
  surchargeReason?: string;
}

interface PriceResult {
  distance: number; // km
  duration: number; // minutes
  suggestedPrice: number;
  breakdown: PriceBreakdown;
}

// Check if it's peak hour (morning rush: 7-9 AM, evening rush: 5-8 PM)
const isPeakHour = (): boolean => {
  const hour = new Date().getHours();
  return (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 20);
};

// Check if it's night time (10 PM - 6 AM)
const isNightTime = (): boolean => {
  const hour = new Date().getHours();
  return hour >= 22 || hour < 6;
};

// Estimate duration based on distance (average speed in Moroccan cities)
const estimateDuration = (distanceKm: number, isCity: boolean): number => {
  // Average speed: 20 km/h in city, 60 km/h intercity
  const avgSpeed = isCity ? 20 : 60;
  return Math.ceil((distanceKm / avgSpeed) * 60);
};

// Get city from coordinates (simplified - would use geocoding in production)
const getCityFromCoords = (lat: number, lng: number): string | null => {
  // Approximate city centers
  const cities = [
    { name: 'casablanca', lat: 33.5731, lng: -7.5898, radius: 25 },
    { name: 'marrakech', lat: 31.6295, lng: -7.9811, radius: 15 },
    { name: 'rabat', lat: 34.0209, lng: -6.8416, radius: 12 },
    { name: 'tangier', lat: 35.7595, lng: -5.8340, radius: 12 },
    { name: 'fes', lat: 34.0331, lng: -5.0003, radius: 12 },
    { name: 'agadir', lat: 30.4278, lng: -9.5981, radius: 15 },
    { name: 'meknes', lat: 33.8935, lng: -5.5473, radius: 10 },
    { name: 'oujda', lat: 34.6867, lng: -1.9114, radius: 10 },
  ];

  for (const city of cities) {
    const distance = getDistance(
      { latitude: lat, longitude: lng },
      { latitude: city.lat, longitude: city.lng }
    );
    if (distance / 1000 <= city.radius) {
      return city.name;
    }
  }
  return null;
};

export const calculatePrice = async (input: PriceCalculationInput): Promise<PriceResult> => {
  // Calculate distance in km
  const distanceMeters = getDistance(
    { latitude: input.pickupLat, longitude: input.pickupLng },
    { latitude: input.dropoffLat, longitude: input.dropoffLng }
  );
  const distanceKm = distanceMeters / 1000;

  // Add 20% for real road distance (not straight line)
  const realDistanceKm = distanceKm * 1.2;

  // Determine if it's a city ride
  const pickupCity = getCityFromCoords(input.pickupLat, input.pickupLng);
  const dropoffCity = getCityFromCoords(input.dropoffLat, input.dropoffLng);
  const isIntercity = pickupCity !== dropoffCity;

  // Estimate duration
  const duration = estimateDuration(realDistanceKm, !isIntercity);

  let breakdown: PriceBreakdown;
  let suggestedPrice: number;

  if (input.type === 'GRAND_TAXI' || isIntercity) {
    // Grand taxi pricing (per person, shared)
    const pricing = config.pricing.grandTaxi;
    const pricePerPerson = pricing.baseFare + realDistanceKm * pricing.perKm;
    const passengers = input.passengers || 1;

    breakdown = {
      baseFare: pricing.baseFare,
      distanceCharge: realDistanceKm * pricing.perKm,
      timeCharge: 0,
      surcharge: 0,
    };

    suggestedPrice = pricePerPerson * passengers;
  } else {
    // Petit taxi pricing
    const pricing = config.pricing.petitTaxi;

    breakdown = {
      baseFare: pricing.baseFare,
      distanceCharge: realDistanceKm * pricing.perKm,
      timeCharge: duration * pricing.perMin,
      surcharge: 0,
    };

    let basePrice = breakdown.baseFare + breakdown.distanceCharge + breakdown.timeCharge;

    // Apply surcharges
    if (isNightTime()) {
      breakdown.surcharge = basePrice * (config.pricing.nightMultiplier - 1);
      breakdown.surchargeReason = 'Night surcharge / زيادة ليلية';
    } else if (isPeakHour()) {
      breakdown.surcharge = basePrice * (config.pricing.peakMultiplier - 1);
      breakdown.surchargeReason = 'Peak hour / ساعة الذروة';
    }

    suggestedPrice = basePrice + breakdown.surcharge;

    // Ensure minimum fare
    if (suggestedPrice < pricing.minimum) {
      suggestedPrice = pricing.minimum;
    }
  }

  // Round to nearest 0.5 MAD
  suggestedPrice = Math.round(suggestedPrice * 2) / 2;

  return {
    distance: Math.round(realDistanceKm * 10) / 10,
    duration,
    suggestedPrice,
    breakdown,
  };
};

// Get acceptable price range (±15% from suggested)
export const getPriceRange = (suggestedPrice: number): { min: number; max: number } => {
  return {
    min: Math.round(suggestedPrice * 0.85 * 2) / 2,
    max: Math.round(suggestedPrice * 1.15 * 2) / 2,
  };
};

// Intercity routes with fixed prices
export const getIntercityPrice = async (
  fromCity: string,
  toCity: string,
  passengers: number = 1
): Promise<{ price: number; distance: number; duration: number } | null> => {
  const route = await prisma.interCityRoute.findUnique({
    where: {
      fromCity_toCity: { fromCity, toCity },
    },
  });

  if (!route) {
    // Try reverse route
    const reverseRoute = await prisma.interCityRoute.findUnique({
      where: {
        fromCity_toCity: { fromCity: toCity, toCity: fromCity },
      },
    });

    if (!reverseRoute) return null;

    return {
      price: reverseRoute.baseFare + reverseRoute.pricePerPerson * passengers,
      distance: reverseRoute.distance,
      duration: reverseRoute.estimatedTime,
    };
  }

  return {
    price: route.baseFare + route.pricePerPerson * passengers,
    distance: route.distance,
    duration: route.estimatedTime,
  };
};

// Apply promo code
export const applyPromo = async (
  code: string,
  originalPrice: number,
  city?: string,
  rideType?: string
): Promise<{ discountedPrice: number; discount: number } | null> => {
  const promo = await prisma.promo.findUnique({
    where: { code: code.toUpperCase() },
  });

  if (!promo) return null;

  // Check validity
  const now = new Date();
  if (!promo.isActive || promo.validFrom > now || promo.validUntil < now) {
    return null;
  }

  // Check usage limit
  if (promo.usageLimit && promo.usageCount >= promo.usageLimit) {
    return null;
  }

  // Check city restriction
  if (promo.cities.length > 0 && city && !promo.cities.includes(city)) {
    return null;
  }

  // Check ride type restriction
  if (promo.rideTypes.length > 0 && rideType && !promo.rideTypes.includes(rideType)) {
    return null;
  }

  // Check minimum amount
  if (promo.minRideAmount && originalPrice < promo.minRideAmount) {
    return null;
  }

  // Calculate discount
  let discount: number;
  if (promo.discountType === 'percentage') {
    discount = originalPrice * (promo.discountValue / 100);
    if (promo.maxDiscount && discount > promo.maxDiscount) {
      discount = promo.maxDiscount;
    }
  } else {
    discount = promo.discountValue;
  }

  // Ensure we don't go negative
  const discountedPrice = Math.max(0, originalPrice - discount);

  return {
    discountedPrice: Math.round(discountedPrice * 2) / 2,
    discount: Math.round(discount * 2) / 2,
  };
};
