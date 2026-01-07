# Khataf Design System
## Modern Rideshare Platform UI/UX Guidelines

---

## 🎨 Brand Identity

### Brand Essence
**Khataf** (meaning "Swift" in Arabic) represents speed, reliability, and modern mobility. The brand conveys trust, efficiency, and a premium yet accessible rideshare experience.

### Brand Values
- **Swift & Efficient**: Fast pickup times, optimized routes
- **Trustworthy**: Safety-first approach, verified drivers
- **Modern**: Cutting-edge technology and design
- **Accessible**: Inclusive pricing and service availability
- **Premium**: High-quality service without luxury pricing

---

## 🌈 Color System

### Primary Colors
```css
/* Primary Brand Colors */
--khataf-primary: #6C5CE7;        /* Electric Purple - Main brand color */
--khataf-primary-dark: #5443C4;   /* Deep Purple - Hover states */
--khataf-primary-light: #A29BFE;  /* Soft Purple - Backgrounds */
--khataf-primary-pale: #E8E6FC;   /* Pale Purple - Subtle backgrounds */

/* Secondary Colors */
--khataf-secondary: #00D2A0;      /* Teal Green - Success, active rides */
--khataf-secondary-dark: #00B388; /* Deep Teal - Hover states */
--khataf-secondary-light: #7FFFD4; /* Aqua - Highlights */

/* Accent Colors */
--khataf-accent-orange: #FF6B6B;  /* Coral Red - Urgent, alerts */
--khataf-accent-yellow: #FFD93D;  /* Golden Yellow - Warnings, rewards */
--khataf-accent-blue: #4F8EF7;    /* Sky Blue - Info, messages */
```

### Neutral Colors
```css
/* Grays & Neutrals */
--khataf-gray-50: #F8F9FA;
--khataf-gray-100: #F1F3F5;
--khataf-gray-200: #E9ECEF;
--khataf-gray-300: #DEE2E6;
--khataf-gray-400: #CED4DA;
--khataf-gray-500: #ADB5BD;
--khataf-gray-600: #6C757D;
--khataf-gray-700: #495057;
--khataf-gray-800: #343A40;
--khataf-gray-900: #212529;

/* Semantic Colors */
--khataf-black: #0A0E27;          /* Rich black */
--khataf-white: #FFFFFF;
```

### Functional Colors
```css
/* Status Colors */
--color-success: #00D2A0;         /* Ride confirmed, payments */
--color-warning: #FFD93D;         /* Cautions, wait times */
--color-error: #FF6B6B;           /* Cancellations, issues */
--color-info: #4F8EF7;            /* Tips, notifications */

/* Ride Status Colors */
--ride-searching: #FFD93D;        /* Finding driver */
--ride-matched: #4F8EF7;          /* Driver matched */
--ride-arriving: #A29BFE;         /* Driver en route */
--ride-active: #00D2A0;           /* Ride in progress */
--ride-completed: #6C757D;        /* Ride finished */
```

---

## 📝 Typography

### Font Families
```css
/* Primary Font - Modern Sans-Serif */
--font-primary: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;

/* Secondary Font - For emphasis */
--font-secondary: 'Poppins', sans-serif;

/* Monospace - For codes, prices */
--font-mono: 'JetBrains Mono', 'Fira Code', monospace;

/* Arabic Support */
--font-arabic: 'Tajawal', 'Dubai', sans-serif;
```

### Type Scale
```css
/* Headings */
--text-display: 56px;      /* Hero sections */
--text-h1: 40px;          /* Page titles */
--text-h2: 32px;          /* Section headers */
--text-h3: 24px;          /* Card titles */
--text-h4: 20px;          /* Subsections */
--text-h5: 16px;          /* Small headers */

/* Body Text */
--text-body-large: 18px;  /* Intro text */
--text-body: 16px;        /* Default body */
--text-body-small: 14px;  /* Supporting text */
--text-caption: 12px;     /* Labels, captions */
--text-tiny: 10px;        /* Legal, metadata */

/* Font Weights */
--weight-light: 300;
--weight-regular: 400;
--weight-medium: 500;
--weight-semibold: 600;
--weight-bold: 700;
--weight-extrabold: 800;

/* Line Heights */
--line-height-tight: 1.2;
--line-height-normal: 1.5;
--line-height-relaxed: 1.75;
```

