import { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Dimensions,
  Platform,
  I18nManager,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { Ionicons } from '@expo/vector-icons';

import { colors, spacing, typography, borderRadius, shadows } from '../../src/theme';
import { useAuthStore, useLocationStore, useRideStore } from '../../src/store';
import { getSocket } from '../../src/api/client';

const { width, height } = Dimensions.get('window');
const ASPECT_RATIO = width / height;
const LATITUDE_DELTA = 0.01;
const LONGITUDE_DELTA = LATITUDE_DELTA * ASPECT_RATIO;

// Moroccan city centers
const CITY_CENTERS = {
  casablanca: { latitude: 33.5731, longitude: -7.5898 },
  marrakech: { latitude: 31.6295, longitude: -7.9811 },
  rabat: { latitude: 34.0209, longitude: -6.8416 },
};

export default function HomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { user } = useAuthStore();
  const { currentLocation, setCurrentLocation, pickup, dropoff, savedPlaces, recentPlaces } = useLocationStore();
  const { currentRide, ridePreferences } = useRideStore();

  const mapRef = useRef<MapView>(null);
  const bottomSheetRef = useRef<BottomSheet>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mapReady, setMapReady] = useState(false);

  const isRTL = I18nManager.isRTL;

  // Get current location
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        // Default to Casablanca
        setCurrentLocation({
          latitude: CITY_CENTERS.casablanca.latitude,
          longitude: CITY_CENTERS.casablanca.longitude,
        });
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setCurrentLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    })();
  }, []);

  // Connect to socket
  useEffect(() => {
    const socket = getSocket();

    socket.on('ride:status', (data) => {
      console.log('Ride status update:', data);
    });

    return () => {
      socket.off('ride:status');
    };
  }, []);

  // Center map on current location
  const centerOnLocation = useCallback(() => {
    if (currentLocation && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: LATITUDE_DELTA,
        longitudeDelta: LONGITUDE_DELTA,
      });
    }
  }, [currentLocation]);

  // Handle place selection
  const handlePlaceSelect = (place: any) => {
    router.push({
      pathname: '/(app)/ride-request',
      params: {
        dropoffLat: place.latitude,
        dropoffLng: place.longitude,
        dropoffAddress: place.address || place.name,
      },
    });
  };

  const initialRegion = currentLocation
    ? {
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: LATITUDE_DELTA,
        longitudeDelta: LONGITUDE_DELTA,
      }
    : {
        ...CITY_CENTERS.casablanca,
        latitudeDelta: LATITUDE_DELTA,
        longitudeDelta: LONGITUDE_DELTA,
      };

  return (
    <View style={styles.container}>
      {/* Map */}
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={initialRegion}
        showsUserLocation
        showsMyLocationButton={false}
        onMapReady={() => setMapReady(true)}
        customMapStyle={mapStyle}
      >
        {/* Current location marker */}
        {currentLocation && (
          <Marker
            coordinate={currentLocation}
            title={t('home.currentLocation')}
          >
            <View style={styles.currentLocationMarker}>
              <View style={styles.currentLocationDot} />
            </View>
          </Marker>
        )}
      </MapView>

      {/* Header */}
      <View style={[styles.header, isRTL && styles.headerRTL]}>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => router.push('/(app)/profile')}
        >
          <Ionicons name="menu" size={24} color={colors.text} />
        </TouchableOpacity>

        <View style={styles.greeting}>
          <Text style={styles.greetingText}>
            {t('home.greeting', { name: user?.firstName || '' })}
          </Text>
        </View>

        <TouchableOpacity style={styles.notificationButton}>
          <Ionicons name="notifications-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Location button */}
      <TouchableOpacity
        style={styles.locationButton}
        onPress={centerOnLocation}
      >
        <Ionicons name="locate" size={24} color={colors.primary} />
      </TouchableOpacity>

      {/* Bottom Sheet */}
      <BottomSheet
        ref={bottomSheetRef}
        index={1}
        snapPoints={['25%', '50%', '90%']}
        backgroundStyle={styles.bottomSheetBackground}
        handleIndicatorStyle={styles.bottomSheetHandle}
      >
        <BottomSheetScrollView contentContainerStyle={styles.bottomSheetContent}>
          {/* Search Box */}
          <TouchableOpacity
            style={styles.searchBox}
            onPress={() => router.push('/(app)/search')}
          >
            <Ionicons
              name="search"
              size={20}
              color={colors.textSecondary}
              style={[styles.searchIcon, isRTL && styles.searchIconRTL]}
            />
            <Text style={styles.searchPlaceholder}>
              {t('home.whereToGo')}
            </Text>
          </TouchableOpacity>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => {
                const home = savedPlaces.find((p) => p.icon === 'home');
                if (home) handlePlaceSelect(home);
              }}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: colors.primary + '20' }]}>
                <Ionicons name="home" size={20} color={colors.primary} />
              </View>
              <Text style={styles.quickActionText}>{t('home.home')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => {
                const work = savedPlaces.find((p) => p.icon === 'briefcase');
                if (work) handlePlaceSelect(work);
              }}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: colors.secondary + '20' }]}>
                <Ionicons name="briefcase" size={20} color={colors.secondary} />
              </View>
              <Text style={styles.quickActionText}>{t('home.work')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => router.push('/(app)/saved-places')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: colors.accent + '20' }]}>
                <Ionicons name="star" size={20} color={colors.accent} />
              </View>
              <Text style={styles.quickActionText}>{t('home.savedPlaces')}</Text>
            </TouchableOpacity>
          </View>

          {/* Recent Places */}
          {recentPlaces.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('home.recentPlaces')}</Text>
              {recentPlaces.slice(0, 5).map((place, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.placeItem}
                  onPress={() => handlePlaceSelect(place)}
                >
                  <View style={styles.placeIcon}>
                    <Ionicons name="time-outline" size={20} color={colors.textSecondary} />
                  </View>
                  <View style={styles.placeInfo}>
                    <Text style={styles.placeName} numberOfLines={1}>
                      {isRTL ? place.addressAr || place.address : place.address}
                    </Text>
                  </View>
                  <Ionicons
                    name={isRTL ? 'chevron-back' : 'chevron-forward'}
                    size={20}
                    color={colors.textLight}
                  />
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Ride Options */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('ride.requestRide')}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <TouchableOpacity
                style={styles.rideOption}
                onPress={() => router.push('/(app)/ride-request')}
              >
                <View style={[styles.rideOptionIcon, { backgroundColor: colors.cities.casablanca + '20' }]}>
                  <Text style={styles.rideOptionEmoji}>🚕</Text>
                </View>
                <Text style={styles.rideOptionTitle}>{t('vehicleTypes.petitTaxi')}</Text>
                <Text style={styles.rideOptionDesc}>1-3 {t('ride.passengers')}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.rideOption}
                onPress={() => router.push({ pathname: '/(app)/ride-request', params: { type: 'GRAND_TAXI' } })}
              >
                <View style={[styles.rideOptionIcon, { backgroundColor: colors.cities.marrakech + '20' }]}>
                  <Text style={styles.rideOptionEmoji}>🚐</Text>
                </View>
                <Text style={styles.rideOptionTitle}>{t('vehicleTypes.grandTaxi')}</Text>
                <Text style={styles.rideOptionDesc}>{t('cities.casablanca')} ↔ {t('cities.rabat')}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.rideOption}
                onPress={() => router.push({ pathname: '/(app)/ride-request', params: { type: 'AIRPORT' } })}
              >
                <View style={[styles.rideOptionIcon, { backgroundColor: colors.info + '20' }]}>
                  <Text style={styles.rideOptionEmoji}>✈️</Text>
                </View>
                <Text style={styles.rideOptionTitle}>{t('vehicleTypes.airport')}</Text>
                <Text style={styles.rideOptionDesc}>CMN, RAK, TNG</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </BottomSheetScrollView>
      </BottomSheet>

      {/* Active Ride Banner */}
      {currentRide && (
        <TouchableOpacity
          style={styles.activeRideBanner}
          onPress={() => router.push('/(app)/active-ride')}
        >
          <View style={styles.activeRideInfo}>
            <Text style={styles.activeRideTitle}>{t(`ride.${currentRide.status}`)}</Text>
            <Text style={styles.activeRideSubtitle}>{currentRide.dropoff.address}</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={colors.white} />
        </TouchableOpacity>
      )}
    </View>
  );
}

