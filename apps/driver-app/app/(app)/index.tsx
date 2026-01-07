import { useEffect, useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
  Alert,
  Vibration,
  I18nManager,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import MapView, { Marker, Circle, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';

import { colors, spacing, typography, borderRadius, shadows } from '../../src/theme';
import {
  useAuthStore,
  useOnlineStore,
  useRequestsStore,
  useEarningsStore,
  useSettingsStore,
  RideRequest,
} from '../../src/store';
import { getSocket } from '../../src/api/client';

const { width } = Dimensions.get('window');

export default function DriverHomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { driver } = useAuthStore();
  const { isOnline, setIsOnline, currentLocation, setLocation } = useOnlineStore();
  const { requests, addRequest, removeRequest, activeRide } = useRequestsStore();
  const { todayEarnings, todayRides } = useEarningsStore();
  const { soundEnabled, vibrationEnabled } = useSettingsStore();

  const mapRef = useRef<MapView>(null);
  const locationSubscription = useRef<Location.LocationSubscription | null>(null);
  const isRTL = I18nManager.isRTL;

  // Start location tracking when online
  useEffect(() => {
    if (isOnline) {
      startLocationTracking();
    } else {
      stopLocationTracking();
    }

    return () => stopLocationTracking();
  }, [isOnline]);

  // Connect to socket for ride requests
  useEffect(() => {
    if (!isOnline) return;

    const socket = getSocket();

    socket.on('ride:new-request', (data: { request: any; distance: number; eta: number }) => {
      console.log('New ride request:', data);

      // Haptic feedback
      if (vibrationEnabled) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Vibration.vibrate([0, 500, 200, 500]);
      }

      const request: RideRequest = {
        id: data.request.id,
        pickup: data.request.pickup,
        dropoff: data.request.dropoff,
        distance: data.request.distance,
        duration: data.request.duration,
        suggestedPrice: data.request.suggestedPrice,
        passengerOffer: data.request.passengerOffer,
        passengers: data.request.passengers,
        hasLuggage: data.request.hasLuggage,
      };

      addRequest(request);
    });

    socket.on('ride:request-cancelled', (data: { requestId: string }) => {
      removeRequest(data.requestId);
    });

    return () => {
      socket.off('ride:new-request');
      socket.off('ride:request-cancelled');
    };
  }, [isOnline]);

  // Start location tracking
  const startLocationTracking = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('errors.permission'), t('errors.location'));
      setIsOnline(false);
      return;
    }

    // Get initial location
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });
    setLocation(location.coords.latitude, location.coords.longitude, location.coords.heading || undefined);

    // Start watching location
    locationSubscription.current = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 5000, // Update every 5 seconds
        distanceInterval: 10, // Or every 10 meters
      },
      (location) => {
        setLocation(
          location.coords.latitude,
          location.coords.longitude,
          location.coords.heading || undefined
        );

        // Send to server
        const socket = getSocket();
        socket.emit('driver:location', {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          heading: location.coords.heading,
        });
      }
    );
  };

  // Stop location tracking
  const stopLocationTracking = () => {
    if (locationSubscription.current) {
      locationSubscription.current.remove();
      locationSubscription.current = null;
    }
  };

  // Toggle online status
  const toggleOnline = async () => {
    if (!isOnline) {
      // Going online
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(t('errors.permission'), t('errors.location'));
        return;
      }
    }

    const newStatus = !isOnline;
    setIsOnline(newStatus);

    // Notify server
    const socket = getSocket();
    socket.emit('driver:status', { isOnline: newStatus });

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  // Center map on location
  const centerOnLocation = useCallback(() => {
    if (currentLocation && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    }
  }, [currentLocation]);

  // Handle ride request tap
  const handleRequestTap = (request: RideRequest) => {
    router.push({
      pathname: '/(app)/ride-request',
      params: { requestId: request.id },
    });
  };

  return (
    <View style={styles.container}>
      {/* Map */}
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        showsUserLocation
        showsMyLocationButton={false}
        initialRegion={
          currentLocation
            ? {
                ...currentLocation,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }
            : {
                latitude: 33.5731,
                longitude: -7.5898,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
              }
        }
      >
        {/* Service radius when online */}
        {isOnline && currentLocation && (
          <Circle
            center={currentLocation}
            radius={5000} // 5km radius
            strokeColor={colors.primary + '40'}
            fillColor={colors.primary + '10'}
          />
        )}

        {/* Request markers */}
        {requests.map((request) => (
          <Marker
            key={request.id}
            coordinate={request.pickup}
            onPress={() => handleRequestTap(request)}
          >
            <View style={styles.requestMarker}>
              <Text style={styles.requestMarkerText}>
                {request.suggestedPrice} {t('currency.symbol')}
              </Text>
            </View>
          </Marker>
        ))}
      </MapView>

      {/* Header */}
      <View style={[styles.header, isRTL && styles.headerRTL]}>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => router.push('/(app)/profile')}
        >
          <Ionicons name="menu" size={24} color={colors.text} />
        </TouchableOpacity>

        <View style={[styles.earningsCard, isRTL && styles.earningsCardRTL]}>
          <Text style={styles.earningsAmount}>
            {todayEarnings.toFixed(0)} {t('currency.symbol')}
          </Text>
          <Text style={styles.earningsLabel}>
            {todayRides} {t('driver.trips')}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.settingsButton}
          onPress={() => router.push('/(app)/settings')}
        >
          <Ionicons name="settings-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Location button */}
      <TouchableOpacity style={styles.locationButton} onPress={centerOnLocation}>
        <Ionicons name="locate" size={24} color={colors.primary} />
      </TouchableOpacity>

      {/* Online Toggle */}
      <View style={styles.bottomPanel}>
        <TouchableOpacity
          style={[
            styles.onlineButton,
            isOnline ? styles.onlineButtonActive : styles.onlineButtonInactive,
          ]}
          onPress={toggleOnline}
        >
          <View style={styles.onlineButtonContent}>
            <Ionicons
              name={isOnline ? 'radio-button-on' : 'radio-button-off'}
              size={24}
              color={isOnline ? colors.white : colors.text}
            />
            <Text
              style={[
                styles.onlineButtonText,
                isOnline ? styles.onlineButtonTextActive : styles.onlineButtonTextInactive,
              ]}
            >
              {isOnline ? t('driver.online') : t('driver.offline')}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Status info */}
        {isOnline && (
          <View style={styles.statusInfo}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>
              {requests.length > 0
                ? `${requests.length} ${t('offers.title')}`
                : t('ride.searching')}
            </Text>
          </View>
        )}

        {/* Pending requests preview */}
        {requests.length > 0 && (
          <View style={styles.requestsPreview}>
            {requests.slice(0, 3).map((request) => (
              <TouchableOpacity
                key={request.id}
                style={styles.requestCard}
                onPress={() => handleRequestTap(request)}
              >
                <View style={styles.requestInfo}>
                  <Text style={styles.requestPrice}>
                    {request.suggestedPrice} {t('currency.symbol')}
                  </Text>
                  <Text style={styles.requestDistance}>
                    {request.distance.toFixed(1)} km
                  </Text>
                </View>
                <Text style={styles.requestAddress} numberOfLines={1}>
                  {request.pickup.address}
                </Text>
                <View style={styles.requestMeta}>
                  <Ionicons name="person" size={14} color={colors.textSecondary} />
                  <Text style={styles.requestMetaText}>{request.passengers}</Text>
                  {request.hasLuggage && (
                    <>
                      <Ionicons name="briefcase" size={14} color={colors.textSecondary} />
                    </>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Active Ride Banner */}
      {activeRide && (
        <TouchableOpacity
          style={styles.activeRideBanner}
          onPress={() => router.push('/(app)/active-ride')}
        >
          <View style={styles.activeRideInfo}>
            <Text style={styles.activeRideStatus}>
              {t(`ride.${activeRide.status.toLowerCase()}`)}
            </Text>
            <Text style={styles.activeRidePassenger}>
              {activeRide.passenger.name}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={colors.white} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  header: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 40,
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerRTL: {
    flexDirection: 'row-reverse',
  },
  menuButton: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.md,
  },
  earningsCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    ...shadows.md,
  },
  earningsCardRTL: {
    // RTL adjustments if needed
  },
  earningsAmount: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    color: colors.primary,
  },
  earningsLabel: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  settingsButton: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.md,
  },
  locationButton: {
    position: 'absolute',
    right: spacing.md,
    bottom: 280,
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.md,
  },
  requestMarker: {
    backgroundColor: colors.secondary,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    ...shadows.md,
  },
  requestMarkerText: {
    color: colors.white,
    fontWeight: 'bold',
    fontSize: typography.sizes.sm,
  },
  bottomPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    ...shadows.lg,
  },
  onlineButton: {
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onlineButtonActive: {
    backgroundColor: colors.success,
  },
  onlineButtonInactive: {
    backgroundColor: colors.gray[200],
  },
  onlineButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  onlineButtonText: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
  },
  onlineButtonTextActive: {
    color: colors.white,
  },
  onlineButtonTextInactive: {
    color: colors.text,
  },
  statusInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  statusText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
  },
  requestsPreview: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  requestCard: {
    backgroundColor: colors.gray[50],
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.secondary,
  },
  requestInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  requestPrice: {
    fontSize: typography.sizes.lg,
    fontWeight: 'bold',
    color: colors.primary,
  },
  requestDistance: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  requestAddress: {
    fontSize: typography.sizes.md,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  requestMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  requestMetaText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  activeRideBanner: {
    position: 'absolute',
    bottom: 220,
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    ...shadows.lg,
  },
  activeRideInfo: {
    flex: 1,
  },
  activeRideStatus: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.white,
  },
  activeRidePassenger: {
    fontSize: typography.sizes.sm,
    color: colors.white,
    opacity: 0.8,
  },
});
