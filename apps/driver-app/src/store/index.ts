import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as SecureStore from 'expo-secure-store';

// Secure storage adapter
const secureStorage = {
  getItem: async (name: string) => await SecureStore.getItemAsync(name),
  setItem: async (name: string, value: string) => await SecureStore.setItemAsync(name, value),
  removeItem: async (name: string) => await SecureStore.deleteItemAsync(name),
};

// Types
export interface Driver {
  id: string;
  userId: string;
  phone: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  licenseType: string;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'ONLINE' | 'OFFLINE' | 'ON_RIDE' | 'SUSPENDED';
  averageRating: number;
  totalRides: number;
  totalEarnings: number;
}

export interface Vehicle {
  id: string;
  type: 'PETIT_TAXI' | 'GRAND_TAXI' | 'VTC' | 'PREMIUM';
  make: string;
  model: string;
  color: string;
  plateNumber: string;
  isActive: boolean;
}

export interface RideRequest {
  id: string;
  pickup: {
    address: string;
    latitude: number;
    longitude: number;
  };
  dropoff: {
    address: string;
    latitude: number;
    longitude: number;
  };
  distance: number;
  duration: number;
  suggestedPrice: number;
  passengerOffer?: number;
  passengers: number;
  hasLuggage: boolean;
  passengerName?: string;
  passengerRating?: number;
}

export interface ActiveRide {
  id: string;
  status: 'DRIVER_ASSIGNED' | 'DRIVER_ARRIVING' | 'ARRIVED' | 'IN_PROGRESS' | 'COMPLETED';
  passenger: {
    id: string;
    name: string;
    phone: string;
    avatar?: string;
    rating: number;
  };
  pickup: {
    address: string;
    latitude: number;
    longitude: number;
  };
  dropoff: {
    address: string;
    latitude: number;
    longitude: number;
  };
  price: number;
  paymentMethod: string;
}

// Auth Store
interface AuthState {
  token: string | null;
  driver: Driver | null;
  vehicle: Vehicle | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  setToken: (token: string) => void;
  setDriver: (driver: Driver) => void;
  setVehicle: (vehicle: Vehicle) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      driver: null,
      vehicle: null,
      isAuthenticated: false,
      isLoading: true,

      setToken: (token) => set({ token, isAuthenticated: true }),
      setDriver: (driver) => set({ driver }),
      setVehicle: (vehicle) => set({ vehicle }),
      logout: () => set({ token: null, driver: null, vehicle: null, isAuthenticated: false }),
    }),
    {
      name: 'khattaf-driver-auth',
      storage: createJSONStorage(() => secureStorage),
      onRehydrateStorage: () => (state) => {
        if (state) state.isLoading = false;
      },
    }
  )
);

// Online Status Store
interface OnlineState {
  isOnline: boolean;
  currentLocation: { latitude: number; longitude: number } | null;
  heading: number | null;

  setIsOnline: (online: boolean) => void;
  setLocation: (lat: number, lng: number, heading?: number) => void;
}

export const useOnlineStore = create<OnlineState>()((set) => ({
  isOnline: false,
  currentLocation: null,
  heading: null,

  setIsOnline: (isOnline) => set({ isOnline }),
  setLocation: (latitude, longitude, heading) =>
    set({ currentLocation: { latitude, longitude }, heading: heading ?? null }),
}));

// Ride Requests Store
interface RequestsState {
  requests: RideRequest[];
  activeRide: ActiveRide | null;

  setRequests: (requests: RideRequest[]) => void;
  addRequest: (request: RideRequest) => void;
  removeRequest: (id: string) => void;
  setActiveRide: (ride: ActiveRide | null) => void;
  updateRideStatus: (status: ActiveRide['status']) => void;
  clearRequests: () => void;
}

export const useRequestsStore = create<RequestsState>()((set, get) => ({
  requests: [],
  activeRide: null,

  setRequests: (requests) => set({ requests }),
  addRequest: (request) => {
    const current = get().requests;
    // Don't add duplicate
    if (current.find((r) => r.id === request.id)) return;
    set({ requests: [request, ...current].slice(0, 20) }); // Keep max 20
  },
  removeRequest: (id) => {
    set({ requests: get().requests.filter((r) => r.id !== id) });
  },
  setActiveRide: (ride) => set({ activeRide: ride }),
  updateRideStatus: (status) => {
    const ride = get().activeRide;
    if (ride) {
      set({ activeRide: { ...ride, status } });
    }
  },
  clearRequests: () => set({ requests: [] }),
}));

// Earnings Store
interface EarningsState {
  todayEarnings: number;
  todayRides: number;
  weeklyEarnings: number;
  weeklyRides: number;
  pendingPayout: number;

  setEarnings: (data: Partial<EarningsState>) => void;
  addEarning: (amount: number) => void;
}

export const useEarningsStore = create<EarningsState>()((set, get) => ({
  todayEarnings: 0,
  todayRides: 0,
  weeklyEarnings: 0,
  weeklyRides: 0,
  pendingPayout: 0,

  setEarnings: (data) => set(data),
  addEarning: (amount) => {
    set({
      todayEarnings: get().todayEarnings + amount,
      todayRides: get().todayRides + 1,
      weeklyEarnings: get().weeklyEarnings + amount,
      weeklyRides: get().weeklyRides + 1,
    });
  },
}));

// Settings Store
interface SettingsState {
  language: 'ar' | 'fr' | 'en';
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  autoAcceptRides: boolean;
  maxDistance: number; // km

  setLanguage: (lang: 'ar' | 'fr' | 'en') => void;
  setSoundEnabled: (enabled: boolean) => void;
  setVibrationEnabled: (enabled: boolean) => void;
  setAutoAccept: (enabled: boolean) => void;
  setMaxDistance: (km: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      language: 'ar',
      soundEnabled: true,
      vibrationEnabled: true,
      autoAcceptRides: false,
      maxDistance: 5,

      setLanguage: (language) => set({ language }),
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setVibrationEnabled: (vibrationEnabled) => set({ vibrationEnabled }),
      setAutoAccept: (autoAcceptRides) => set({ autoAcceptRides }),
      setMaxDistance: (maxDistance) => set({ maxDistance }),
    }),
    {
      name: 'khattaf-driver-settings',
      storage: createJSONStorage(() => secureStorage),
    }
  )
);
