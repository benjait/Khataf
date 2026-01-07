# Khataf Mobile App UI/UX Design
## Rider & Driver Apps - Complete Screen Specifications

---

## 📱 Mobile App Architecture

### App Structure
```
Khataf Rider App
├── Authentication Flow
├── Onboarding Flow
├── Main App
│   ├── Home (Map + Booking)
│   ├── Activity (Trip History)
│   ├── Account (Profile + Settings)
│   └── More (Help, Payments, etc.)
└── In-Ride Experience

Khataf Driver App
├── Authentication Flow
├── Onboarding + Verification
├── Main App
│   ├── Home (Earnings Dashboard)
│   ├── Trips (Active + History)
│   ├── Earnings (Statistics + Payouts)
│   └── Account (Profile + Settings)
└── Active Ride Experience
```

---

## 🎨 RIDER APP SCREENS

### 1. SPLASH SCREEN
**Duration**: 2 seconds max
**Elements**:
- Khataf logo (centered, animated)
  - Logo fades in with scale animation
  - Pulse effect (1 cycle)
- Tagline: "Swift rides, every time" (below logo, fade in)
- Loading indicator (bottom, minimal)
- Background: Gradient (primary purple to secondary teal)

**Animation Sequence**:
1. Logo scales from 0.8 to 1.0 (300ms, ease-out)
2. Pulse effect (400ms)
3. Tagline fades in (200ms)
4. Transition to next screen (fade)

---

### 2. ONBOARDING SCREENS

#### 2.1 Welcome Screen (First Launch Only)
**Layout**:
```
┌─────────────────────────┐
│    [Skip Button]        │
│                         │
│   [Illustration 1]      │
│   Hero Image/Animation  │
│                         │
│   Swift Rides at Your   │
│   Fingertips            │
│                         │
│   Book, track, and pay  │
│   seamlessly            │
│                         │
│      ●  ○  ○           │
│                         │
│   [Next Button]         │
└─────────────────────────┘
```

**Screens**:
1. **Screen 1**: Swift Rides
   - Illustration: Person using phone with car approaching
   - Headline: "Swift Rides at Your Fingertips"
   - Subtext: "Book your ride in seconds"

2. **Screen 2**: Real-time Tracking
   - Illustration: Phone with map and moving car
   - Headline: "Track Your Driver in Real-Time"
   - Subtext: "Know exactly when you'll be picked up"

3. **Screen 3**: Safe & Reliable
   - Illustration: Shield with checkmark, happy rider
   - Headline: "Safe, Reliable, Affordable"
   - Subtext: "Verified drivers, upfront pricing"

**Interactions**:
- Swipe left/right to navigate
- Tap indicators to jump to screen
- Skip button (top right) goes to signup
- Last screen: "Get Started" button

**Design Details**:
- Full-screen illustrations (custom, brand colors)
- 60% illustration, 40% text
- Consistent button placement
- Smooth transitions between screens

---

### 3. AUTHENTICATION SCREENS

#### 3.1 Phone Number Entry
**Layout**:
```
┌─────────────────────────┐
│    [← Back]             │
│                         │
│   Welcome to Khataf     │
│                         │
│   Enter your phone      │
│   number to get started │
│                         │
│   [+971 ▼] [__________] │
│   Country    Phone      │
│                         │
│                         │
│   By continuing, you    │
│   agree to Terms and    │
│   Privacy Policy        │
│                         │
│   [Continue Button]     │
└─────────────────────────┘
```

**Elements**:
- Back button (top left)
- Heading: "Welcome to Khataf" (H2, bold)
- Instruction text (body, gray)
- Country code picker
  - Flag icon
  - Code (+971, +20, etc.)
  - Dropdown icon
- Phone number input
  - Large, clear numbers
  - Auto-focus on load
  - Number pad keyboard
- Terms acceptance (small text, links underlined)
- Continue button
  - Full width
  - Primary color
  - Disabled until valid number entered

**Validations**:
- Real-time format validation
- Country-specific number length
- Visual feedback (green checkmark when valid)

**States**:
- Default (empty)
- Typing (focused border)
- Valid (checkmark, button enabled)
- Error (red border, error message)

---

#### 3.2 OTP Verification
**Layout**:
```
┌─────────────────────────┐
│    [← Back]   [Skip]    │
│                         │
│   Enter verification    │
│   code                  │
│                         │
│   Sent to +971-50-XXX-  │
│   1234   [Edit]         │
│                         │
│   [_] [_] [_] [_] [_] [_] │
│                         │
│   Didn't receive code?  │
│   Resend in 0:45        │
│                         │
│   [Auto-verifying...]   │
└─────────────────────────┘
```

**Elements**:
- Back button (returns to phone entry)
- Skip option (optional, for testing)
- Heading: "Enter verification code"
- Phone number display with edit option
- 6-digit OTP input boxes
  - Individual boxes for each digit
  - Auto-advance to next box
  - Numeric keyboard
