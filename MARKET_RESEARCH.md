# خطاف (Khattaf) - Market Research & Strategy Document

## Executive Summary

Khattaf (خطاف - meaning "Hook" in Arabic, symbolizing quick pickup) is a ride-hailing platform designed specifically for the Moroccan market. With only 18% of Moroccans currently using ride-sharing apps despite 97% satisfaction rates, there's a massive untapped market opportunity.

---

## 🇲🇦 Morocco Market Overview

### Digital Landscape (2025)
| Metric | Value |
|--------|-------|
| Population | 38.3 million |
| Internet Penetration | 92.2% (Highest in Africa) |
| Mobile Connections | 51.36 million |
| Smartphone Broadband | 84.9% of connections |
| Urban Population | 65.9% |
| Mobile Data Cost | $0.69/GB (one of lowest in Africa) |

### Ride-Hailing Market
| Metric | Value |
|--------|-------|
| Current Market Size (2025) | $75.29 million |
| Expected Users by 2030 | 5+ million |
| Current Penetration | Only 18% of population |
| User Satisfaction | 97% rate quality as "good" |
| Safety Satisfaction | 95% feel safe |
| Preference vs Taxis | 76% prefer ride-hailing apps |

---

## 🏆 Competitive Analysis

### Current Market Players

| App | Market Share | Strengths | Weaknesses |
|-----|--------------|-----------|------------|
| **InDrive** | 96% | Fare negotiation, cultural fit | No GPS tracking, fake ratings, legal issues, driver cancellations |
| **Careem** | 2% | Uber-backed, reliable | Higher prices, limited cities |
| **Yango** | 2% | Russian tech, fixed pricing | Less popular |
| **Heetch** | <1% | Popular in Casablanca | Small commission affects fares |
| **Roby** | <1% | Licensed taxi partnerships | Limited features |

### InDrive Deep Dive (Market Leader)
**Why 96% Choose InDrive:**
- Fare negotiation matches Moroccan bargaining culture
- 20-50% cheaper than traditional taxis
- Available in major cities: Casablanca, Marrakech, Rabat, Tangier, Agadir, Fes

**Critical Weaknesses to Exploit:**
1. ❌ No in-app payment (cash only)
2. ❌ No real GPS tracking of drivers
3. ❌ Easily faked ratings system
4. ❌ Not legally licensed (drivers face fines)
5. ❌ Frequent driver cancellations
6. ❌ Safety concerns (especially for women)
7. ❌ Conflicts with traditional taxi drivers
8. ❌ No intercity travel option

---

## ⚖️ Regulatory Environment

### Current Status
- **No legal framework** specifically for ride-hailing services
- Only licensed taxis and VTCs (voitures de transport avec chauffeur) can legally transport passengers
- Ministry of Transport rejected license requests in October 2025
- Government conducting nationwide strategic study for unified law