---

## 🔲 Spacing System

### Spacing Scale (8px base)
```css
--space-xs: 4px;
--space-sm: 8px;
--space-md: 16px;
--space-lg: 24px;
--space-xl: 32px;
--space-2xl: 48px;
--space-3xl: 64px;
--space-4xl: 96px;
```

### Layout Spacing
```css
--container-padding-mobile: 16px;
--container-padding-tablet: 24px;
--container-padding-desktop: 32px;
--max-width-mobile: 480px;
--max-width-tablet: 768px;
--max-width-desktop: 1200px;
--max-width-wide: 1440px;
```

---

## 🎭 Elevation & Shadows

```css
/* Shadow System */
--shadow-xs: 0 1px 2px rgba(10, 14, 39, 0.05);
--shadow-sm: 0 2px 4px rgba(10, 14, 39, 0.08);
--shadow-md: 0 4px 8px rgba(10, 14, 39, 0.12);
--shadow-lg: 0 8px 16px rgba(10, 14, 39, 0.16);
--shadow-xl: 0 16px 32px rgba(10, 14, 39, 0.20);
--shadow-2xl: 0 24px 48px rgba(10, 14, 39, 0.24);

/* Colored Shadows (for CTAs) */
--shadow-primary: 0 8px 24px rgba(108, 92, 231, 0.3);
--shadow-success: 0 8px 24px rgba(0, 210, 160, 0.3);
```

---

## 🔄 Border Radius

```css
--radius-sm: 4px;      /* Small elements */
--radius-md: 8px;      /* Buttons, inputs */
--radius-lg: 12px;     /* Cards */
--radius-xl: 16px;     /* Modals, sheets */
--radius-2xl: 24px;    /* Large cards */
--radius-full: 9999px; /* Pills, avatars */
```

---

## 🎬 Animation & Transitions

```css
/* Timing Functions */
--ease-in: cubic-bezier(0.4, 0, 1, 1);
--ease-out: cubic-bezier(0, 0, 0.2, 1);
--ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
--ease-bounce: cubic-bezier(0.68, -0.55, 0.265, 1.55);
--ease-smooth: cubic-bezier(0.25, 0.46, 0.45, 0.94);

/* Duration */
--duration-instant: 100ms;
--duration-fast: 200ms;
--duration-normal: 300ms;
--duration-slow: 400ms;
--duration-slower: 600ms;

/* Common Transitions */
--transition-all: all var(--duration-normal) var(--ease-in-out);
--transition-color: color var(--duration-fast) var(--ease-in-out);
--transition-transform: transform var(--duration-normal) var(--ease-out);
```

### Animation Principles
- **Micro-interactions**: 100-200ms for instant feedback
- **State changes**: 200-300ms for smooth transitions
- **Page transitions**: 300-400ms for spatial understanding
- **Complex animations**: 400-600ms for dramatic effects

---

## 📱 Component Patterns

### Buttons

#### Primary Button
```css
.btn-primary {
  background: var(--khataf-primary);
  color: var(--khataf-white);
  padding: 14px 24px;
  border-radius: var(--radius-md);
  font-weight: var(--weight-semibold);
  font-size: var(--text-body);
  box-shadow: var(--shadow-primary);
  transition: var(--transition-all);
}

.btn-primary:hover {
  background: var(--khataf-primary-dark);
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.btn-primary:active {
  transform: translateY(0);
}
```

#### Button Variants
- **Primary**: Main CTAs (Request Ride, Confirm)
- **Secondary**: Secondary actions (Cancel, Back)
- **Outline**: Alternative actions
- **Text**: Minimal actions (Skip, Learn More)
- **Floating Action Button (FAB)**: Quick actions (Location, Settings)

### Cards

```css
.card {
  background: var(--khataf-white);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  box-shadow: var(--shadow-md);
  transition: var(--transition-all);
}

.card:hover {
  box-shadow: var(--shadow-lg);
  transform: translateY(-4px);
}
```

### Input Fields