- Resend timer (60 seconds)
- Auto-verification indicator
- Error message area (below boxes)

**Features**:
- Auto-read SMS (iOS/Android SMS API)
- Auto-submit when 6 digits entered
- Paste support (from SMS)
- Resend button (after 60s)

**States**:
- Waiting for input
- Auto-reading SMS
- Verifying (loading spinner)
- Success (checkmark animation, transition)
- Error (shake animation, red borders)

---

#### 3.3 Profile Setup
**Layout**:
```
┌─────────────────────────┐
│    [← Back]   [Skip]    │
│                         │
│   Complete your profile │
│                         │
│       [Avatar]          │
│     [Upload Photo]      │
│                         │
│   [Name Input]          │
│   * Required            │
│                         │
│   [Email Input]         │
│   Optional              │
│                         │
│                         │
│   [Continue Button]     │
└─────────────────────────┘
```

**Elements**:
- Profile photo upload
  - Default avatar (initials)
  - Camera/gallery picker
  - Crop functionality
- Name input (required)
  - Full name
  - Text capitalization
- Email input (optional)
  - Email keyboard
  - Format validation
- Continue button
  - Enabled when name entered

**Photo Upload**:
- Tap avatar to open picker
- Options: Camera, Gallery, Remove
- Image cropping (square)
- Preview before save

---

### 4. HOME SCREEN (MAP VIEW)

**The Core Experience - Most Important Screen**

**Layout**:
```
┌─────────────────────────┐
│ [☰ Menu]    [Profile]   │
│                         │
│                         │
│      MAP VIEW           │
│   [Your Location Pin]   │
│   [Nearby Drivers]      │
│   [Traffic Layer]       │
│                         │
│   [Current Location]    │
│                         │
│                         │
│ ┌─────────────────────┐ │
│ │ Where to? 🔍        │ │
│ │                     │ │
│ │ [Saved Places]      │ │
│ │  🏠 Home   🏢 Work  │ │
│ └─────────────────────┘ │
└─────────────────────────┘
```

**Top Bar**:
- Menu icon (hamburger, left)
- Profile avatar (right)
- Semi-transparent background
- Shadow for contrast

**Map Elements**:
- Current location (blue pulsing dot)
- Nearby drivers (car icons with direction)
- User location accuracy circle
- Street/satellite view toggle (bottom right)
- Zoom controls (+/- buttons)
- Center on me button (compass icon)
- Traffic layer toggle

**Search Section** (Bottom Sheet):
- "Where to?" search bar
  - Magnifying glass icon
  - Placeholder text
  - Tap to expand
- Saved places (horizontal scroll)
  - Home (house icon)
  - Work (building icon)
  - Add saved place (+)
- Recent destinations (collapsed initially)

**Map Customization**:
- Custom map style (Khataf branded)
- Purple/teal color scheme
- Simplified icons
- Clear road labels

**Interactions**:
- Tap search bar → Opens full-screen search
- Tap saved place → Shows ride options
- Drag map → Updates location
- Tap driver icon → Shows driver info preview

---

### 5. DESTINATION SEARCH

**Layout**:
```
┌─────────────────────────┐
│ [← Back]  [Search Bar]  │
│                         │
│ Saved Places            │
│ 🏠 Home                 │
│    123 Main St...       │
│ 🏢 Work                 │
│    456 Office Blvd...   │
│                         │
│ Recent                  │
│ 📍 Dubai Mall           │
│    Downtown Dubai       │
│ 📍 Marina Beach         │
│    Dubai Marina         │
│                         │
│ [Map View Toggle]       │
└─────────────────────────┘
```

**Elements**:
- Back button (returns to home)
- Search input
  - Auto-focus
  - Clear button (X)
  - Voice search icon
  - "Where to?" placeholder
- Saved places section
  - Home, Work
  - Edit button (each)
- Recent destinations
  - Last 5 rides
  - Location name + address
- Map view toggle (bottom)
  - "Pick on map" option

**Search Results** (As typing):
```
┌─────────────────────────┐
│ [← Back]  [Search: Bur...] │
│                         │
│ 📍 Burj Khalifa         │
│    Downtown Dubai       │
│    2.3 km away          │
│                         │
│ 📍 Burj Al Arab         │
│    Jumeirah Beach       │
│    5.7 km away          │
│                         │
│ 📍 Burjuman Center      │
│    Bur Dubai            │
│    3.1 km away          │
└─────────────────────────┘
```

**Features**:
- Auto-complete suggestions
- Distance from current location
- Location icons (POI, address, etc.)
- Tap to select destination
- Map preview (thumbnail)

---

### 6. RIDE OPTIONS SCREEN

