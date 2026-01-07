# Khataf Implementation Guide
## Development Guidelines & Technical Specifications

---

## 📋 Table of Contents

1. [Technology Stack](#technology-stack)
2. [Project Structure](#project-structure)
3. [Development Setup](#development-setup)
4. [Design Token Implementation](#design-token-implementation)
5. [Component Development](#component-development)
6. [State Management](#state-management)
7. [API Integration](#api-integration)
8. [Maps & Geolocation](#maps--geolocation)
9. [Real-Time Features](#real-time-features)
10. [Payment Integration](#payment-integration)
11. [Testing Strategy](#testing-strategy)
12. [Performance Optimization](#performance-optimization)
13. [Security Best Practices](#security-best-practices)
14. [Deployment](#deployment)
15. [Monitoring & Analytics](#monitoring--analytics)

---

## 🛠️ Technology Stack

### Mobile Apps (React Native)

```json
{
  "framework": "React Native 0.72+",
  "navigation": "React Navigation 6",
  "state": "Redux Toolkit + RTK Query",
  "maps": "react-native-maps",
  "location": "@react-native-community/geolocation",
  "push": "react-native-firebase",
  "payments": "Stripe React Native SDK",
  "websockets": "Socket.IO Client",
  "ui": "React Native Paper (customized)",
  "animations": "React Native Reanimated 3"
}
```

### Web App (React)

```json
{
  "framework": "React 18 + Vite",
  "routing": "React Router 6",
  "state": "Redux Toolkit + RTK Query",
  "ui": "Tailwind CSS + Headless UI",
  "maps": "Google Maps JavaScript API",
  "charts": "Recharts",
  "forms": "React Hook Form + Zod",
  "dates": "date-fns",
  "http": "Axios",
  "websockets": "Socket.IO Client"
}
```

### Backend

```json
{
  "runtime": "Node.js 18+ / Bun",
  "framework": "NestJS / Fastify",
  "database": "PostgreSQL + PostGIS",
  "cache": "Redis",
  "search": "Elasticsearch",
  "messaging": "RabbitMQ / Kafka",
  "realtime": "Socket.IO",
  "storage": "AWS S3 / MinIO",
  "auth": "JWT + Refresh Tokens"
}
```

### Infrastructure

```json
{
  "hosting": "AWS / GCP / Azure",
  "cdn": "CloudFront / Cloudflare",
  "containers": "Docker + Kubernetes",
  "ci-cd": "GitHub Actions / GitLab CI",
  "monitoring": "Datadog / New Relic",
  "logging": "ELK Stack",
  "analytics": "Mixpanel + Google Analytics"
}
```

---

## 📁 Project Structure

### Mobile App Structure

```
khataf-mobile/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── buttons/
│   │   ├── inputs/
│   │   ├── cards/
│   │   └── feedback/
│   ├── screens/             # Screen components
│   │   ├── auth/
│   │   ├── rider/
│   │   └── driver/
│   ├── navigation/          # Navigation configuration
│   ├── store/               # Redux store
│   │   ├── slices/
│   │   └── api/
│   ├── services/            # API & services
│   │   ├── api.ts
│   │   ├── location.ts
│   │   ├── maps.ts
│   │   └── notifications.ts
│   ├── hooks/               # Custom hooks
│   ├── utils/               # Utility functions
│   ├── constants/           # Constants & config
│   ├── types/               # TypeScript types
│   ├── theme/               # Design tokens
│   │   ├── colors.ts
│   │   ├── typography.ts
│   │   ├── spacing.ts
│   │   └── shadows.ts
│   └── assets/              # Images, fonts, etc.
├── android/
├── ios/
└── package.json
```

### Web App Structure

```
khataf-web/
├── src/
│   ├── components/          # Reusable components
│   ├── pages/               # Page components
│   │   ├── public/          # Landing, marketing
│   │   ├── rider/
│   │   ├── driver/
│   │   └── admin/
│   ├── layouts/             # Layout components
│   ├── features/            # Feature-based modules
│   │   ├── booking/
│   │   ├── trips/
│   │   └── payments/
│   ├── store/               # State management
│   ├── api/                 # API clients
│   ├── hooks/               # Custom hooks
│   ├── utils/               # Utilities
│   ├── lib/                 # Third-party configs
│   ├── types/               # TypeScript definitions
│   ├── styles/              # Global styles
│   │   ├── globals.css
│   │   └── theme.css
│   └── assets/
└── package.json
```

### Backend Structure

```
khataf-backend/
├── src/
│   ├── modules/             # Feature modules
│   │   ├── auth/
│   │   ├── users/
│   │   ├── drivers/
│   │   ├── trips/
│   │   ├── payments/
│   │   ├── notifications/
│   │   └── admin/
│   ├── common/              # Shared resources
│   │   ├── decorators/
│   │   ├── filters/
│   │   ├── guards/
│   │   ├── interceptors/
│   │   └── pipes/
│   ├── config/              # Configuration
│   ├── database/            # Database related
│   │   ├── migrations/
│   │   ├── seeds/
│   │   └── entities/
│   ├── gateways/            # WebSocket gateways
│   ├── services/            # External services
│   │   ├── maps.service.ts
│   │   ├── payment.service.ts
│   │   └── sms.service.ts
│   └── utils/
├── test/
└── package.json
```

---

## 🚀 Development Setup

### Prerequisites

```bash
# Required
- Node.js 18+
- npm or yarn or pnpm
- Git

# Mobile Development
- Xcode (macOS, for iOS)
- Android Studio (for Android)
- CocoaPods

# Backend
- PostgreSQL 15+
- Redis 7+
- Docker (recommended)
```

### Installation

**Mobile App**:
```bash
# Clone repository
git clone https://github.com/your-org/khataf-mobile.git
cd khataf-mobile

# Install dependencies
npm install

# iOS setup
cd ios && pod install && cd ..

# Environment setup
cp .env.example .env
# Edit .env with your API keys

# Run iOS
npm run ios

# Run Android
npm run android
```

**Web App**:
```bash
# Clone repository
git clone https://github.com/your-org/khataf-web.git
cd khataf-web

# Install dependencies
npm install

# Environment setup
cp .env.example .env

# Development server
npm run dev

# Build for production
npm run build
```

**Backend**:
```bash
# Clone repository
git clone https://github.com/your-org/khataf-backend.git
cd khataf-backend

# Install dependencies
npm install

# Setup database
docker-compose up -d postgres redis

# Run migrations
npm run migration:run

# Seed database
npm run seed

# Development server
npm run start:dev
```

---

## 🎨 Design Token Implementation

### CSS Variables (Web)

**theme.css**:
```css
:root {
  /* Colors */
  --khataf-primary: #6C5CE7;
  --khataf-primary-dark: #5443C4;
  --khataf-primary-light: #A29BFE;
  --khataf-primary-pale: #E8E6FC;

  --khataf-secondary: #00D2A0;
  --khataf-secondary-dark: #00B388;

  /* Typography */
  --font-primary: 'Inter', sans-serif;
  --text-body: 16px;
  --weight-semibold: 600;

  /* Spacing */
  --space-md: 16px;
  --space-lg: 24px;

  /* Shadows */
  --shadow-md: 0 4px 8px rgba(10, 14, 39, 0.12);

  /* Radius */
  --radius-md: 8px;
  --radius-lg: 12px;

  /* Transitions */
  --transition-all: all 300ms ease-in-out;
}

/* Dark mode */
[data-theme="dark"] {
  --khataf-primary: #A29BFE;
  /* ... override colors for dark mode */
}
```

### React Native Theme

**theme/index.ts**:
```typescript
export const theme = {
  colors: {
    primary: '#6C5CE7',
    primaryDark: '#5443C4',
    primaryLight: '#A29BFE',
    primaryPale: '#E8E6FC',

    secondary: '#00D2A0',
    secondaryDark: '#00B388',

    // Grays
    gray50: '#F8F9FA',
    gray100: '#F1F3F5',
    // ... more grays

    // Semantic
    success: '#00D2A0',
    warning: '#FFD93D',
    error: '#FF6B6B',
    info: '#4F8EF7',

    // Text
    text: '#212529',
    textSecondary: '#6C757D',
    textDisabled: '#ADB5BD',

    // Backgrounds
    background: '#FFFFFF',
    surface: '#F8F9FA',
    border: '#DEE2E6',
  },

  typography: {
    fontFamily: {
      primary: 'Inter',
      secondary: 'Poppins',
      mono: 'JetBrains Mono',
    },
    fontSize: {
      display: 56,
      h1: 40,
      h2: 32,
      h3: 24,
      h4: 20,
      h5: 16,
      body: 16,
      bodySmall: 14,
      caption: 12,
      tiny: 10,
    },
    fontWeight: {
      light: '300',
      regular: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
      extrabold: '800',
    },
    lineHeight: {
      tight: 1.2,
      normal: 1.5,
      relaxed: 1.75,
    },
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    '2xl': 48,
    '3xl': 64,
    '4xl': 96,
  },

  shadows: {
    sm: {
      shadowColor: '#0A0E27',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 2,
    },
    md: {
      shadowColor: '#0A0E27',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.12,
      shadowRadius: 8,
      elevation: 4,
    },
    // ... more shadows
  },

  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    '2xl': 24,
    full: 9999,
  },

  animation: {
    duration: {
      instant: 100,
      fast: 200,
      normal: 300,
      slow: 400,
      slower: 600,
    },
  },
};

export type Theme = typeof theme;
```

### Using Theme

**React Native**:
```typescript
import { StyleSheet } from 'react-native';
import { theme } from '../theme';

const styles = StyleSheet.create({
  button: {
    backgroundColor: theme.colors.primary,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
  },
  text: {
    fontSize: theme.typography.fontSize.body,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
  },
});
```

**React (Web)**:
```tsx
import { cn } from '@/utils/cn';

export const Button = ({ children, className }) => {
  return (
    <button
      className={cn(
        'bg-khataf-primary text-white',
        'px-6 py-3.5 rounded-lg',
        'font-semibold text-base',
        'shadow-primary hover:shadow-lg',
        'transition-all duration-300',
        'hover:-translate-y-0.5',
        className
      )}
    >
      {children}
    </button>
  );
};
```

---

## 🧩 Component Development

### Component Best Practices

1. **Single Responsibility**: Each component should do one thing well
2. **Composition Over Inheritance**: Build complex UIs from simple components
3. **Props Interface**: Always define TypeScript interfaces for props
4. **Default Props**: Provide sensible defaults
5. **Error Boundaries**: Wrap components in error boundaries
6. **Accessibility**: Include ARIA labels and keyboard navigation
7. **Documentation**: Add JSDoc comments for props

### Component Template (React Native)

```typescript
import React from 'react';
import { StyleSheet, TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { theme } from '@/theme';

interface ButtonProps {
  /** Button text */
  children: React.ReactNode;
  /** Button variant */
  variant?: 'primary' | 'secondary' | 'outline';
  /** Button size */
  size?: 'sm' | 'md' | 'lg';
  /** Full width button */
  fullWidth?: boolean;
  /** Loading state */
  loading?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Click handler */
  onPress?: () => void;
  /** Test ID for testing */
  testID?: string;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  disabled = false,
  onPress,
  testID,
}) => {
  const buttonStyles = [
    styles.button,
    styles[variant],
    styles[size],
    fullWidth && styles.fullWidth,
    (disabled || loading) && styles.disabled,
  ];

  const textStyles = [
    styles.text,
    styles[`${variant}Text`],
    styles[`${size}Text`],
  ];

  return (
    <TouchableOpacity
      style={buttonStyles}
      onPress={onPress}
      disabled={disabled || loading}
      testID={testID}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={theme.colors.white} />
      ) : (
        <Text style={textStyles}>{children}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.md,
  },
  primary: {
    backgroundColor: theme.colors.primary,
  },
  secondary: {
    backgroundColor: theme.colors.white,
    borderWidth: 2,
    borderColor: theme.colors.primary,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: theme.colors.gray300,
  },
  sm: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  md: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
  },
  lg: {
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: 18,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontFamily: theme.typography.fontFamily.primary,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  primaryText: {
    color: theme.colors.white,
  },
  secondaryText: {
    color: theme.colors.primary,
  },
  outlineText: {
    color: theme.colors.gray700,
  },
  smText: {
    fontSize: theme.typography.fontSize.bodySmall,
  },
  mdText: {
    fontSize: theme.typography.fontSize.body,
  },
  lgText: {
    fontSize: theme.typography.fontSize.h5,
  },
});
```

### Component Template (React Web)

```typescript
import React from 'react';
import { cn } from '@/utils/cn';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Button variant */
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  /** Button size */
  size?: 'sm' | 'md' | 'lg';
  /** Full width */
  fullWidth?: boolean;
  /** Loading state */
  loading?: boolean;
  /** Icon (left) */
  icon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className,
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      loading = false,
      disabled = false,
      icon,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        className={cn(
          // Base styles
          'inline-flex items-center justify-center gap-2',
          'font-semibold rounded-lg',
          'transition-all duration-300',
          'focus:outline-none focus:ring-2 focus:ring-offset-2',
          'disabled:opacity-50 disabled:cursor-not-allowed',

          // Variants
          variant === 'primary' && [
            'bg-khataf-primary text-white',
            'hover:bg-khataf-primary-dark',
            'hover:-translate-y-0.5',
            'shadow-primary hover:shadow-lg',
            'focus:ring-khataf-primary',
          ],
          variant === 'secondary' && [
            'bg-white text-khataf-primary',
            'border-2 border-khataf-primary',
            'hover:bg-khataf-primary-pale',
            'focus:ring-khataf-primary',
          ],
          variant === 'outline' && [
            'bg-transparent text-gray-700',
            'border-2 border-gray-300',
            'hover:bg-gray-50 hover:border-gray-500',
            'focus:ring-gray-500',
          ],
          variant === 'ghost' && [
            'bg-transparent text-khataf-primary',
            'hover:bg-khataf-primary-pale',
            'focus:ring-khataf-primary',
          ],

          // Sizes
          size === 'sm' && 'px-4 py-2 text-sm',
          size === 'md' && 'px-6 py-3.5 text-base',
          size === 'lg' && 'px-8 py-4 text-lg',

          // Full width
          fullWidth && 'w-full',

          className
        )}
        disabled={disabled || loading}
        {...props}
      >
        {loading && <Loader2 className="animate-spin" size={20} />}
        {!loading && icon}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
```

---

## 🗄️ State Management

### Redux Store Setup

**store/index.ts**:
```typescript
import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import authReducer from './slices/authSlice';
import bookingReducer from './slices/bookingSlice';
import { api } from './api';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    booking: bookingReducer,
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(api.middleware),
});

setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

### RTK Query API

**store/api/index.ts**:
```typescript
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../index';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.REACT_APP_API_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['User', 'Trip', 'Driver'],
  endpoints: (builder) => ({
    // Trips
    getTrips: builder.query<Trip[], void>({
      query: () => '/trips',
      providesTags: ['Trip'],
    }),

    getTrip: builder.query<Trip, string>({
      query: (id) => `/trips/${id}`,
      providesTags: (result, error, id) => [{ type: 'Trip', id }],
    }),

    createTrip: builder.mutation<Trip, CreateTripDto>({
      query: (body) => ({
        url: '/trips',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Trip'],
    }),

    cancelTrip: builder.mutation<void, string>({
      query: (id) => ({
        url: `/trips/${id}/cancel`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, id) => [{ type: 'Trip', id }],
    }),
  }),
});

export const {
  useGetTripsQuery,
  useGetTripQuery,
  useCreateTripMutation,
  useCancelTripMutation,
} = api;
```

### Slice Example

**store/slices/bookingSlice.ts**:
```typescript
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

interface BookingState {
  pickup: Location | null;
  dropoff: Location | null;
  selectedRideType: string | null;
  paymentMethod: string | null;
  scheduledTime: Date | null;
}

const initialState: BookingState = {
  pickup: null,
  dropoff: null,
  selectedRideType: null,
  paymentMethod: null,
  scheduledTime: null,
};

export const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    setPickupLocation: (state, action: PayloadAction<Location>) => {
      state.pickup = action.payload;
    },
    setDropoffLocation: (state, action: PayloadAction<Location>) => {
      state.dropoff = action.payload;
    },
    setRideType: (state, action: PayloadAction<string>) => {
      state.selectedRideType = action.payload;
    },
    setPaymentMethod: (state, action: PayloadAction<string>) => {
      state.paymentMethod = action.payload;
    },
    setScheduledTime: (state, action: PayloadAction<Date | null>) => {
      state.scheduledTime = action.payload;
    },
    resetBooking: () => initialState,
  },
});

export const {
  setPickupLocation,
  setDropoffLocation,
  setRideType,
  setPaymentMethod,
  setScheduledTime,
  resetBooking,
} = bookingSlice.actions;

export default bookingSlice.reducer;
```

---

## 🗺️ Maps & Geolocation

### Google Maps Integration (Web)

**components/Map.tsx**:
```typescript
import { GoogleMap, useLoadScript, Marker, DirectionsRenderer } from '@react-google-maps/api';
import { useState, useCallback, useEffect } from 'react';

interface MapProps {
  pickup?: Location;
  dropoff?: Location;
  onLocationSelect?: (location: Location) => void;
}

export const Map: React.FC<MapProps> = ({ pickup, dropoff, onLocationSelect }) => {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY!,
    libraries: ['places'],
  });

  const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null);

  const mapOptions: google.maps.MapOptions = {
    mapTypeControl: false,
    fullscreenControl: false,
    streetViewControl: false,
    styles: customMapStyles, // Your custom map styling
  };

  // Calculate route when both locations are set
  useEffect(() => {
    if (pickup && dropoff && isLoaded) {
      const directionsService = new google.maps.DirectionsService();

      directionsService.route(
        {
          origin: { lat: pickup.latitude, lng: pickup.longitude },
          destination: { lat: dropoff.latitude, lng: dropoff.longitude },
          travelMode: google.maps.TravelMode.DRIVING,
        },
        (result, status) => {
          if (status === 'OK' && result) {
            setDirections(result);
          }
        }
      );
    }
  }, [pickup, dropoff, isLoaded]);

  const onMapClick = useCallback(
    (event: google.maps.MapMouseEvent) => {
      if (event.latLng && onLocationSelect) {
        onLocationSelect({
          latitude: event.latLng.lat(),
          longitude: event.latLng.lng(),
        });
      }
    },
    [onLocationSelect]
  );

  if (!isLoaded) return <div>Loading map...</div>;

  return (
    <GoogleMap
      mapContainerStyle={{ width: '100%', height: '100%' }}
      center={pickup || { lat: 25.2048, lng: 55.2708 }} // Default: Dubai
      zoom={14}
      options={mapOptions}
      onClick={onMapClick}
    >
      {pickup && (
        <Marker
          position={{ lat: pickup.latitude, lng: pickup.longitude }}
          icon={{
            url: '/markers/pickup.png',
            scaledSize: new google.maps.Size(40, 40),
          }}
        />
      )}

      {dropoff && (
        <Marker
          position={{ lat: dropoff.latitude, lng: dropoff.longitude }}
          icon={{
            url: '/markers/dropoff.png',
            scaledSize: new google.maps.Size(40, 40),
          }}
        />
      )}

      {directions && (
        <DirectionsRenderer
          directions={directions}
          options={{
            polylineOptions: {
              strokeColor: '#6C5CE7',
              strokeWeight: 5,
            },
            suppressMarkers: true,
          }}
        />
      )}
    </GoogleMap>
  );
};
```

### React Native Maps

**components/Map.tsx**:
```typescript
import React, { useRef, useEffect } from 'react';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { StyleSheet } from 'react-native';
import { mapStyles } from '@/constants/mapStyles';

interface MapProps {
  pickup?: Location;
  dropoff?: Location;
  driverLocation?: Location;
  route?: Coordinate[];
}

export const Map: React.FC<MapProps> = ({
  pickup,
  dropoff,
  driverLocation,
  route,
}) => {
  const mapRef = useRef<MapView>(null);

  // Fit map to show all markers
  useEffect(() => {
    if (mapRef.current && pickup && dropoff) {
      mapRef.current.fitToCoordinates([pickup, dropoff], {
        edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
        animated: true,
      });
    }
  }, [pickup, dropoff]);

  return (
    <MapView
      ref={mapRef}
      style={styles.map}
      provider={PROVIDER_GOOGLE}
      customMapStyle={mapStyles}
      initialRegion={{
        latitude: 25.2048,
        longitude: 55.2708,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      }}
    >
      {pickup && (
        <Marker
          coordinate={pickup}
          title="Pickup"
          image={require('@/assets/markers/pickup.png')}
        />
      )}

      {dropoff && (
        <Marker
          coordinate={dropoff}
          title="Dropoff"
          image={require('@/assets/markers/dropoff.png')}
        />
      )}

      {driverLocation && (
        <Marker
          coordinate={driverLocation}
          title="Driver"
          image={require('@/assets/markers/car.png')}
          rotation={driverLocation.heading}
        />
      )}

      {route && route.length > 0 && (
        <Polyline
          coordinates={route}
          strokeColor="#6C5CE7"
          strokeWidth={5}
          lineCap="round"
          lineJoin="round"
        />
      )}
    </MapView>
  );
};

const styles = StyleSheet.create({
  map: {
    ...StyleSheet.absoluteFillObject,
  },
});
```

---

## ⚡ Real-Time Features

### Socket.IO Integration

**services/socket.ts**:
```typescript
import { io, Socket } from 'socket.io-client';
import { store } from '@/store';

class SocketService {
  private socket: Socket | null = null;

  connect(token: string) {
    this.socket = io(process.env.REACT_APP_WS_URL!, {
      auth: { token },
      transports: ['websocket'],
    });

    this.socket.on('connect', () => {
      console.log('Connected to WebSocket');
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from WebSocket');
    });

    // Handle events
    this.socket.on('trip:updated', this.handleTripUpdate);
    this.socket.on('driver:locationUpdate', this.handleDriverLocationUpdate);
    this.socket.on('notification', this.handleNotification);
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  // Emit events
  joinTripRoom(tripId: string) {
    this.socket?.emit('trip:join', tripId);
  }

  leaveTripRoom(tripId: string) {
    this.socket?.emit('trip:leave', tripId);
  }

  updateDriverLocation(location: Location) {
    this.socket?.emit('driver:updateLocation', location);
  }

  // Event handlers
  private handleTripUpdate = (data: any) => {
    // Dispatch to Redux store
    store.dispatch(/* update trip */);
  };

  private handleDriverLocationUpdate = (data: { driverId: string; location: Location }) => {
    // Update driver location in store
    store.dispatch(/* update driver location */);
  };

  private handleNotification = (notification: Notification) => {
    // Show notification
    // Update notification state
  };
}

export const socketService = new SocketService();
```

---

## 💳 Payment Integration

### Stripe Integration

**services/payment.ts**:
```typescript
import { loadStripe } from '@stripe/stripe-js';
import { api } from '@/store/api';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLIC_KEY!);

export const paymentService = {
  async createPaymentIntent(amount: number, currency: string = 'usd') {
    const response = await api.endpoints.createPaymentIntent.initiate({
      amount,
      currency,
    });
    return response.data;
  },

  async confirmPayment(paymentIntentId: string) {
    const stripe = await stripePromise;
    if (!stripe) throw new Error('Stripe not loaded');

    const result = await stripe.confirmCardPayment(paymentIntentId);
    return result;
  },

  async addPaymentMethod(cardElement: any) {
    const stripe = await stripePromise;
    if (!stripe) throw new Error('Stripe not loaded');

    const { error, paymentMethod } = await stripe.createPaymentMethod({
      type: 'card',
      card: cardElement,
    });

    if (error) throw error;
    return paymentMethod;
  },
};
```

---

## 🧪 Testing Strategy

### Unit Tests (Jest + React Testing Library)

**Button.test.tsx**:
```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  it('renders button with text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Click me</Button>);

    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('shows loading state', () => {
    render(<Button loading>Click me</Button>);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('disables button when disabled prop is true', () => {
    render(<Button disabled>Click me</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});
```

### E2E Tests (Cypress / Playwright)

**e2e/booking.spec.ts**:
```typescript
describe('Ride Booking Flow', () => {
  beforeEach(() => {
    cy.login(); // Custom command
    cy.visit('/');
  });

  it('should book a ride successfully', () => {
    // Enter pickup location
    cy.get('[data-testid="pickup-input"]').type('Downtown Square');
    cy.get('[data-testid="location-suggestion"]').first().click();

    // Enter dropoff location
    cy.get('[data-testid="dropoff-input"]').type('Dubai Mall');
    cy.get('[data-testid="location-suggestion"]').first().click();

    // Select ride type
    cy.get('[data-testid="ride-type-economy"]').click();

    // Request ride
    cy.get('[data-testid="request-ride-button"]').click();

    // Verify confirmation
    cy.contains('Finding driver').should('be.visible');
    cy.contains('Driver matched', { timeout: 10000 }).should('be.visible');
  });
});
```

---

## 🚀 Performance Optimization

### Code Splitting

```typescript
// Lazy load routes
const HomePage = lazy(() => import('./pages/Home'));
const BookingPage = lazy(() => import('./pages/Booking'));
const TripsPage = lazy(() => import('./pages/Trips'));

<Suspense fallback={<LoadingScreen />}>
  <Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/book" element={<BookingPage />} />
    <Route path="/trips" element={<TripsPage />} />
  </Routes>
</Suspense>
```

### Image Optimization

```typescript
// Use optimized images
import { OptimizedImage } from '@/components/OptimizedImage';

<OptimizedImage
  src="/images/hero.jpg"
  alt="Hero image"
  width={800}
  height={600}
  loading="lazy"
/>
```

### Memoization

```typescript
import { memo, useMemo, useCallback } from 'react';

export const TripCard = memo(({ trip }) => {
  const formattedDate = useMemo(
    () => formatDate(trip.createdAt),
    [trip.createdAt]
  );

  const handleClick = useCallback(() => {
    // Handle click
  }, []);

  return (
    <div onClick={handleClick}>
      {/* Card content */}
    </div>
  );
});
```

---

## 🔒 Security Best Practices

### Authentication

```typescript
// Store tokens securely
import * as SecureStore from 'expo-secure-store';

export const authService = {
  async storeToken(token: string) {
    await SecureStore.setItemAsync('authToken', token);
  },

  async getToken(): Promise<string | null> {
    return await SecureStore.getItemAsync('authToken');
  },

  async removeToken() {
    await SecureStore.deleteItemAsync('authToken');
  },
};
```

### Input Validation

```typescript
import { z } from 'zod';

const bookingSchema = z.object({
  pickup: z.object({
    latitude: z.number(),
    longitude: z.number(),
  }),
  dropoff: z.object({
    latitude: z.number(),
    longitude: z.number(),
  }),
  rideType: z.enum(['economy', 'comfort', 'premium']),
});

// Validate before sending to API
const validated = bookingSchema.parse(formData);
```

---

## 📊 Monitoring & Analytics

### Error Tracking (Sentry)

```typescript
import * as Sentry from '@sentry/react-native';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.ENVIRONMENT,
  tracesSampleRate: 1.0,
});

// Capture errors
try {
  // Code that might fail
} catch (error) {
  Sentry.captureException(error);
}
```

### Analytics (Mixpanel)

```typescript
import mixpanel from 'mixpanel-browser';

mixpanel.init(process.env.MIXPANEL_TOKEN);

// Track events
export const analytics = {
  trackEvent(eventName: string, properties?: Record<string, any>) {
    mixpanel.track(eventName, properties);
  },

  identifyUser(userId: string, traits?: Record<string, any>) {
    mixpanel.identify(userId);
    if (traits) mixpanel.people.set(traits);
  },
};

// Usage
analytics.trackEvent('Ride Booked', {
  rideType: 'economy',
  price: 13.20,
  distance: 5.3,
});
```

---

*This implementation guide provides the technical foundation for building a production-ready rideshare platform. Always follow best practices and keep security, performance, and user experience as top priorities.*