```css
.input {
  background: var(--khataf-gray-50);
  border: 2px solid var(--khataf-gray-200);
  border-radius: var(--radius-md);
  padding: 12px 16px;
  font-size: var(--text-body);
  transition: var(--transition-all);
}

.input:focus {
  border-color: var(--khataf-primary);
  background: var(--khataf-white);
  box-shadow: 0 0 0 4px var(--khataf-primary-pale);
}
```

---

## 🗺️ Map Styling

### Map Theme (Dark Mode Support)
```javascript
const mapStyles = {
  light: {
    primaryColor: '#6C5CE7',
    roadColor: '#FFFFFF',
    buildingColor: '#E9ECEF',
    waterColor: '#A29BFE',
    parkColor: '#00D2A0',
  },
  dark: {
    primaryColor: '#A29BFE',
    roadColor: '#343A40',
    buildingColor: '#495057',
    waterColor: '#5443C4',
    parkColor: '#00B388',
  }
};
```

### Custom Map Elements
- **Pickup Pin**: Purple pin with pulsing animation
- **Dropoff Pin**: Teal pin with flag icon
- **Driver Marker**: Car icon with rotation based on heading
- **Route Line**: Gradient from purple to teal
- **ETA Badge**: Floating badge with estimated time

---

## 🌗 Dark Mode

### Dark Mode Colors
```css
/* Dark Mode Palette */
--khataf-dark-bg: #0A0E27;
--khataf-dark-surface: #151A35;
--khataf-dark-surface-elevated: #1E2443;
--khataf-dark-border: #2D3551;
--khataf-dark-text-primary: #FFFFFF;
--khataf-dark-text-secondary: #ADB5BD;
```

### Implementation
- Auto-detect system preference
- Manual toggle available
- Persistent user choice
- Smooth transition between modes

---

## ♿ Accessibility

### WCAG 2.1 Level AA Compliance
- **Color Contrast**: Minimum 4.5:1 for normal text, 3:1 for large text
- **Touch Targets**: Minimum 44x44px for all interactive elements
- **Focus Indicators**: Clear 2px outline with 4px offset
- **Screen Reader Support**: Proper ARIA labels and semantic HTML
- **Keyboard Navigation**: Full keyboard support for all interactions

### Inclusive Design
- **Font Size**: Minimum 16px for body text
- **Line Length**: Maximum 75 characters per line
- **Language Support**: RTL support for Arabic
- **Reduced Motion**: Respect prefers-reduced-motion
- **Color Independence**: Never rely on color alone for information

---

## 📐 Grid System

### Responsive Breakpoints
```css
--breakpoint-xs: 0px;      /* Mobile */
--breakpoint-sm: 576px;    /* Large mobile */
--breakpoint-md: 768px;    /* Tablet */
--breakpoint-lg: 1024px;   /* Desktop */
--breakpoint-xl: 1280px;   /* Large desktop */
--breakpoint-2xl: 1536px;  /* Ultra-wide */
```

### Grid Columns
- **Mobile**: 4 columns, 16px gutters
- **Tablet**: 8 columns, 20px gutters
- **Desktop**: 12 columns, 24px gutters

---

## 🎯 Icon System

### Icon Library
**Primary**: Phosphor Icons (Regular & Bold weights)
**Alternative**: Lucide Icons for consistency

### Icon Sizes
```css
--icon-xs: 16px;
--icon-sm: 20px;
--icon-md: 24px;
--icon-lg: 32px;
--icon-xl: 48px;
```

### Icon Usage
- Always pair with text labels for important actions
- Use consistent stroke width (2px)
- Provide proper alt text for decorative icons
- Animate icons for feedback (checkmarks, loading)

---

## 🎨 Illustrations & Graphics

### Style Guidelines
- **Flat Design**: Clean, minimal illustrations
- **Color Palette**: Use brand colors consistently
- **Consistency**: Uniform line weight and style
- **Purpose**: Enhance understanding, not just decoration

### Illustration Use Cases
- **Empty States**: Encouraging, helpful messages
- **Onboarding**: Step-by-step visual guides
- **Error States**: Friendly, reassuring visuals
- **Success States**: Celebratory moments

---

## 📊 Data Visualization

### Charts & Graphs
```css
/* Chart Colors */
--chart-1: #6C5CE7;  /* Primary metric */
--chart-2: #00D2A0;  /* Secondary metric */
--chart-3: #4F8EF7;  /* Tertiary metric */
--chart-4: #FFD93D;  /* Quaternary metric */
--chart-5: #FF6B6B;  /* Fifth metric */
```