**Layout**:
```
┌─────────────────────────┐
│ [← Back]                │
│                         │
│      MAP PREVIEW        │
│   [Route Visualization] │
│   Pickup ──────→ Dropoff│
│                         │
│ ▼ Ride Options          │
│ ┌─────────────────────┐ │
│ │ ◈ Economy      $12  │ │
│ │   2 min away    🚗  │ │
│ ├─────────────────────┤ │
│ │ ◈ Comfort      $18  │ │
│ │   3 min away    🚙  │ │
│ ├─────────────────────┤ │
│ │ ◈ Premium      $28  │ │
│ │   5 min away    🚐  │ │
│ └─────────────────────┘ │
│                         │
│ 💳 Payment: •••• 4242  │
│ 🎫 Promo code           │
│                         │
│ [Request Ride]          │
└─────────────────────────┘
```

**Map Section** (Top 40%):
- Pickup and dropoff pins
- Route polyline (purple to teal gradient)
- Distance and duration
- Minimize button (to expand options)

**Ride Options** (Scrollable):
Each option card shows:
- Vehicle type icon (Economy, Comfort, Premium, XL, etc.)
- Vehicle name
- Price (dynamic, upfront)
- ETA to pickup
- Passenger capacity icon
- Special features (WiFi, luxury, etc.)
- Select radio button

**Option Types**:
1. **Economy** 🚗
   - Standard sedan
   - 4 passengers
   - Most affordable

2. **Comfort** 🚙
   - Premium sedan
   - 4 passengers
   - Extra legroom

3. **Premium** 🚐
   - Luxury vehicles
   - 4 passengers
   - High-end experience

4. **XL** 🚐
   - SUV/Van
   - 6 passengers
   - Extra space

5. **Green** 🌿
   - Electric/Hybrid
   - 4 passengers
   - Eco-friendly

**Bottom Section**:
- Payment method selector
  - Card ending in XXXX
  - Change payment button
- Promo code input
  - "Have a promo code?" link
  - Apply button
  - Discount shown when applied
- Request Ride button
  - Full width
  - Primary color
  - Shows selected option price

**Advanced Features**:
- Schedule for later (clock icon)
- Ride for someone else
- Multiple stops (+Add stop)
- Ride preferences (quiet ride, temperature, etc.)

---

### 7. FINDING DRIVER SCREEN

**Layout**:
```
┌─────────────────────────┐
│                         │
│                         │
│      MAP VIEW           │
│   [Pulsing Location]    │
│   [Searching Wave]      │
│                         │
│                         │
│                         │
│                         │
│ ┌─────────────────────┐ │
│ │   Finding driver... │ │
│ │                     │ │
│ │   [Animated Dots]   │ │
│ │   ●  ●  ●           │ │
│ │                     │ │
│ │   Estimated wait:   │ │
│ │   30 seconds        │ │
│ │                     │ │
│ │   [Cancel Search]   │ │
│ └─────────────────────┘ │
└─────────────────────────┘
```

**Map Animation**:
- Expanding circular waves from pickup location
- Smooth, continuous animation
- Purple gradient rings

**Bottom Sheet**:
- "Finding driver..." text (animated)
- Loading dots animation
- Estimated wait time (real-time)
- Cancel button (text button, gray)

**States**:
- Searching (0-30 seconds)
- Still searching (30-60 seconds)
  - "Taking longer than usual..." message
- Timeout (60+ seconds)
  - "No drivers nearby" message
  - "Try again" button
  - Adjust pickup location option

---

### 8. DRIVER MATCHED SCREEN

**Layout**:
```
┌─────────────────────────┐
│      MAP VIEW           │
│   [Driver Location]     │
│   [Your Location]       │
│   [Route Line]          │
│                         │
│                         │
│                         │
│ ┌─────────────────────┐ │
│ │ Driver arriving in  │ │
│ │      3 min          │ │
│ │                     │ │
│ │  [Photo]  Ahmed     │ │
│ │           ⭐ 4.9    │ │
│ │                     │ │
│ │  Toyota Camry       │ │
│ │  Black • ABC-1234   │ │
│ │                     │ │
│ │  [📞 Call] [💬 Chat]│ │
│ │                     │ │
│ │  [Cancel Ride]      │ │
│ └─────────────────────┘ │
└─────────────────────────┘
```

**Map Section**:
- Driver's car icon (animated, rotates with heading)
- Live location updates (every 2-3 seconds)
- Route from driver to pickup
- Your pickup location pin
- ETA updates in real-time

**Driver Card** (Bottom Sheet):
- Large ETA countdown (prominent)
- Driver photo (circular, 80px)
- Driver name (bold)
- Star rating (yellow stars, decimal)
- Total trips (small text)
- Vehicle details
  - Make/model
  - Color
  - License plate
- Action buttons
  - Call button (primary outline)
  - Message button (primary outline)
  - Share trip button (added later)
- Cancel ride (text button, bottom)

**Interactions**:
- Swipe up sheet to see full details
- Tap photo to view driver profile
- Call/message directly from card
- Tap car on map to center/highlight

**Notifications**:
- Push notification when driver matched
- Update when driver is 2 min away
- Update when driver has arrived

---

### 9. DRIVER ARRIVING / ARRIVED

