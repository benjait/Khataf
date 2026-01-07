import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as SecureStore from 'expo-secure-store';

// Secure storage adapter for Zustand
const secureStorage = {
  getItem: async (name: string) => {
    return await SecureStore.getItemAsync(name);
  },
  setItem: async (name: string, value: string) => {
    await SecureStore.setItemAsync(name, value);
  },
  removeItem: async (name: string) => {
    await SecureStore.deleteItemAsync(name);
  },
};

// Types
export interface User {
  id: string;
  phone: string;
  firstName: string;
  lastName: string;
  email?: string;
  avatar?: string;
  preferredLanguage: string;
  trustScore: number;
}

export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
  addressAr?: string;
  placeId?: string;
}

export interface SavedPlace {
  id: string;
  name: string;
  nameAr?: string;
  address: string;
  latitude: number;
  longitude: number;
  icon: string;
}

export interface Driver {
  id: string;
  name: string;
  nameAr?: string;
  avatar?: string;
  rating: number;
  phone: string;
  vehicle: {
    make: string;
    model: string;
    color: string;
    colorAr?: string;
    plateNumber: string;
  };
  eta: number;
  location?: Location;
}

export interface RideOffer {
  id: string;
  driver: Driver;
  price: number;
  eta: number;
  message?: string;
}

export interface Ride {
  id: string;
  status: 'searching' | 'driver_assigned' | 'driver_arriving' | 'arrived' | 'in_progress' | 'completed' | 'cancelled';
  pickup: Location;
  dropoff: Location;
  driver?: Driver;
  price: number;
  distance: number;
  duration: number;
  paymentMethod: string;
  createdAt: string;
}

// Auth Store
interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  setToken: (token: string) => void;
  setUser: (user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      isLoading: true,

      setToken: (token) => set({ token, isAuthenticated: true }),
      setUser: (user) => set({ user }),
      logout: () => set({ token: null, user: null, isAuthenticated: false }),
    }),
    {
      name: 'khattaf-auth',
      storage: createJSONStorage(() => secureStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.isLoading = false;
        }
      },
    }
  )
);

// Location Store
interface LocationState {
  currentLocation: Location | null;
  pickup: Location | null;
  dropoff: Location | null;
  savedPlaces: SavedPlace[];
  recentPlaces: Location[];

  setCurrentLocation: (location: Location) => void;
  setPickup: (location: Location | null) => void;
  setDropoff: (location: Location | null) => void;
  setSavedPlaces: (places: SavedPlace[]) => void;
  addRecentPlace: (location: Location) => void;
  clearRoute: () => void;
}

export const useLocationStore = create<LocationState>()((set, get) => ({
  currentLocation: null,
  pickup: null,
  dropoff: null,
  savedPlaces: [],
  recentPlaces: [],

  setCurrentLocation: (location) => set({ currentLocation: location }),
  setPickup: (location) => set({ pickup: location }),
  setDropoff: (location) => set({ dropoff: location }),
  setSavedPlaces: (places) => set({ savedPlaces: places }),
  addRecentPlace: (location) => {
    const recent = get().recentPlaces;
    // Remove duplicate if exists
    const filtered = recent.filter(
      (p) => p.latitude !== location.latitude || p.longitude !== location.longitude
    );
    // Add to front, keep max 10
    set({ recentPlaces: [location, ...filtered].slice(0, 10) });
  },
  clearRoute: () => set({ pickup: null, dropoff: null }),
}));

// Ride Store
interface RideState {
  currentRide: Ride | null;
  offers: RideOffer[];
  isSearching: boolean;
  ridePreferences: {
    passengers: number;
    hasLuggage: boolean;
    preferWomenDriver: boolean;
    paymentMethod: string;
  };

  setCurrentRide: (ride: Ride | null) => void;
  updateRideStatus: (status: Ride['status']) => void;
  setOffers: (offers: RideOffer[]) => void;
  addOffer: (offer: RideOffer) => void;
  setIsSearching: (searching: boolean) => void;
  setPreferences: (prefs: Partial<RideState['ridePreferences']>) => void;
  clearRide: () => void;
}

export const useRideStore = create<RideState>()((set, get) => ({
  currentRide: null,
  offers: [],
  isSearching: false,
  ridePreferences: {
    passengers: 1,
    hasLuggage: false,
    preferWomenDriver: false,
    paymentMethod: 'cash',
  },

  setCurrentRide: (ride) => set({ currentRide: ride }),
  updateRideStatus: (status) => {
    const ride = get().currentRide;
    if (ride) {
      set({ currentRide: { ...ride, status } });
    }
  },
  setOffers: (offers) => set({ offers }),
  addOffer: (offer) => {
    const current = get().offers;
    // Replace if same driver, otherwise add
    const existing = current.findIndex((o) => o.driver.id === offer.driver.id);
    if (existing >= 0) {
      const updated = [...current];
      updated[existing] = offer;
      set({ offers: updated });
    } else {
      set({ offers: [...current, offer] });
    }
  },
  setIsSearching: (searching) => set({ isSearching: searching }),
  setPreferences: (prefs) =>
    set({ ridePreferences: { ...get().ridePreferences, ...prefs } }),
  clearRide: () => set({ currentRide: null, offers: [], isSearching: false }),
}));

// Settings Store
interface SettingsState {
  language: 'ar' | 'fr' | 'en';
  theme: 'light' | 'dark' | 'auto';
  notificationsEnabled: boolean;

  setLanguage: (lang: 'ar' | 'fr' | 'en') => void;
  setTheme: (theme: 'light' | 'dark' | 'auto') => void;
  setNotifications: (enabled: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      language: 'ar',
      theme: 'auto',
      notificationsEnabled: true,

      setLanguage: (language) => set({ language }),
      setTheme: (theme) => set({ theme }),
      setNotifications: (enabled) => set({ notificationsEnabled: enabled }),
    }),
    {
      name: 'khattaf-settings',
      storage: createJSONStorage(() => secureStorage),
    }
  )
);