### Opportunities
- **2025 Africa Cup of Nations** - Urgent need for transport solutions
- **2030 FIFA World Cup** - Government motivated to modernize
- Minister Laftit: "We cannot fail to keep up with the times"
- Path forward: Partner with **licensed operators** (like Uber's new model)

### Strategic Approach for Khattaf
✅ Partner with licensed petit taxis (city) and grand taxis (intercity)
✅ Work with existing VTC operators
✅ Position as a **technology platform** for licensed operators
✅ Proactive engagement with Ministry of Transport

---

## 😤 Pain Points to Solve

### For Passengers
1. **Taxi Meter Games** - 70% of Marrakech drivers don't use meters
2. **Tourist Overcharging** - Especially in Marrakech, Fes
3. **Safety Concerns** - Especially for women (harassment, theft)
4. **No Tracking** - Family can't see ride progress
5. **Cash Only** - No digital payment options
6. **Language Barrier** - For tourists
7. **Unreliable Cancellations** - Drivers cancel for "better" fares
8. **No Intercity Options** - Grand taxi booking is chaotic

### For Drivers (Traditional Taxis)
1. **Empty Returns** - No matching for return trips
2. **Dead Hours** - Inconsistent demand
3. **App Competition** - Losing to unlicensed InDrive drivers
4. **No Digital Presence** - Can't reach tourists/younger users
5. **Payment Collection** - Cash management issues

---

## 💡 Khattaf Unique Value Proposition

### Core Differentiators

#### 1. 🏛️ **Legal-First Approach**
- Partner with licensed petit taxis and grand taxis
- Work with VTC operators
- Full regulatory compliance = sustainability

#### 2. 🗣️ **True Moroccan Experience**
- Full Darija (Moroccan Arabic) interface
- French and English for tourists
- Voice commands in all languages
- Cultural pricing that's fair (not haggling, not exploitation)

#### 3. 🛡️ **"Amana" (أمانة) Safety System**
- Real-time GPS tracking shared with family
- Verified driver photos + vehicle photos
- "Women-preferred drivers" option (female or highly-rated)
- Emergency SOS button with police integration
- Trip recording option
- Post-trip safety rating

#### 4. 💳 **Hybrid Payment "Flouss" System**
- Cash (still king in Morocco)
- CashPlus integration
- Inwi Money integration
- Card payments
- Split payment for groups
- QR code receipts

#### 5. 🎯 **Smart Pricing "Thaman Dial Bessa7"** (Fair Price)
- AI-suggested fair prices (no haggling stress)
- Price range shown (min-max)
- Peak pricing transparency
- Price lock guarantee (no surprises)
- Tourism vs local resident modes

#### 6. 🚗 **Full Morocco Coverage**
- **Petit Taxi Mode**: City rides (color-coded by city)
- **Grand Taxi Mode**: Intercity travel
- **Airport Transfer**: Fixed prices, flight tracking
- **Tourist Routes**: Medina guides, landmarks

#### 7. ⭐ **Trust Score System "Thiqa"** (ثقة)
- Blockchain-verified ratings (can't be faked)
- Driver history transparency
- Passenger ratings too
- Badge system (Gold Driver, etc.)

---

## 🎨 Brand Identity

### Name: خطاف (Khattaf)
- Meaning: "Hook" - quick to catch/pickup
- Memorable, short, Arabic-native
- Works phonetically in French/English

### Tagline Options
- "توصل بالسلامة" (Twassel b'salama) - "Arrive Safely"
- "خطفك فين ما كنتي" (Khattfek fin ma kunti) - "We'll hook you wherever you are"

### Colors
- Primary: Deep Moroccan Blue (#1a4d7c)
- Secondary: Zellij Terracotta (#c65d3b)
- Accent: Mint Green (#3db39e)

### City-Specific Themes
- Casablanca: Red taxis 🔴
- Marrakech: Yellow taxis 🟡
- Rabat: Blue taxis 🔵
- Tangier: Green taxis 🟢
- Fes: Brown taxis 🟤
- Agadir: Orange taxis 🟠

---

## 🏗️ Technical Architecture

### Mobile Apps (React Native)
- Passenger App (iOS/Android)
- Driver App (iOS/Android)
- Offline-first architecture (poor connectivity areas)

### Backend (Node.js + TypeScript)
- Real-time with Socket.IO
- PostgreSQL + PostGIS for geolocation
- Redis for caching/sessions
- RabbitMQ for message queues

### Key Technical Features
- Offline maps with OpenStreetMap
- Works on 3G networks
- Low battery consumption
- Arabic RTL support
- SMS fallback for notifications

---

## 💰 Revenue Model

### Commission Structure
- **Standard Rides**: 15% commission (lower than InDrive's indirect costs)
- **Premium Rides**: 20% commission
- **Intercity**: 10% commission

### Additional Revenue
- Featured driver listings
- Tourist package partnerships
- In-app advertising (hotels, restaurants)
- Corporate accounts
- Airport transfer contracts

---

## 📊 Go-to-Market Strategy

### Phase 1: Casablanca (Month 1-3)
- Largest city, most taxi density
- Business travelers
- Partner with 500+ licensed taxis

### Phase 2: Marrakech (Month 4-6)
- Tourist hub
- High pain point (meter issues)
- Airport transfers

### Phase 3: Rabat + Tangier (Month 7-9)
- Government city (Rabat)
- Gateway to Europe (Tangier)

### Phase 4: National Expansion (Month 10-12)
- Fes, Agadir, Meknes, Oujda
- Intercity grand taxi network

---

## 🎯 Success Metrics

| Metric | Year 1 Target |
|--------|---------------|
| Registered Passengers | 500,000 |
| Active Drivers | 10,000 |
| Daily Rides | 50,000 |
| Average Rating | 4.7+ |
| Driver Retention | 80% |
| Safety Incidents | < 0.01% |

---

## Sources

- [Morocco World News - Ride-Sharing Statistics](https://www.moroccoworldnews.com/2025/06/208207/only-18-of-moroccans-use-ride-sharing-apps-despite-high-satisfaction/)
- [WeeTracker - Ride-Hailing Apps in North Africa](https://weetracker.com/2025/10/15/10-ride-hailing-apps-competing-for-north-africas-riders/)
- [DataReportal - Digital 2025 Morocco](https://datareportal.com/reports/digital-2025-morocco)
- [Morocco World News - Transport Reforms](https://www.moroccoworldnews.com/2025/03/186374/taxis-indrive-e-scooters-highway-code-morocco-revamps-transport-ahead-of-world-cup-2030/)
- [Bewildered in Morocco - InDrive Guide](https://bewilderedinmorocco.com/indrive-morocco-guide/)
- [NORBr - Payment Methods in Morocco](https://norbr.com/library/payworldtour/payment-methods-in-morocco/)