**Layout**:
```
┌─────────────────────────┐
│  [← Cancel]  [Share]    │
│                         │
│      MAP VIEW           │
│   [Driver at Pickup]    │
│   [Your Location]       │
│                         │
│                         │
│                         │
│ ┌─────────────────────┐ │
│ │ ✅ Ahmed has arrived│ │
│ │                     │ │
│ │  Pickup Location:   │ │
│ │  📍 Main Entrance   │ │
│ │                     │ │
│ │  [Photo]  ⭐ 4.9   │ │
│ │  Toyota Camry       │ │
│ │  Black • ABC-1234   │ │
│ │                     │ │
│ │  [Call Driver]      │ │
│ │  [I'm here]         │ │
│ └─────────────────────┘ │
└─────────────────────────┘
```

**Top Bar**:
- Cancel ride (with warning)
- Share trip button
- SOS button (discrete)

**Map**:
- Driver's car at pickup location
- Pickup pin
- Zoom appropriate for street view

**Driver Info Card**:
- "Driver has arrived" confirmation (checkmark)
- Pickup location details
- Driver photo and info (minimized)
- Vehicle details
- Call driver button
- "I'm here" confirmation button
  - Lets driver know you're coming

**States**:
- Arriving (ETA countdown)
- Arrived (checkmark, confirmation)
- Waiting (timer, driver waiting)
- Long wait (>2 min, prompt to message)

**Waiting Timer**:
- Starts when driver marks "arrived"
- Shows wait time
- After 3 minutes: reminder to meet driver
- After 5 minutes: driver can cancel with fee

---

### 10. ACTIVE RIDE SCREEN

**Layout**:
```
┌─────────────────────────┐
│  [Minimize] [Share] [⚠]│
│                         │
│      MAP VIEW           │
│   [Live Route]          │
│   [Driver Location]     │
│   [Progress Line]       │
│   [Destination Pin]     │
│                         │
│ ┌─────────────────────┐ │
│ │ Arriving in 12 min  │ │
│ │ 5.3 km away         │ │
│ │                     │ │
│ │ Dubai Mall          │ │
│ │ Downtown Dubai      │ │
│ │                     │ │
│ │ ━━━━━━━━━━━░░░░     │ │
│ │                     │ │
│ │ [Ahmed] [⭐ 4.9]    │ │
│ │ [📞]  [💬]  [🎵]    │ │
│ └─────────────────────┘ │
└─────────────────────────┘
```

**Top Bar**:
- Minimize map (to see route details)
- Share trip (send live link)
- SOS button (safety, emergency)

**Map**:
- Full route visualization
- Driver's current location (updating)
- Route progress (color change)
- Traffic conditions overlay
- Destination pin

**Info Card** (Bottom):
- ETA (large, bold, live updates)
- Distance remaining
- Destination name and address
- Progress bar (visual)
- Driver quick info (minimized)
- Quick actions
  - Call
  - Message
  - Music controls (if integrated)

**Features**:
- Route following (map auto-centers)
- Traffic alerts ("Delay ahead, +3 min")
- Route changes (driver took different route)
- Destination change option (edit button)

**Safety Features**:
- Share trip (send link to contact)
  - Live location tracking
  - Driver info
  - ETA
- SOS button
  - Quick access to emergency
  - Automatic location sharing
  - Call support

---

### 11. RIDE COMPLETION SCREEN

**Layout**:
```
┌─────────────────────────┐
│                         │
│   ✅  You've arrived!   │
│                         │
│   [Route Map Preview]   │
│                         │
│ ┌─────────────────────┐ │
│ │ Trip Summary        │ │
│ │                     │ │
│ │ Route:              │ │
│ │ Downtown → Mall     │ │
│ │                     │ │
│ │ Distance: 5.3 km    │ │
│ │ Time: 14 min        │ │
│ │                     │ │
│ │ ─────────────────── │ │
│ │                     │ │
│ │ Fare:         $12.00│ │
│ │ Taxes:         $1.20│ │
│ │ ─────────────────── │ │
│ │ Total:        $13.20│ │
│ │                     │ │
│ │ Paid with Visa ••42 │ │
│ └─────────────────────┘ │
│                         │
│   [Continue]            │
└─────────────────────────┘
```

**Elements**:
- Success checkmark (animated)
- Celebration message
- Route map (static preview)
- Trip summary card
  - Pickup and dropoff
  - Distance and duration
  - Fare breakdown (itemized)
  - Payment method
- Receipt email sent notification
- Continue button

**Animation**:
- Checkmark draws in (SVG animation)
- Confetti burst (subtle)
- Card slides up

---

### 12. RATE YOUR RIDE SCREEN

**Layout**:
```
┌─────────────────────────┐
│   [Skip]                │
│                         │
│   How was your ride?    │
│                         │
│   [Driver Photo]        │
│   Ahmed                 │
│                         │
│   ☆  ☆  ☆  ☆  ☆        │
│                         │
│   [Selected: 5 stars]   │
│                         │
│ ┌─────────────────────┐ │
│ │ Great conversation  │ │
│ │ Clean car          │ │
│ │ Safe driving       │ │
│ │ Smooth ride        │ │
│ └─────────────────────┘ │
│                         │
│   Additional comments?  │
│   [Text area]           │
│                         │
│   Add a tip?            │
│   [$2]  [$5]  [$10]  [+]│
│                         │
│   [Submit]              │
└─────────────────────────┘
```

