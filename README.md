# خطاف (Khattaf) - Moroccan Ride-Hailing Platform

<div align="center">
  <h1>🚕 خطاف</h1>
  <p><strong>توصل بالسلامة - Arrive Safely</strong></p>
  <p>A unique ride-hailing platform built specifically for the Moroccan market</p>
</div>

---

## 🇲🇦 Overview

Khattaf (خطاف - meaning "Hook" in Arabic, symbolizing quick pickup) is a ride-hailing platform designed to address the unique challenges of Morocco's transportation market. With only 18% of Moroccans currently using ride-sharing apps despite 97% satisfaction rates, there's a massive untapped opportunity.

### Key Differentiators

| Feature | InDrive (Current Leader) | Khattaf |
|---------|--------------------------|---------|
| Legal Status | Unlicensed | Partners with licensed taxis |
| GPS Tracking | ❌ No real tracking | ✅ Full real-time tracking |
| Rating System | Easily faked | ✅ Verified ratings |
| Payment | Cash only | ✅ Cash, CashPlus, Inwi Money, Cards |
| Safety | Basic | ✅ SOS, Women drivers, Trip sharing |
| Language | Generic Arabic | ✅ Darija (Moroccan Arabic) + French + English |
| Women Safety | None | ✅ Preferred women drivers option |

---

## 📱 Apps

### Passenger App (`apps/passenger-app`)
- React Native / Expo
- Full Darija, French, English support
- Real-time driver tracking
- Multiple payment methods
- Safety features (SOS, trip sharing)
- Saved places & ride history

### Driver App (`apps/driver-app`)
- React Native / Expo
- Background location tracking
- Ride request notifications
- Earnings dashboard
- Accept/negotiate pricing

### Backend API (`apps/api`)
- Node.js + Express + TypeScript
- Socket.IO for real-time
- PostgreSQL + Prisma ORM
- Redis for caching
- JWT authentication

---

## 🏗️ Project Structure

```
Khataf/
├── apps/
│   ├── api/                    # Backend API
│   │   ├── src/
│   │   │   ├── config/         # Configuration
│   │   │   ├── db/             # Database client
│   │   │   ├── middleware/     # Auth, error handling
│   │   │   ├── routes/         # API endpoints
│   │   │   ├── services/       # Business logic
│   │   │   ├── socket/         # Real-time handlers
│   │   │   └── utils/          # Utilities
│   │   └── prisma/             # Database schema
│   │
│   ├── passenger-app/          # Passenger mobile app
│   │   ├── app/                # Expo Router pages
│   │   └── src/
│   │       ├── api/            # API client
│   │       ├── i18n/           # Translations (ar, fr, en)
│   │       ├── store/          # Zustand state
│   │       └── theme/          # Colors, typography
│   │
│   └── driver-app/             # Driver mobile app
│       ├── app/                # Expo Router pages
│       └── src/
│           ├── api/            # API client
│           └── store/          # Zustand state
│
├── packages/                   # Shared packages (future)
├── MARKET_RESEARCH.md          # Detailed market analysis
└── README.md
```

---

## 🎯 Unique Features

### 1. Legal-First Approach
Partners with licensed petit taxis and grand taxis, ensuring regulatory compliance and sustainability.

### 2. True Moroccan Experience
- Full **Darija** (Moroccan Arabic) interface
- City-specific branding matching taxi colors:
  - 🔴 Casablanca (Red)
  - 🟡 Marrakech (Yellow)
  - 🔵 Rabat (Blue)
  - 🟢 Tangier (Green)
  - 🟤 Fes (Brown)
  - 🟠 Agadir (Orange)

### 3. "Amana" (أمانة) Safety System
- Real-time GPS tracking shared with family
- SOS emergency button
- "Women-preferred drivers" option
- Trip recording option
- Route deviation alerts

### 4. Hybrid Payment "Flouss" System
- Cash (still king in Morocco)
- **CashPlus** integration
- **Inwi Money** integration
- Card payments (Stripe)
- In-app wallet

### 5. Smart Pricing "Thaman Dial Bessa7"
- AI-suggested fair prices
- Transparent price ranges
- Peak/night surcharge visibility
- No haggling stress

### 6. Full Morocco Coverage
- **Petit Taxi**: City rides
- **Grand Taxi**: Intercity (Casablanca ↔ Rabat, etc.)
- **Airport Transfers**: CMN, RAK, TNG, AGA

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 15+
- Redis
- Expo CLI

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/Khataf.git
cd Khataf

# Install dependencies
npm install

# Set up environment variables
cp apps/api/.env.example apps/api/.env

# Run database migrations
npm run db:migrate -w @khattaf/api

# Start the API
npm run dev:api

# Start the passenger app
npm run dev:passenger

# Start the driver app
npm run dev:driver
```

### Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/khattaf

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-secret-key

# SMS (Twilio)
TWILIO_ACCOUNT_SID=xxx
TWILIO_AUTH_TOKEN=xxx
TWILIO_PHONE_NUMBER=+1234567890

# Payment - CashPlus
CASHPLUS_API_KEY=xxx
CASHPLUS_MERCHANT_ID=xxx

# Payment - Inwi Money
INWI_MONEY_API_KEY=xxx

# Payment - Stripe (for cards)
STRIPE_SECRET_KEY=xxx
```

---

## 📊 Market Opportunity

| Metric | Value |
|--------|-------|
| Morocco Population | 38.3 million |
| Internet Penetration | 92.2% (#1 in Africa) |
| Mobile Connections | 51+ million |
| Current Ride-Hailing Users | Only 18% |
| User Satisfaction | 97% |
| Market Size (2025) | $75+ million |
| Expected Users (2030) | 5+ million |

### Why Now?
- 🏆 **2025 Africa Cup of Nations** - Morocco hosting
- ⚽ **2030 FIFA World Cup** - Morocco co-hosting
- 📱 Government actively seeking regulated solutions
- 💰 InDrive has 96% share but is unlicensed

---

## 🔒 Safety Features

### For Passengers
- Real-time ride tracking
- Share trip with contacts
- SOS emergency button
- Verified driver profiles
- Prefer women drivers option
- Trip recording

### For Drivers
- Passenger ratings
- Trip history
- Incident reporting
- Insurance integration

---

## 💳 Payment Integration

### CashPlus
Morocco's leading fintech with 0 DH account fees and widespread acceptance.

### Inwi Money
Inwi telecom's mobile money with 500,000+ users.

### Cash
Still preferred by most Moroccans - fully supported.

---

## 🌐 Localization

Full support for:
- **الدارجة** (Darija/Moroccan Arabic) - Primary
- **Français** (French)
- **English**

RTL support for Arabic interface.

---

## 📈 Roadmap

### Phase 1: Casablanca (Q1)
- Launch with 500+ licensed taxis
- Focus on business travelers

### Phase 2: Marrakech (Q2)
- Tourist hub expansion
- Airport transfers

### Phase 3: Rabat + Tangier (Q3)
- Government city
- Gateway to Europe

### Phase 4: National (Q4)
- Fes, Agadir, Meknes, Oujda
- Intercity grand taxi network

---

## 🤝 Contributing

We welcome contributions! Please see our Contributing Guide for details.

---

## 📄 License

MIT License

---

<div align="center">
  <p>Made with ❤️ in Morocco 🇲🇦</p>
  <p><strong>خطاف - توصل بالسلامة</strong></p>
</div>