### Principles
- Clear labels and legends
- Responsive sizing
- Interactive tooltips
- Accessibility considerations (patterns + colors)

---

## 🔐 Security & Trust Elements

### Trust Indicators
- **Verified Badges**: Green checkmark for verified drivers
- **Rating Stars**: Clear 5-star rating system
- **Safety Indicators**: SOS button, trip sharing
- **Privacy Indicators**: Data encryption badges

### Visual Hierarchy for Safety
- SOS button: Always visible, distinct color (red)
- Share Trip: Prominent placement
- Driver Info: Clear photo, name, rating, vehicle details

---

## 📱 Mobile-Specific Patterns

### Bottom Sheet
- **Height**: 40%, 60%, 90% of screen
- **Handle**: 40px wide, 4px tall, centered
- **Swipe Gesture**: Smooth spring animation
- **Backdrop**: Semi-transparent overlay

### Navigation
- **Bottom Tab Bar**: 5 items max, 56px height
- **Floating Action Button**: 56px diameter, 16px from edges
- **Top App Bar**: 56px height, title + actions

### Touch Interactions
- **Tap**: Instant feedback (ripple effect)
- **Long Press**: Secondary menu (haptic feedback)
- **Swipe**: Dismissible items (cards, notifications)
- **Pull to Refresh**: Standard iOS/Android patterns

---

## 💻 Web-Specific Patterns

### Desktop Layout
- **Sidebar Navigation**: 280px width, collapsible
- **Main Content**: Max 1200px width, centered
- **Map View**: 60% width, sticky position
- **Details Panel**: 40% width, scrollable

### Responsive Behavior
- **Mobile First**: Design for mobile, enhance for desktop
- **Breakpoint Strategy**: Content reflow, not hide
- **Touch + Mouse**: Support both input methods
- **Progressive Enhancement**: Core features work everywhere

---

## 🎁 Premium Features UI

### Premium Tier Indicators
```css
.premium-badge {
  background: linear-gradient(135deg, #FFD700, #FFA500);
  color: #0A0E27;
  padding: 4px 12px;
  border-radius: var(--radius-full);
  font-weight: var(--weight-bold);
  font-size: var(--text-caption);
  box-shadow: 0 2px 8px rgba(255, 215, 0, 0.3);
}
```

### Premium Features
- **Gold Accent Color**: #FFD700 for premium elements
- **Exclusive Icons**: Crown, star for premium status
- **Priority Indicators**: Fast-track badges
- **Luxury Feel**: Refined shadows, smooth animations

---

## 🌍 Localization & RTL Support

### RTL (Right-to-Left) Support
```css
[dir="rtl"] {
  /* Flip layout for Arabic */
  .container {
    direction: rtl;
  }

  /* Mirror icons */
  .icon-arrow {
    transform: scaleX(-1);
  }
}
```

### Multi-language Typography
- **Arabic**: Tajawal font, larger line height
- **English**: Inter font, standard spacing
- **Numbers**: Always LTR (even in RTL)

---

## 📋 Design Checklist

### Before Implementation
- [ ] Color contrast meets WCAG AA
- [ ] Touch targets are 44x44px minimum
- [ ] Typography scale is consistent
- [ ] Spacing follows 8px grid
- [ ] Icons are properly labeled
- [ ] Dark mode is designed
- [ ] RTL layout is considered
- [ ] Loading states are defined
- [ ] Error states are designed
- [ ] Empty states are helpful
- [ ] Success states are celebratory
- [ ] Animations are meaningful
- [ ] Responsive breakpoints are tested
- [ ] Accessibility is validated

---

## 🚀 Design Principles

1. **Speed First**: Every interaction should feel instant
2. **Clarity Over Cleverness**: Users should never be confused
3. **Consistent but Flexible**: Follow patterns, break them when needed
4. **Delightful Details**: Micro-interactions matter
5. **Trust Through Transparency**: Always show what's happening
6. **Accessible by Default**: Design for everyone from the start
7. **Mobile-First Mindset**: Most users are on mobile
8. **Data-Driven Design**: Use analytics to inform decisions

---

*This design system is a living document. Update it as the product evolves.*