**Elements**:
- Skip button (top right)
- Title: "How was your ride?"
- Driver photo and name
- 5-star rating (large, tappable)
- Star fills with animation on tap
- Quick compliments (chips, multi-select)
  - Great conversation
  - Clean car
  - Safe driving
  - Smooth ride
  - Friendly
- Comments textarea (optional, expandable)
- Tip options
  - Preset amounts ($2, $5, $10)
  - Custom amount (+)
  - No tip (default)
- Submit button

**Rating Logic**:
- 5 stars: Show compliments
- 3-4 stars: Optional comments
- 1-2 stars: Required feedback
  - "What went wrong?" chips
  - Route issues, cleanliness, unsafe, rude, etc.

**After Submit**:
- "Thanks for your feedback!" message
- Return to home screen
- If low rating: "We'll look into this"

---

### 13. ACTIVITY / TRIP HISTORY

**Layout**:
```
┌─────────────────────────┐
│   Activity              │
│                         │
│ ┌─Past───────Scheduled─┐│
│                         │
│ Today                   │
│ ┌─────────────────────┐ │
│ │ 🚗 Dubai Mall       │ │
│ │    Downtown → Mall  │ │
│ │    2:30 PM • $13.20 │ │
│ └─────────────────────┘ │
│                         │
│ Yesterday               │
│ ┌─────────────────────┐ │
│ │ 🚗 Home             │ │
│ │    Office → Home    │ │
│ │    6:45 PM • $18.50 │ │
│ └─────────────────────┘ │
│ ┌─────────────────────┐ │
│ │ 🚗 Coffee Shop      │ │
│ │    Home → Cafe      │ │
│ │    9:15 AM • $8.30  │ │
│ └─────────────────────┘ │
└─────────────────────────┘
```

**Tabs**:
- Past (trip history)
- Scheduled (upcoming rides)

**Trip Cards**:
Each card shows:
- Vehicle icon
- Destination name
- Route summary (pickup → dropoff)
- Date/time and fare
- Tap to view details

**Trip Detail View** (On tap):
```
┌─────────────────────────┐
│  [← Back]               │
│                         │
│  Trip Details           │
│                         │
│  [Route Map]            │
│                         │
│  Dubai Mall             │
│  Monday, Jan 15, 2:30 PM│
│                         │
│  Downtown Square        │
│  → Dubai Mall           │
│                         │
│  Driver: Ahmed (⭐ 4.9) │
│  Toyota Camry • ABC-1234│
│                         │
│  Distance: 5.3 km       │
│  Duration: 14 min       │
│                         │
│  Fare breakdown:        │
│  Base fare:      $8.00  │
│  Distance:       $3.20  │
│  Time:           $0.80  │
│  Tax:            $1.20  │
│  ──────────────────     │
│  Total:         $13.20  │
│                         │
│  [Get Receipt]          │
│  [Rebook This Ride]     │
│  [Get Help]             │
└─────────────────────────┘
```

**Actions**:
- Get receipt (email PDF)
- Rebook same ride
- Report issue
- Share ride details

---

### 14. ACCOUNT / PROFILE SCREEN

**Layout**:
```
┌─────────────────────────┐
│   Account               │
│                         │
│   [Profile Photo]       │
│   Sarah Johnson         │
│   sarah@email.com       │
│   [Edit Profile]        │
│                         │
│ ┌─────────────────────┐ │
│ │ 💳 Payment Methods  │ │
│ └─────────────────────┘ │
│ ┌─────────────────────┐ │
│ │ 🏠 Saved Places     │ │
│ └─────────────────────┘ │
│ ┌─────────────────────┐ │
│ │ 🎫 Promotions       │ │
│ └─────────────────────┘ │
│ ┌─────────────────────┐ │
│ │ ⭐ Khataf Plus      │ │
│ │    Go Premium →     │ │
│ └─────────────────────┘ │
│ ┌─────────────────────┐ │
│ │ ⚙️ Settings         │ │
│ └─────────────────────┘ │
│ ┌─────────────────────┐ │
│ │ 💬 Help & Support   │ │
│ └─────────────────────┘ │
│                         │
│   [Sign Out]            │
└─────────────────────────┘
```

**Sections**:

1. **Profile Header**
   - Photo (editable)
   - Name
   - Email/phone
   - Edit button

2. **Payment Methods**
   - Saved cards
   - Add new card
   - Default payment selector
   - Cash option

3. **Saved Places**
   - Home
   - Work
   - Favorites
   - Add new location

4. **Promotions**
   - Active promo codes
   - Rewards balance
   - Referral code
   - Invite friends