// Custom map style for Moroccan aesthetic
const mapStyle = [
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#a2daf2' }],
  },
  {
    featureType: 'landscape',
    elementType: 'geometry',
    stylers: [{ color: '#f5f5f5' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#ffffff' }],
  },
  {
    featureType: 'poi.park',
    elementType: 'geometry',
    stylers: [{ color: '#c8e6c9' }],
  },
];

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
  greeting: {
    flex: 1,
    alignItems: 'center',
  },
  greetingText: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    ...shadows.sm,
  },
  notificationButton: {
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
    bottom: '52%',
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.md,
  },
  currentLocationMarker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary + '40',
    alignItems: 'center',
    justifyContent: 'center',
  },
  currentLocationDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primary,
  },
  bottomSheetBackground: {
    backgroundColor: colors.white,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
  },
  bottomSheetHandle: {
    backgroundColor: colors.gray[300],
    width: 40,
  },
  bottomSheetContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.gray[100],
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginBottom: spacing.lg,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchIconRTL: {
    marginRight: 0,
    marginLeft: spacing.sm,
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: typography.sizes.lg,
    color: colors.textSecondary,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: spacing.lg,
  },
  quickAction: {
    alignItems: 'center',
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  quickActionText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  placeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  placeIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    backgroundColor: colors.gray[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  placeInfo: {
    flex: 1,
  },
  placeName: {
    fontSize: typography.sizes.md,
    color: colors.text,
  },
  rideOption: {
    width: 140,
    backgroundColor: colors.gray[50],
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginRight: spacing.md,
  },
  rideOptionIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  rideOptionEmoji: {
    fontSize: 24,
  },
  rideOptionTitle: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  rideOptionDesc: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  activeRideBanner: {
    position: 'absolute',
    bottom: '26%',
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
  activeRideTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.white,
  },
  activeRideSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.white,
    opacity: 0.8,
  },
});
