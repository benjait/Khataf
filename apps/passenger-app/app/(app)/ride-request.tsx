import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  I18nManager,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { colors, spacing, typography, borderRadius, shadows } from '../../src/theme';
import { useLocationStore, useRideStore, RideOffer } from '../../src/store';
import { rideAPI, getSocket } from '../../src/api/client';

export default function RideRequestScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const params = useLocalSearchParams<{
    type?: string;
    dropoffLat?: string;
    dropoffLng?: string;
    dropoffAddress?: string;
  }>();

  const { currentLocation, pickup, dropoff, setPickup, setDropoff } = useLocationStore();
  const { offers, setOffers, addOffer, isSearching, setIsSearching, ridePreferences, setCurrentRide, clearRide } = useRideStore();

  const mapRef = useRef<MapView>(null);
  const [step, setStep] = useState<'confirm' | 'searching' | 'offers'>('confirm');
  const [priceEstimate, setPriceEstimate] = useState<any>(null);
  const [isLoadingEstimate, setIsLoadingEstimate] = useState(false);
  const [requestId, setRequestId] = useState<string | null>(null);

  const isRTL = I18nManager.isRTL;
  const rideType = params.type || 'PETIT_TAXI';

  // Initialize pickup and dropoff
  useEffect(() => {
    if (currentLocation && !pickup) {
      setPickup({
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        address: t('home.currentLocation'),
      });
    }

    if (params.dropoffLat && params.dropoffLng) {
      setDropoff({
        latitude: parseFloat(params.dropoffLat),
        longitude: parseFloat(params.dropoffLng),
        address: params.dropoffAddress || '',
      });
    }
  }, [currentLocation, params]);

  // Get price estimate when locations are set
  useEffect(() => {
    if (pickup && dropoff) {
      getEstimate();
    }
  }, [pickup, dropoff]);

  // Listen for offers
  useEffect(() => {
    const socket = getSocket();

    socket.on('ride:offer', (data: { offer: any; driver: any }) => {
      console.log('New offer received:', data);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      addOffer({
        id: data.offer.id,
        price: data.offer.price,
        eta: data.offer.eta,
        message: data.offer.message,
        driver: {
          id: data.driver.id,
          name: data.driver.name,
          rating: data.driver.rating,
          avatar: data.driver.avatar,
          phone: '',
          vehicle: data.driver.vehicle,
          eta: data.offer.eta,
        },
      });

      if (step === 'searching') {
        setStep('offers');
      }
    });

    socket.on('ride:no-drivers', () => {
      setIsSearching(false);
      Alert.alert(t('common.error'), t('ride.noDrivers'));
      setStep('confirm');
    });

    return () => {
      socket.off('ride:offer');
      socket.off('ride:no-drivers');
    };
  }, [step]);

  // Get price estimate
  const getEstimate = async () => {
    if (!pickup || !dropoff) return;

    setIsLoadingEstimate(true);
    try {
      const response: any = await rideAPI.getEstimate({
        pickupLatitude: pickup.latitude,
        pickupLongitude: pickup.longitude,
        dropoffLatitude: dropoff.latitude,
        dropoffLongitude: dropoff.longitude,
        type: rideType,
        passengers: ridePreferences.passengers,
      });

      if (response.success) {
        setPriceEstimate(response.data);
      }
    } catch (error) {
      console.error('Failed to get estimate:', error);
    } finally {
      setIsLoadingEstimate(false);
    }
  };

  // Request ride
  const handleRequestRide = async () => {
    if (!pickup || !dropoff) return;

    setIsSearching(true);
    setStep('searching');
    setOffers([]);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const response: any = await rideAPI.requestRide({
        type: rideType,
        pickupAddress: pickup.address || '',
        pickupLatitude: pickup.latitude,
        pickupLongitude: pickup.longitude,
        dropoffAddress: dropoff.address || '',
        dropoffLatitude: dropoff.latitude,
        dropoffLongitude: dropoff.longitude,
        passengers: ridePreferences.passengers,
        hasLuggage: ridePreferences.hasLuggage,
        preferWomenDriver: ridePreferences.preferWomenDriver,
        preferredPayment: ridePreferences.paymentMethod,
      });

      if (response.success) {
        setRequestId(response.data.request.id);

        // Notify drivers via socket
        const socket = getSocket();
        socket.emit('ride:request', { requestId: response.data.request.id });
      }
    } catch (error: any) {
      setIsSearching(false);
      setStep('confirm');
      Alert.alert(t('common.error'), error.messageAr || error.message);
    }
  };

  // Accept offer
  const handleAcceptOffer = async (offer: RideOffer) => {
    if (!requestId) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    try {
      const response: any = await rideAPI.acceptOffer(requestId, offer.id);

      if (response.success) {
        setCurrentRide({
          id: response.data.ride.id,
          status: 'driver_assigned',
          pickup: pickup!,
          dropoff: dropoff!,
          driver: offer.driver,
          price: offer.price,
          distance: priceEstimate?.distance || 0,
          duration: priceEstimate?.duration || 0,
          paymentMethod: ridePreferences.paymentMethod,
          createdAt: new Date().toISOString(),
        });

        router.replace('/(app)/active-ride');
      }
    } catch (error: any) {
      Alert.alert(t('common.error'), error.messageAr || error.message);
    }
  };

  // Cancel search
  const handleCancel = async () => {
    if (requestId) {
      try {
        await rideAPI.cancelRequest(requestId, 'PASSENGER_CHANGED_MIND');
      } catch (error) {
        console.error('Failed to cancel:', error);
      }
    }

    clearRide();
    setRequestId(null);
    setStep('confirm');
    setIsSearching(false);
  };

  // Fit map to route
  useEffect(() => {
    if (mapRef.current && pickup && dropoff) {
      mapRef.current.fitToCoordinates(
        [pickup, dropoff],
        {
          edgePadding: { top: 100, right: 50, bottom: 300, left: 50 },
          animated: true,
        }
      );
    }
  }, [pickup, dropoff]);

  return (
    <View style={styles.container}>
      {/* Map */}
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={
          pickup
            ? {
                latitude: pickup.latitude,
                longitude: pickup.longitude,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
              }
            : undefined
        }
      >
        {pickup && (
          <Marker coordinate={pickup} title={t('ride.pickupLocation')}>
            <View style={styles.pickupMarker}>
              <Ionicons name="radio-button-on" size={24} color={colors.primary} />
            </View>
          </Marker>
        )}

        {dropoff && (
          <Marker coordinate={dropoff} title={t('ride.dropoffLocation')}>
            <View style={styles.dropoffMarker}>
              <Ionicons name="location" size={32} color={colors.secondary} />
            </View>
          </Marker>
        )}

        {pickup && dropoff && (
          <Polyline
            coordinates={[pickup, dropoff]}
            strokeColor={colors.primary}
            strokeWidth={4}
            lineDashPattern={[10, 5]}
          />
        )}
      </MapView>

      {/* Back button */}
      <TouchableOpacity
        style={[styles.backButton, isRTL && styles.backButtonRTL]}
        onPress={() => router.back()}
      >
        <Ionicons
          name={isRTL ? 'arrow-forward' : 'arrow-back'}
          size={24}
          color={colors.text}
        />
      </TouchableOpacity>

      {/* Bottom Panel */}
      <View style={styles.bottomPanel}>
        {step === 'confirm' && (
          <>
            {/* Route Summary */}
            <View style={styles.routeCard}>
              <View style={styles.routePoint}>
                <View style={[styles.routeDot, { backgroundColor: colors.primary }]} />
                <View style={styles.routeTextContainer}>
                  <Text style={styles.routeLabel}>{t('ride.pickupLocation')}</Text>
                  <Text style={styles.routeAddress} numberOfLines={1}>
                    {pickup?.address || t('home.currentLocation')}
                  </Text>
                </View>
              </View>

              <View style={styles.routeLine} />

              <View style={styles.routePoint}>
                <View style={[styles.routeDot, { backgroundColor: colors.secondary }]} />
                <View style={styles.routeTextContainer}>
                  <Text style={styles.routeLabel}>{t('ride.dropoffLocation')}</Text>
                  <Text style={styles.routeAddress} numberOfLines={1}>
                    {dropoff?.address || t('home.whereToGo')}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => router.push('/(app)/search')}
                >
                  <Ionicons name="pencil" size={16} color={colors.primary} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Price Estimate */}
            {isLoadingEstimate ? (
              <View style={styles.loadingEstimate}>
                <ActivityIndicator color={colors.primary} />
              </View>
            ) : priceEstimate ? (
              <View style={styles.estimateCard}>
                <View style={styles.estimateRow}>
                  <View style={styles.estimateItem}>
                    <Ionicons name="navigate" size={20} color={colors.textSecondary} />
                    <Text style={styles.estimateValue}>{priceEstimate.distance} km</Text>
                  </View>
                  <View style={styles.estimateItem}>
                    <Ionicons name="time" size={20} color={colors.textSecondary} />
                    <Text style={styles.estimateValue}>{priceEstimate.duration} {t('time.minutes')}</Text>
                  </View>
                </View>

                <View style={styles.priceContainer}>
                  <Text style={styles.priceLabel}>{t('ride.suggestedPrice')}</Text>
                  <Text style={styles.price}>
                    {priceEstimate.suggestedPrice} <Text style={styles.currency}>{t('currency.mad')}</Text>
                  </Text>
                  <Text style={styles.priceRange}>
                    {priceEstimate.minPrice} - {priceEstimate.maxPrice} {t('currency.mad')}
                  </Text>
                </View>
              </View>
            ) : null}

            {/* Preferences */}
            <View style={styles.preferences}>
              <TouchableOpacity style={styles.preferenceItem}>
                <Ionicons name="people" size={20} color={colors.textSecondary} />
                <Text style={styles.preferenceText}>{ridePreferences.passengers}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.preferenceItem}>
                <Ionicons name="cash" size={20} color={colors.textSecondary} />
                <Text style={styles.preferenceText}>{t(`payment.${ridePreferences.paymentMethod}`)}</Text>
              </TouchableOpacity>

              {ridePreferences.preferWomenDriver && (
                <View style={[styles.preferenceItem, styles.womenDriverBadge]}>
                  <Ionicons name="female" size={20} color={colors.accent} />
                  <Text style={[styles.preferenceText, { color: colors.accent }]}>
                    {t('safety.womenDrivers')}
                  </Text>
                </View>
              )}
            </View>

            {/* Request Button */}
            <TouchableOpacity
              style={[styles.requestButton, !dropoff && styles.requestButtonDisabled]}
              onPress={handleRequestRide}
              disabled={!dropoff}
            >
              <Text style={styles.requestButtonText}>{t('ride.findDriver')}</Text>
            </TouchableOpacity>
          </>
        )}

        {step === 'searching' && (
          <View style={styles.searchingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.searchingText}>{t('ride.searching')}</Text>
            <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
              <Text style={styles.cancelButtonText}>{t('common.cancel')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 'offers' && (
          <View style={styles.offersContainer}>
            <Text style={styles.offersTitle}>
              {t('offers.title')} ({offers.length})
            </Text>

            <ScrollView style={styles.offersList}>
              {offers.map((offer) => (
                <View key={offer.id} style={styles.offerCard}>
                  <View style={styles.offerDriver}>
                    <View style={styles.driverAvatar}>
                      <Ionicons name="person" size={24} color={colors.textSecondary} />
                    </View>
                    <View style={styles.driverInfo}>
                      <Text style={styles.driverName}>{offer.driver.name}</Text>
                      <View style={styles.driverRating}>
                        <Ionicons name="star" size={14} color={colors.star} />
                        <Text style={styles.driverRatingText}>{offer.driver.rating.toFixed(1)}</Text>
                      </View>
                    </View>
                    <View style={styles.offerPriceContainer}>
                      <Text style={styles.offerPrice}>{offer.price} {t('currency.mad')}</Text>
                      <Text style={styles.offerEta}>{offer.eta} {t('time.minutes')}</Text>
                    </View>
                  </View>

                  {offer.driver.vehicle && (
                    <View style={styles.vehicleInfo}>
                      <Text style={styles.vehicleText}>
                        {offer.driver.vehicle.make} {offer.driver.vehicle.model} • {offer.driver.vehicle.plateNumber}
                      </Text>
                    </View>
                  )}

                  <View style={styles.offerActions}>
                    <TouchableOpacity
                      style={styles.acceptButton}
                      onPress={() => handleAcceptOffer(offer)}
                    >
                      <Text style={styles.acceptButtonText}>{t('offers.accept')}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>

            <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
              <Text style={styles.cancelButtonText}>{t('common.cancel')}</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  map: {
    flex: 1,
  },
  backButton: {
    position: 'absolute',
    top: 60,
    left: spacing.md,
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.md,
  },
  backButtonRTL: {
    left: undefined,
    right: spacing.md,
  },
  pickupMarker: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.full,
    padding: 4,
  },
  dropoffMarker: {
    // Marker styling handled by icon
  },
  bottomPanel: {
    backgroundColor: colors.white,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    ...shadows.lg,
  },
  routeCard: {
    backgroundColor: colors.gray[50],
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  routePoint: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  routeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: spacing.md,
  },
  routeTextContainer: {
    flex: 1,
  },
  routeLabel: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  routeAddress: {
    fontSize: typography.sizes.md,
    color: colors.text,
    fontWeight: '500',
  },
  routeLine: {
    width: 2,
    height: 20,
    backgroundColor: colors.gray[300],
    marginLeft: 5,
    marginVertical: spacing.xs,
  },
  editButton: {
    padding: spacing.sm,
  },
  loadingEstimate: {
    padding: spacing.lg,
    alignItems: 'center',
  },
  estimateCard: {
    backgroundColor: colors.gray[50],
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  estimateRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: spacing.md,
  },
  estimateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  estimateValue: {
    fontSize: typography.sizes.md,
    color: colors.text,
    fontWeight: '500',
  },
  priceContainer: {
    alignItems: 'center',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  priceLabel: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  price: {
    fontSize: typography.sizes.xxxl,
    fontWeight: 'bold',
    color: colors.primary,
  },
  currency: {
    fontSize: typography.sizes.lg,
    fontWeight: 'normal',
  },
  priceRange: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  preferences: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  preferenceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.gray[100],
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
  },
  preferenceText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  womenDriverBadge: {
    backgroundColor: colors.accent + '20',
  },
  requestButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  requestButtonDisabled: {
    opacity: 0.5,
  },
  requestButtonText: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.white,
  },
  searchingContainer: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  searchingText: {
    fontSize: typography.sizes.lg,
    color: colors.textSecondary,
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
  },
  cancelButton: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: typography.sizes.md,
    color: colors.error,
  },
  offersContainer: {
    maxHeight: 400,
  },
  offersTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  offersList: {
    maxHeight: 300,
  },
  offerCard: {
    backgroundColor: colors.gray[50],
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  offerDriver: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  driverAvatar: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    backgroundColor: colors.gray[200],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  driverInfo: {
    flex: 1,
  },
  driverName: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.text,
  },
  driverRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  driverRatingText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  offerPriceContainer: {
    alignItems: 'flex-end',
  },
  offerPrice: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    color: colors.primary,
  },
  offerEta: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  vehicleInfo: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  vehicleText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  offerActions: {
    marginTop: spacing.md,
  },
  acceptButton: {
    backgroundColor: colors.success,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  acceptButtonText: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.white,
  },
});