5. **Khataf Plus** (Premium)
   - Benefits overview
   - Subscribe/manage
   - Premium badge

6. **Settings**
   - Notifications
   - Privacy
   - Language
   - Accessibility
   - Dark mode

7. **Help & Support**
   - FAQs
   - Contact support
   - Safety resources
   - Legal (Terms, Privacy)

---

## 🚗 DRIVER APP SCREENS

### 1. DRIVER ONBOARDING

**Additional Screens for Drivers**:

#### Document Upload
```
┌─────────────────────────┐
│  [← Back]  Step 2 of 5  │
│                         │
│  Upload Documents       │
│                         │
│  Driver's License       │
│  ┌─────────────────────┐│
│  │ [📸 Upload Photo]   ││
│  │ Front side          ││
│  └─────────────────────┘│
│  ┌─────────────────────┐│
│  │ [📸 Upload Photo]   ││
│  │ Back side           ││
│  └─────────────────────┘│
│                         │
│  Vehicle Registration   │
│  ┌─────────────────────┐│
│  │ [📸 Upload Photo]   ││
│  └─────────────────────┘│
│                         │
│  [Continue]             │
└─────────────────────────┘
```

**Required Documents**:
- Driver's license (front & back)
- Vehicle registration
- Insurance certificate
- Background check consent
- Profile photo

#### Vehicle Information
```
┌─────────────────────────┐
│  [← Back]  Step 3 of 5  │
│                         │
│  Vehicle Information    │
│                         │
│  [Make Dropdown]        │
│  Select make            │
│                         │
│  [Model Dropdown]       │
│  Select model           │
│                         │
│  [Year Dropdown]        │
│  Select year            │
│                         │
│  [Color Dropdown]       │
│  Select color           │
│                         │
│  License Plate          │
│  [________]             │
│                         │
│  Vehicle Type           │
│  ◯ Economy   ◯ Comfort  │
│  ◯ Premium   ◯ XL       │
│                         │
│  [Continue]             │
└─────────────────────────┘
```

#### Verification Pending
```
┌─────────────────────────┐
│                         │
│   [Hourglass Icon]      │
│                         │
│  Verification in        │
│  Progress               │
│                         │
│  We're reviewing your   │
│  documents. This usually│
│  takes 24-48 hours.     │
│                         │
│  ✅ Profile complete    │
│  ✅ Documents uploaded  │
│  ⏳ Background check    │
│  ⏳ Vehicle inspection  │
│                         │
│  We'll notify you once  │
│  approved.              │
│                         │
│  [Track Status]         │
└─────────────────────────┘
```

---

### 2. DRIVER HOME (OFFLINE)

**Layout**:
```
┌─────────────────────────┐
│  [☰]  Khataf  [Profile] │
│                         │
│ ┌─────────────────────┐ │
│ │ You're offline      │ │
│ │                     │ │
│ │ [Go Online Toggle]  │ │
│ └─────────────────────┘ │
│                         │
│  Today's Earnings       │
│ ┌─────────────────────┐ │
│ │  $0.00              │ │
│ │  0 trips            │ │
│ └─────────────────────┘ │
│                         │
│  This Week              │
│ ┌─────────────────────┐ │
│ │  $423.50            │ │
│ │  37 trips           │ │
│ │  ⭐ 4.8 rating      │ │
│ └─────────────────────┘ │
│                         │
│  Incentives Available   │
│ ┌─────────────────────┐ │
│ │ 🎯 Complete 10 rides│ │
│ │    Earn $25 bonus   │ │
│ │    [3/10]           │ │
│ └─────────────────────┘ │
└─────────────────────────┘
```

**Elements**:
- Online/Offline toggle (prominent)
- Today's earnings (real-time)
- Weekly summary
- Active incentives
- Performance metrics

---

### 3. DRIVER HOME (ONLINE)

**Layout**:
```
┌─────────────────────────┐
│  [Offline ← →]  [👤]    │
│                         │
│      MAP VIEW           │
│   [Your Location]       │
│   [Heat Map Overlay]    │
│   [Demand Areas]        │
│                         │
│                         │
│                         │
│ ┌─────────────────────┐ │
│ │ 🟢 You're online    │ │
│ │                     │ │
│ │ Today: $45.20       │ │
│ │ Trips: 4            │ │
│ │                     │ │
│ │ High demand nearby  │ │
│ │ 📍 Downtown (2km)   │ │
│ └─────────────────────┘ │
└─────────────────────────┘
```

**Map Features**:
- Driver's current location
- Heat map (demand areas)
- Surge pricing zones (highlighted)
- Recommended direction indicator

**Status Card**:
- Online indicator (green dot)
- Today's earnings (live)
- Trip count
- Demand notifications
- Quick offline toggle

---

### 4. INCOMING RIDE REQUEST

