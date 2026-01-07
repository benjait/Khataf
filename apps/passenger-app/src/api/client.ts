import axios, { AxiosError, AxiosInstance } from 'axios';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api/v1';
const WS_URL = process.env.EXPO_PUBLIC_WS_URL || 'http://localhost:3000';

// Create axios instance
export const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response.data,
  (error: AxiosError<{ error: { code: string; message: string; messageAr?: string } }>) => {
    if (error.response?.status === 401) {
      // Token expired, logout
      useAuthStore.getState().logout();
    }

    const errorData = error.response?.data?.error || {
      code: 'NETWORK_ERROR',
      message: 'Network error',
      messageAr: 'مشكل فالإنترنت',
    };

    return Promise.reject(errorData);
  }
);

// Socket.IO client
let socket: Socket | null = null;

export const getSocket = (): Socket => {
  if (!socket) {
    const token = useAuthStore.getState().token;

    socket = io(WS_URL, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socket.on('connect', () => {
      console.log('Socket connected');
    });

    socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
    });

    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  }

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

// API Methods
export const authAPI = {
  requestOTP: (phone: string) =>
    api.post('/auth/request-otp', { phone }),

  verifyOTP: (phone: string, code: string, deviceInfo?: any) =>
    api.post('/auth/verify-otp', { phone, code, ...deviceInfo }),

  register: (data: {
    firstName: string;
    lastName: string;
    email?: string;
    gender?: string;
    preferredLanguage?: string;
  }) => api.post('/auth/register', data),

  getMe: () => api.get('/auth/me'),

  updateProfile: (data: any) => api.patch('/auth/profile', data),

  logout: () => api.post('/auth/logout'),
};

export const rideAPI = {
  getEstimate: (data: {
    pickupLatitude: number;
    pickupLongitude: number;
    dropoffLatitude: number;
    dropoffLongitude: number;
    type?: string;
    passengers?: number;
  }) => api.post('/rides/estimate', data),

  requestRide: (data: {
    type?: string;
    pickupAddress: string;
    pickupLatitude: number;
    pickupLongitude: number;
    dropoffAddress: string;
    dropoffLatitude: number;
    dropoffLongitude: number;
    passengers?: number;
    hasLuggage?: boolean;
    preferWomenDriver?: boolean;
    preferredPayment?: string;
    passengerOffer?: number;
  }) => api.post('/rides/request', data),

  getRequest: (id: string) => api.get(`/rides/request/${id}`),

  cancelRequest: (id: string, reason: string) =>
    api.post(`/rides/request/${id}/cancel`, { reason }),

  acceptOffer: (requestId: string, offerId: string) =>
    api.post(`/rides/request/${requestId}/accept-offer/${offerId}`),

  getActiveRide: () => api.get('/rides/active'),

  getHistory: (page: number = 1, limit: number = 20) =>
    api.get('/rides/history', { params: { page, limit } }),

  rateRide: (rideId: string, rating: number, review?: string) =>
    api.post(`/rides/${rideId}/rate`, { rating, review }),
};

export const passengerAPI = {
  getProfile: () => api.get('/passenger/profile'),

  updatePreferences: (data: {
    preferWomenDrivers?: boolean;
    preferredPayment?: string;
  }) => api.patch('/passenger/preferences', data),

  addPlace: (data: {
    name: string;
    address: string;
    latitude: number;
    longitude: number;
    icon?: string;
  }) => api.post('/passenger/places', data),

  deletePlace: (id: string) => api.delete(`/passenger/places/${id}`),

  addEmergencyContact: (data: {
    name: string;
    phone: string;
    relation: string;
  }) => api.post('/passenger/emergency-contacts', data),

  deleteEmergencyContact: (id: string) =>
    api.delete(`/passenger/emergency-contacts/${id}`),

  getStats: () => api.get('/passenger/stats'),
};

export const pricingAPI = {
  getCities: () => api.get('/pricing/cities'),

  getIntercityRoutes: () => api.get('/pricing/intercity-routes'),

  getIntercityPrice: (from: string, to: string, passengers: number) =>
    api.get('/pricing/intercity', { params: { from, to, passengers } }),

  validatePromo: (code: string, amount: number, city?: string) =>
    api.post('/pricing/promo/validate', { code, amount, city }),

  getPromos: () => api.get('/pricing/promos'),

  getPricingInfo: () => api.get('/pricing/info'),
};