**Layout**:
```
┌─────────────────────────┐
│                         │
│   New Ride Request!     │
│                         │
│   [Small Map Preview]   │
│   Pickup: 2.3 km away   │
│                         │
│   📍 Downtown Square    │
│   → Dubai Mall          │
│                         │
│   Estimated Earnings:   │
│   $14.50                │
│                         │
│   Passenger: Sarah ⭐4.9│
│                         │
│   ⏱️ 12 seconds         │
│   ━━━━━━━░░░░░░░░       │
│                         │
│   [DECLINE] [ACCEPT]    │
│                         │
└─────────────────────────┘
```

**Elements**:
- Map preview (pickup highlighted)
- Distance to pickup
- Pickup and dropoff locations
- Estimated earnings
- Passenger name and rating
- Countdown timer (15 seconds)
- Accept/Decline buttons

**Auto-Accept**:
- Option in settings
- Instantly accepts qualifying rides
- Criteria: rating, distance, earnings

**Sounds & Haptics**:
- Alert sound (distinctive)
- Vibration
- Visual flash

---

### 5. NAVIGATING TO PICKUP

**Layout**:
```
┌─────────────────────────┐
│  [× Cancel]             │
│                         │
│      MAP VIEW           │
│   [Turn-by-turn Nav]    │
│   [Route to Pickup]     │
│                         │
│                         │
│ ┌─────────────────────┐ │
│ │ Picking up Sarah    │ │
│ │                     │ │
│ │ 📍 Downtown Square  │ │
│ │    500m • 2 min     │ │
│ │                     │ │
│ │ ⭐ 4.9 • 127 trips  │ │
│ │                     │ │
│ │ → Dubai Mall        │ │
│ │   (destination)     │ │
│ │                     │ │
│ │ [📞 Call] [💬 SMS]  │ │
│ │                     │ │
│ │ [I've Arrived]      │ │
│ └─────────────────────┘ │
└─────────────────────────┘
```

**Navigation**:
- Full-screen map
- Turn-by-turn directions
- Voice guidance
- ETA updates
- Distance remaining

**Passenger Info**:
- Name, photo, rating
- Pickup location (exact)
- Destination preview
- Contact options

**Actions**:
- Call passenger
- Send SMS
- "I've arrived" button (appears when close)

---

### 6. WAITING FOR PASSENGER

**Layout**:
```
┌─────────────────────────┐
│  [← Cancel]             │
│                         │
│      MAP VIEW           │
│   [You Are Here]        │
│   [Pickup Pin]          │
│                         │
│ ┌─────────────────────┐ │
│ │ Waiting for Sarah   │ │
│ │                     │ │
│ │ Wait time: 1:30     │ │
│ │                     │ │
│ │ 📍 Main Entrance    │ │
│ │    Downtown Square  │ │
│ │                     │ │
│ │ [⭐ 4.9]            │ │
│ │                     │ │
│ │ [📞 Call Passenger] │ │
│ │ [💬 Send Message]   │ │
│ │                     │ │
│ │ Passenger notified  │ │
│ └─────────────────────┘ │
└─────────────────────────┘
```

**Wait Timer**:
- Starts when "I've arrived" tapped
- Counts up from 0
- After 3 min: reminder to contact
- After 5 min: cancel with fee option

**Actions**:
- Call passenger
- Send pre-written messages
  - "I'm here"
  - "Where are you?"
  - "At main entrance"
- Cancel if no-show

---

### 7. ACTIVE TRIP (DRIVER VIEW)

**Layout**:
```
┌─────────────────────────┐
│  [Emergency]    [$14.50]│
│                         │
│      MAP VIEW           │
│   [Turn-by-Turn Nav]    │
│   [Route Line]          │
│   [Traffic]             │
│                         │
│ ┌─────────────────────┐ │
│ │ Dubai Mall          │ │
│ │ 3.2 km • 8 min      │ │
│ │                     │ │
│ │ ━━━━━━━░░░░░░       │ │
│ │                     │ │
│ │ [Next: Turn right]  │ │
│ │                     │ │
│ │ Sarah • ⭐ 4.9      │ │
│ │ [−] Minimize        │ │
│ └─────────────────────┘ │
└─────────────────────────┘
```

**Top Bar**:
- Emergency button (SOS)
- Current trip earnings (live)

**Navigation**:
- Full map view
- Voice guidance
- Next turn preview
- Traffic awareness
- Alternative routes (if better)

**Trip Info** (Minimized):
- Destination
- Distance and ETA
- Progress bar
- Next direction
- Passenger name
- Minimize to small pill

**Swipe to Complete** (At destination):
```
│ ┌─────────────────────┐ │
│ │ You've arrived!     │ │
│ │                     │ │
│ │ [→ Swipe to Complete│ │
│ │    Trip    →]       │ │
│ └─────────────────────┘ │
```

---

### 8. TRIP COMPLETE (DRIVER VIEW)

**Layout**:
```
┌─────────────────────────┐
│                         │
│   ✅ Trip Complete      │
│                         │
│   You earned:           │
│   $14.50                │
│                         │
│   Breakdown:            │
│   Base fare:     $8.00  │
│   Distance:      $4.50  │
│   Time:          $2.00  │
│   ─────────────────     │
│   Total:        $14.50  │
│   Commission:    $2.90  │
│   ─────────────────     │
│   Your earning: $11.60  │
│                         │
│   Payment: Cash         │
│   💵 Collect from rider │
│                         │
│   Today's total: $56.80 │
│                         │
│   [Accept New Rides]    │
│   [Go Offline]          │
└─────────────────────────┘
```

**Elements**:
- Success confirmation
- Earnings breakdown
- Commission transparent
- Payment collection reminder (if cash)
- Daily total update
- Next action options

**Rating (Optional)**:
- Rate passenger (stars)
- Report issues (if any)

---

### 9. EARNINGS SCREEN

**Layout**:
```
┌─────────────────────────┐
│   Earnings              │
│                         │
│ [Today│Week│Month]      │
│                         │
│   This Week             │
│   $423.50               │
│   37 trips              │
│                         │
│ ┌─────────────────────┐ │
│ │ [Earnings Chart]    │ │
│ │  Mon  Tue  Wed ...  │ │
│ │   █    ██   █       │ │
│ └─────────────────────┘ │
│                         │
│  Breakdown              │
│  Base fares:    $260.00 │
│  Distance:      $120.50 │
│  Time:           $43.00 │
│  Tips:           $22.50 │
│  Bonuses:        $15.00 │
│  ──────────────────     │
│  Total:         $461.00 │
│  Commission:     $92.20 │
│  ──────────────────     │
│  Net:           $368.80 │
│  Pending:        $54.70 │
│                         │
│  [Cash Out Now]         │
│  [View Details]         │
└─────────────────────────┘
```

**Tabs**:
- Today
- This week
- This month
- Custom range

**Chart**:
- Daily earnings visualization
- Interactive (tap for details)

**Breakdown**:
- All earning sources
- Commission transparency
- Net earnings
- Pending payouts
- Cash collected (to deposit)

**Actions**:
- Instant cash out (fee applies)
- Standard payout schedule
- View trip details
- Export for taxes

---

### 10. DRIVER PERFORMANCE

**Layout**:
```
┌─────────────────────────┐
│   Performance           │
│                         │
│   Rating                │
│ ┌─────────────────────┐ │
│ │   ⭐ 4.87           │ │
│ │   Based on 127 trips│ │
│ │   ★★★★★ 85%        │ │
│ │   ★★★★☆ 12%        │ │
│ │   ★★★☆☆  3%        │ │
│ └─────────────────────┘ │
│                         │
│   Acceptance Rate       │
│ ┌─────────────────────┐ │
│ │   94%               │ │
│ │   Great! Keep it up │ │
│ │   ━━━━━━━━━━━░      │ │
│ └─────────────────────┘ │
│                         │
│   Cancellation Rate     │
│ ┌─────────────────────┐ │
│ │   2%                │ │
│ │   Excellent         │ │
│ │   ━░░░░░░░░░░░      │ │
│ └─────────────────────┘ │
│                         │
│   Compliments           │
│ │ Great conversation 12│ │
│ │ Clean car          8 │ │
│ │ Safe driving       15│ │
└─────────────────────────┘
```

**Metrics**:
- Overall rating (stars + percentage)
- Rating distribution
- Acceptance rate
- Cancellation rate
- Compliments received
- Areas for improvement

---

## 🎨 Shared Components

### Bottom Navigation (Rider App)
```
┌─────────────────────────┐
│ [🏠] [📋] [💳] [👤]    │
│ Home  Trips  Pay Profile│
└─────────────────────────┘
```

### Bottom Navigation (Driver App)
```
┌─────────────────────────┐
│ [🏠] [🚗] [💰] [👤]    │
│ Home Trips Earn Profile │
└─────────────────────────┘
```

### Bottom Sheet Patterns
- **Peek Height**: 120px
- **Half Expanded**: 50% screen
- **Fully Expanded**: 90% screen
- **Handle**: Centered, 40x4px
- **Backdrop**: Black 40% opacity
- **Swipe Gestures**: Up/down to resize

### Loading States
- **Skeleton Screens**: Show content structure
- **Shimmer Effect**: Animated gradient
- **Spinners**: Only for instant actions
- **Progress Bars**: For multi-step processes

---

## 📏 Design Specifications

### Screen Dimensions
- **Design Canvas**: 375x812px (iPhone X)
- **Safe Area**: Account for notches, navigation
- **Touch Targets**: Minimum 44x44px
- **Padding**: 16px edges (mobile)

### Component Sizing
- **Buttons**: 48px height minimum
- **Input Fields**: 48px height
- **Cards**: 16px padding, 12px radius
- **Icons**: 24px default, 20px small, 32px large

### Spacing
- **Vertical Rhythm**: 8px grid
- **Section Spacing**: 24px
- **Card Spacing**: 12px between
- **Content Padding**: 16px

---

*This mobile app design creates a world-class rideshare experience with speed, clarity, and delight at every step.*
