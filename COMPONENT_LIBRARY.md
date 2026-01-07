# Khataf Component Library
## Reusable UI Components for Web & Mobile

---

## 📚 Component Index

### Foundation
- Colors & Gradients
- Typography
- Icons
- Spacing & Layout

### Basic Components
- Buttons
- Inputs & Forms
- Cards
- Badges & Labels
- Avatars
- Dividers

### Navigation
- Navigation Bar
- Bottom Navigation
- Tabs
- Breadcrumbs
- Pagination

### Feedback
- Alerts & Notifications
- Toasts
- Loading States
- Progress Indicators
- Empty States
- Error States

### Overlays
- Modals
- Bottom Sheets
- Drawers
- Tooltips
- Popovers

### Data Display
- Tables
- Lists
- Stats Cards
- Charts
- Maps
- Timeline

### Specialized
- Rating Stars
- Price Display
- Trip Cards
- Driver Cards
- Vehicle Selector
- Location Picker

---

## 🎨 BASIC COMPONENTS

### 1. Buttons

#### Primary Button
**Usage**: Main call-to-action, most important actions

```jsx
// React Component
<Button variant="primary" size="md">
  Request Ride
</Button>
```

```css
.btn-primary {
  background: var(--khataf-primary);
  color: var(--khataf-white);
  padding: 14px 24px;
  border-radius: var(--radius-md);
  font-weight: var(--weight-semibold);
  font-size: var(--text-body);
  border: none;
  box-shadow: var(--shadow-primary);
  transition: var(--transition-all);
  cursor: pointer;
}

.btn-primary:hover {
  background: var(--khataf-primary-dark);
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.btn-primary:active {
  transform: translateY(0);
  box-shadow: var(--shadow-md);
}

.btn-primary:focus {
  outline: 2px solid var(--khataf-primary);
  outline-offset: 2px;
}

.btn-primary:disabled {
  background: var(--khataf-gray-300);
  color: var(--khataf-gray-500);
  cursor: not-allowed;
  box-shadow: none;
  transform: none;
}
```

**Sizes**:
```css
.btn-sm { padding: 8px 16px; font-size: 14px; }
.btn-md { padding: 14px 24px; font-size: 16px; }
.btn-lg { padding: 18px 32px; font-size: 18px; }
.btn-xl { padding: 22px 40px; font-size: 20px; }

.btn-full { width: 100%; }
```

#### Secondary Button
**Usage**: Secondary actions, less emphasis

```css
.btn-secondary {
  background: var(--khataf-white);
  color: var(--khataf-primary);
  border: 2px solid var(--khataf-primary);
  /* Same sizing as primary */
}

.btn-secondary:hover {
  background: var(--khataf-primary-pale);
}
```

#### Outline Button
**Usage**: Tertiary actions, minimal emphasis

```css
.btn-outline {
  background: transparent;
  color: var(--khataf-gray-700);
  border: 2px solid var(--khataf-gray-300);
}

.btn-outline:hover {
  border-color: var(--khataf-gray-500);
  background: var(--khataf-gray-50);
}
```

#### Text Button
**Usage**: Minimal actions, links

```css
.btn-text {
  background: transparent;
  color: var(--khataf-primary);
  border: none;
  padding: 8px 12px;
  box-shadow: none;
}

.btn-text:hover {
  background: var(--khataf-primary-pale);
  transform: none;
}
```

#### Icon Button
**Usage**: Actions with icons only

```css
.btn-icon {
  width: 44px;
  height: 44px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-full);
}

.btn-icon-sm { width: 32px; height: 32px; }
.btn-icon-lg { width: 56px; height: 56px; }
```

#### Floating Action Button (FAB)
**Usage**: Primary action in mobile apps

```css
.btn-fab {
  width: 56px;
  height: 56px;
  border-radius: var(--radius-full);
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 100;
  box-shadow: var(--shadow-xl);
}

.btn-fab:hover {
  box-shadow: var(--shadow-2xl);
  transform: scale(1.1);
}
```

**React Example**:
```jsx
const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  icon = null,
  loading = false,
  disabled = false,
  onClick
}) => {
  const classes = [
    'btn',
    `btn-${variant}`,
    `btn-${size}`,
    fullWidth && 'btn-full',
    loading && 'btn-loading'
  ].filter(Boolean).join(' ');

  return (
    <button
      className={classes}
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading && <Spinner size="sm" />}
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
};
```

---

### 2. Input Fields

#### Text Input
**Usage**: Single-line text entry

```jsx
<Input
  label="Name"
  placeholder="Enter your name"
  type="text"
  required
  helperText="First and last name"
/>
```

```css
.input-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  margin-bottom: var(--space-md);
}

.input-label {
  font-size: var(--text-body-small);
  font-weight: var(--weight-medium);
  color: var(--khataf-gray-700);
}

.input-label-required::after {
  content: ' *';
  color: var(--color-error);
}

.input-field {
  background: var(--khataf-gray-50);
  border: 2px solid var(--khataf-gray-200);
  border-radius: var(--radius-md);
  padding: 12px 16px;
  font-size: var(--text-body);
  color: var(--khataf-gray-900);
  transition: var(--transition-all);
  width: 100%;
}

.input-field:focus {
  outline: none;
  border-color: var(--khataf-primary);
  background: var(--khataf-white);
  box-shadow: 0 0 0 4px var(--khataf-primary-pale);
}

.input-field:disabled {
  background: var(--khataf-gray-100);
  color: var(--khataf-gray-500);
  cursor: not-allowed;
}

.input-field.error {
  border-color: var(--color-error);
}

.input-field.success {
  border-color: var(--color-success);
}

.input-helper {
  font-size: var(--text-caption);
  color: var(--khataf-gray-600);
}

.input-error {
  font-size: var(--text-caption);
  color: var(--color-error);
  display: flex;
  align-items: center;
  gap: 4px;
}
```

#### Input with Icon
```jsx
<Input
  label="Phone Number"
  icon="phone"
  iconPosition="left"
  placeholder="+971 50 123 4567"
/>
```

```css
.input-with-icon {
  position: relative;
}

.input-icon-left .input-field {
  padding-left: 44px;
}

.input-icon-right .input-field {
  padding-right: 44px;
}

.input-icon {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  color: var(--khataf-gray-500);
  pointer-events: none;
}

.input-icon-left .input-icon {
  left: 14px;
}

.input-icon-right .input-icon {
  right: 14px;
}
```

#### Search Input
```css
.search-input {
  position: relative;
}

.search-input .input-field {
  padding-left: 44px;
  padding-right: 44px;
  border-radius: var(--radius-full);
}

.search-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--khataf-gray-500);
}

.search-clear {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  background: var(--khataf-gray-200);
  border-radius: var(--radius-full);
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  opacity: 0;
  transition: var(--transition-all);
}

.search-input:hover .search-clear,
.search-input:focus-within .search-clear {
  opacity: 1;
}
```

#### Textarea
```css
.textarea-field {
  min-height: 120px;
  resize: vertical;
  font-family: var(--font-primary);
  line-height: var(--line-height-normal);
}
```

#### Select Dropdown
```css
.select-field {
  appearance: none;
  background-image: url("data:image/svg+xml...");
  background-repeat: no-repeat;
  background-position: right 12px center;
  padding-right: 40px;
}
```

---

### 3. Cards

#### Basic Card
**Usage**: Container for related content

```jsx
<Card>
  <CardHeader>
    <CardTitle>Trip Details</CardTitle>
  </CardHeader>
  <CardBody>
    Content goes here
  </CardBody>
  <CardFooter>
    <Button>Action</Button>
  </CardFooter>
</Card>
```

```css
.card {
  background: var(--khataf-white);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  overflow: hidden;
  transition: var(--transition-all);
}

.card:hover {
  box-shadow: var(--shadow-lg);
  transform: translateY(-2px);
}

.card-header {
  padding: var(--space-lg);
  border-bottom: 1px solid var(--khataf-gray-200);
}

.card-title {
  font-size: var(--text-h4);
  font-weight: var(--weight-semibold);
  color: var(--khataf-gray-900);
  margin: 0;
}

.card-subtitle {
  font-size: var(--text-body-small);
  color: var(--khataf-gray-600);
  margin-top: var(--space-xs);
}

.card-body {
  padding: var(--space-lg);
}

.card-footer {
  padding: var(--space-lg);
  border-top: 1px solid var(--khataf-gray-200);
  background: var(--khataf-gray-50);
  display: flex;
  gap: var(--space-sm);
  justify-content: flex-end;
}

/* Card Variants */
.card-interactive {
  cursor: pointer;
}

.card-selected {
  border: 2px solid var(--khataf-primary);
  box-shadow: var(--shadow-primary);
}

.card-flat {
  box-shadow: none;
  border: 1px solid var(--khataf-gray-200);
}
```

#### Stat Card
**Usage**: Display key metrics

```jsx
<StatCard
  value="$45.20"
  label="Today's Earnings"
  icon="dollar"
  trend="+12%"
  trendDirection="up"
/>
```

```css
.stat-card {
  background: linear-gradient(135deg, var(--khataf-primary), var(--khataf-primary-dark));
  color: var(--khataf-white);
  padding: var(--space-xl);
  border-radius: var(--radius-xl);
  position: relative;
  overflow: hidden;
}

.stat-card::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
}

.stat-value {
  font-size: var(--text-display);
  font-weight: var(--weight-bold);
  line-height: 1;
  margin-bottom: var(--space-xs);
}

.stat-label {
  font-size: var(--text-body);
  opacity: 0.9;
  margin-bottom: var(--space-md);
}

.stat-trend {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  font-size: var(--text-body-small);
  font-weight: var(--weight-medium);
}

.stat-trend-up { color: var(--color-success); }
.stat-trend-down { color: var(--color-error); }
```

---

### 4. Badges & Labels

#### Badge
**Usage**: Status indicators, counts

```jsx
<Badge variant="success">Active</Badge>
<Badge variant="warning" count={5} />
<Badge variant="primary" dot />
```

```css
.badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px 8px;
  border-radius: var(--radius-sm);
  font-size: var(--text-caption);
  font-weight: var(--weight-semibold);
  line-height: 1;
  white-space: nowrap;
}

.badge-primary {
  background: var(--khataf-primary-pale);
  color: var(--khataf-primary-dark);
}

.badge-success {
  background: rgba(0, 210, 160, 0.1);
  color: var(--color-success);
}

.badge-warning {
  background: rgba(255, 217, 61, 0.2);
  color: #E6A800;
}

.badge-error {
  background: rgba(255, 107, 107, 0.1);
  color: var(--color-error);
}

.badge-dot {
  width: 8px;
  height: 8px;
  padding: 0;
  border-radius: var(--radius-full);
}

.badge-pill {
  border-radius: var(--radius-full);
  padding: 4px 12px;
}

/* Badge positioning (for icons/avatars) */
.badge-container {
  position: relative;
  display: inline-block;
}

.badge-positioned {
  position: absolute;
  top: -4px;
  right: -4px;
}
```

#### Status Label
```css
.status-label {
  display: inline-flex;
  align-items: center;
  gap: var(--space-xs);
  padding: 6px 12px;
  border-radius: var(--radius-md);
  font-size: var(--text-body-small);
  font-weight: var(--weight-medium);
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: var(--radius-full);
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
```

---

### 5. Avatars

```jsx
<Avatar
  src="/user.jpg"
  alt="Sarah Johnson"
  size="md"
  status="online"
/>
```

```css
.avatar {
  position: relative;
  display: inline-block;
  border-radius: var(--radius-full);
  overflow: hidden;
  background: var(--khataf-gray-200);
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-initials {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background: var(--khataf-primary);
  color: var(--khataf-white);
  font-weight: var(--weight-semibold);
}

/* Sizes */
.avatar-xs { width: 24px; height: 24px; font-size: 10px; }
.avatar-sm { width: 32px; height: 32px; font-size: 12px; }
.avatar-md { width: 48px; height: 48px; font-size: 16px; }
.avatar-lg { width: 64px; height: 64px; font-size: 24px; }
.avatar-xl { width: 96px; height: 96px; font-size: 32px; }

/* Status indicator */
.avatar-status {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 25%;
  height: 25%;
  border-radius: var(--radius-full);
  border: 2px solid var(--khataf-white);
}

.status-online { background: var(--color-success); }
.status-offline { background: var(--khataf-gray-400); }
.status-busy { background: var(--color-error); }
.status-away { background: var(--color-warning); }
```

---

## 🧭 NAVIGATION COMPONENTS

### 1. Navigation Bar (Desktop)

```jsx
<Navbar>
  <NavbarBrand>
    <Logo />
  </NavbarBrand>
  <NavbarMenu>
    <NavLink href="/dashboard">Dashboard</NavLink>
    <NavLink href="/trips">Trips</NavLink>
    <NavLink href="/account">Account</NavLink>
  </NavbarMenu>
  <NavbarActions>
    <NotificationIcon count={3} />
    <UserMenu />
  </NavbarActions>
</Navbar>
```

```css
.navbar {
  position: sticky;
  top: 0;
  z-index: 1000;
  height: 72px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  box-shadow: var(--shadow-sm);
  display: flex;
  align-items: center;
  padding: 0 var(--space-xl);
}

.navbar-brand {
  flex-shrink: 0;
  margin-right: var(--space-xl);
}

.navbar-menu {
  display: flex;
  gap: var(--space-md);
  flex: 1;
}

.nav-link {
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius-md);
  color: var(--khataf-gray-700);
  font-weight: var(--weight-medium);
  text-decoration: none;
  transition: var(--transition-all);
}

.nav-link:hover {
  background: var(--khataf-gray-100);
  color: var(--khataf-gray-900);
}

.nav-link-active {
  background: var(--khataf-primary-pale);
  color: var(--khataf-primary);
}

.navbar-actions {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}
```

### 2. Bottom Navigation (Mobile)

```jsx
<BottomNav>
  <BottomNavItem icon="home" label="Home" active />
  <BottomNavItem icon="list" label="Trips" />
  <BottomNavItem icon="wallet" label="Payment" />
  <BottomNavItem icon="user" label="Account" />
</BottomNav>
```

```css
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 64px;
  background: var(--khataf-white);
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: space-around;
  z-index: 1000;
  padding-bottom: env(safe-area-inset-bottom);
}

.bottom-nav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  color: var(--khataf-gray-600);
  text-decoration: none;
  transition: var(--transition-color);
}

.bottom-nav-item-icon {
  width: 24px;
  height: 24px;
  transition: var(--transition-transform);
}

.bottom-nav-item-label {
  font-size: 11px;
  font-weight: var(--weight-medium);
}

.bottom-nav-item-active {
  color: var(--khataf-primary);
}

.bottom-nav-item-active .bottom-nav-item-icon {
  transform: scale(1.1);
}
```

### 3. Tabs

```jsx
<Tabs defaultValue="past">
  <TabList>
    <Tab value="past">Past Trips</Tab>
    <Tab value="scheduled">Scheduled</Tab>
  </TabList>
  <TabPanel value="past">
    {/* Past trips content */}
  </TabPanel>
  <TabPanel value="scheduled">
    {/* Scheduled trips content */}
  </TabPanel>
</Tabs>
```

```css
.tab-list {
  display: flex;
  border-bottom: 2px solid var(--khataf-gray-200);
  gap: var(--space-md);
}

.tab {
  padding: var(--space-md) var(--space-lg);
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  margin-bottom: -2px;
  color: var(--khataf-gray-600);
  font-weight: var(--weight-medium);
  cursor: pointer;
  transition: var(--transition-all);
}

.tab:hover {
  color: var(--khataf-gray-900);
}

.tab-active {
  color: var(--khataf-primary);
  border-bottom-color: var(--khataf-primary);
}

.tab-panel {
  padding: var(--space-lg) 0;
}
```

---

## 📢 FEEDBACK COMPONENTS

### 1. Toast Notification

```jsx
<Toast
  variant="success"
  title="Ride Confirmed!"
  message="Ahmed will pick you up in 3 minutes"
  duration={5000}
  onClose={handleClose}
/>
```

```css
.toast {
  position: fixed;
  top: var(--space-lg);
  right: var(--space-lg);
  min-width: 320px;
  max-width: 480px;
  background: var(--khataf-white);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-xl);
  padding: var(--space-md);
  display: flex;
  gap: var(--space-md);
  animation: slideInRight 300ms ease-out;
  z-index: 10000;
}

@keyframes slideInRight {
  from {
    transform: translateX(400px);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.toast-icon {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
}

.toast-success .toast-icon {
  background: rgba(0, 210, 160, 0.1);
  color: var(--color-success);
}

.toast-error .toast-icon {
  background: rgba(255, 107, 107, 0.1);
  color: var(--color-error);
}

.toast-warning .toast-icon {
  background: rgba(255, 217, 61, 0.2);
  color: #E6A800;
}

.toast-info .toast-icon {
  background: rgba(79, 142, 247, 0.1);
  color: var(--color-info);
}

.toast-content {
  flex: 1;
}

.toast-title {
  font-weight: var(--weight-semibold);
  color: var(--khataf-gray-900);
  margin-bottom: 4px;
}

.toast-message {
  font-size: var(--text-body-small);
  color: var(--khataf-gray-600);
}

.toast-close {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--khataf-gray-500);
}

.toast-close:hover {
  background: var(--khataf-gray-100);
}

/* Mobile positioning */
@media (max-width: 768px) {
  .toast {
    top: auto;
    bottom: calc(64px + var(--space-lg)); /* Above bottom nav */
    left: var(--space-md);
    right: var(--space-md);
    min-width: auto;
  }
}
```

### 2. Loading States

#### Spinner
```css
.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid var(--khataf-gray-200);
  border-top-color: var(--khataf-primary);
  border-radius: var(--radius-full);
  animation: spin 800ms linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.spinner-sm { width: 16px; height: 16px; border-width: 2px; }
.spinner-lg { width: 64px; height: 64px; border-width: 6px; }
```

#### Skeleton Screen
```css
.skeleton {
  background: linear-gradient(
    90deg,
    var(--khataf-gray-200) 0%,
    var(--khataf-gray-100) 50%,
    var(--khataf-gray-200) 100%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s ease-in-out infinite;
  border-radius: var(--radius-md);
}

@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

.skeleton-text {
  height: 16px;
  margin-bottom: 8px;
}

.skeleton-heading {
  height: 24px;
  width: 60%;
  margin-bottom: 16px;
}

.skeleton-avatar {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-full);
}

.skeleton-card {
  height: 200px;
}
```

#### Progress Bar
```jsx
<ProgressBar value={75} max={100} />
```

```css
.progress-bar {
  width: 100%;
  height: 8px;
  background: var(--khataf-gray-200);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--khataf-primary);
  border-radius: var(--radius-full);
  transition: width 300ms ease-out;
}

/* Indeterminate state */
.progress-indeterminate .progress-fill {
  width: 30%;
  animation: indeterminate 1.5s ease-in-out infinite;
}

@keyframes indeterminate {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(400%); }
}

/* Gradient progress */
.progress-gradient .progress-fill {
  background: linear-gradient(
    90deg,
    var(--khataf-primary),
    var(--khataf-secondary)
  );
}
```

### 3. Empty States

```jsx
<EmptyState
  icon="inbox"
  title="No trips yet"
  message="Your trip history will appear here"
  action={<Button>Book Your First Ride</Button>}
/>
```

```css
.empty-state {
  text-align: center;
  padding: var(--space-4xl) var(--space-xl);
}

.empty-state-icon {
  width: 120px;
  height: 120px;
  margin: 0 auto var(--space-xl);
  color: var(--khataf-gray-300);
}

.empty-state-title {
  font-size: var(--text-h3);
  font-weight: var(--weight-semibold);
  color: var(--khataf-gray-900);
  margin-bottom: var(--space-sm);
}

.empty-state-message {
  font-size: var(--text-body);
  color: var(--khataf-gray-600);
  margin-bottom: var(--space-xl);
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
}
```

---

## 🔄 OVERLAY COMPONENTS

### 1. Modal

```jsx
<Modal isOpen={isOpen} onClose={handleClose}>
  <ModalHeader>
    <ModalTitle>Confirm Cancellation</ModalTitle>
  </ModalHeader>
  <ModalBody>
    Are you sure you want to cancel this ride?
  </ModalBody>
  <ModalFooter>
    <Button variant="outline" onClick={handleClose}>
      No, Keep It
    </Button>
    <Button variant="error" onClick={handleCancel}>
      Yes, Cancel
    </Button>
  </ModalFooter>
</Modal>
```

```css
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(10, 14, 39, 0.7);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  animation: fadeIn 200ms ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.modal {
  background: var(--khataf-white);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-2xl);
  max-width: 480px;
  width: 90%;
  max-height: 90vh;
  overflow: hidden;
  animation: slideUp 300ms ease-out;
}

@keyframes slideUp {
  from {
    transform: translateY(40px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.modal-header {
  padding: var(--space-xl);
  border-bottom: 1px solid var(--khataf-gray-200);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.modal-title {
  font-size: var(--text-h4);
  font-weight: var(--weight-semibold);
  margin: 0;
}

.modal-close {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--khataf-gray-600);
}

.modal-close:hover {
  background: var(--khataf-gray-100);
}

.modal-body {
  padding: var(--space-xl);
  overflow-y: auto;
}

.modal-footer {
  padding: var(--space-xl);
  border-top: 1px solid var(--khataf-gray-200);
  display: flex;
  gap: var(--space-sm);
  justify-content: flex-end;
}
```

### 2. Bottom Sheet (Mobile)

```jsx
<BottomSheet isOpen={isOpen} onClose={handleClose}>
  <BottomSheetHeader>
    <BottomSheetHandle />
    <BottomSheetTitle>Select Ride Type</BottomSheetTitle>
  </BottomSheetHeader>
  <BottomSheetBody>
    {/* Content */}
  </BottomSheetBody>
</BottomSheet>
```

```css
.bottom-sheet-overlay {
  position: fixed;
  inset: 0;
  background: rgba(10, 14, 39, 0.5);
  z-index: 9998;
  animation: fadeIn 200ms ease-out;
}

.bottom-sheet {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: var(--khataf-white);
  border-radius: var(--radius-xl) var(--radius-xl) 0 0;
  z-index: 9999;
  max-height: 90vh;
  animation: slideUpSheet 300ms ease-out;
  padding-bottom: env(safe-area-inset-bottom);
}

@keyframes slideUpSheet {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}

.bottom-sheet-header {
  padding: var(--space-md) var(--space-xl);
  border-bottom: 1px solid var(--khataf-gray-200);
}

.bottom-sheet-handle {
  width: 40px;
  height: 4px;
  background: var(--khataf-gray-300);
  border-radius: var(--radius-full);
  margin: 0 auto var(--space-md);
}

.bottom-sheet-title {
  font-size: var(--text-h4);
  font-weight: var(--weight-semibold);
  text-align: center;
}

.bottom-sheet-body {
  padding: var(--space-lg) var(--space-xl);
  overflow-y: auto;
  max-height: calc(90vh - 100px);
}

/* Snap heights */
.bottom-sheet-peek { max-height: 40vh; }
.bottom-sheet-half { max-height: 50vh; }
.bottom-sheet-full { max-height: 90vh; }
```

---

## 🎯 SPECIALIZED COMPONENTS

### 1. Rating Stars

```jsx
<Rating value={4.5} max={5} readonly />
<Rating value={rating} onChange={setRating} />
```

```css
.rating {
  display: inline-flex;
  gap: 4px;
}

.star {
  width: 24px;
  height: 24px;
  cursor: pointer;
  color: var(--khataf-gray-300);
  transition: var(--transition-color);
}

.star-filled {
  color: #FFD700;
}

.star-half {
  position: relative;
  overflow: hidden;
}

.star-half::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  width: 50%;
  height: 100%;
  background: #FFD700;
}

.rating-readonly .star {
  cursor: default;
}
```

### 2. Price Display

```jsx
<Price
  amount={13.20}
  currency="USD"
  size="lg"
  showCurrency
/>
```

```css
.price {
  font-weight: var(--weight-bold);
  font-family: var(--font-mono);
  color: var(--khataf-gray-900);
}

.price-sm { font-size: var(--text-body-small); }
.price-md { font-size: var(--text-h4); }
.price-lg { font-size: var(--text-h2); }
.price-xl { font-size: var(--text-display); }

.price-currency {
  font-size: 0.7em;
  font-weight: var(--weight-medium);
  color: var(--khataf-gray-600);
  margin-right: 2px;
}

.price-highlight {
  color: var(--khataf-primary);
}

.price-discount {
  position: relative;
  color: var(--khataf-gray-500);
}

.price-discount::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: 2px;
  background: var(--color-error);
}
```

### 3. Trip Card

```jsx
<TripCard
  destination="Dubai Mall"
  route="Downtown → Dubai Mall"
  date="2:30 PM"
  price="$13.20"
  driver={{ name: "Ahmed", rating: 4.9 }}
  status="completed"
  onView={handleView}
/>
```

```css
.trip-card {
  background: var(--khataf-white);
  border-radius: var(--radius-lg);
  padding: var(--space-md);
  border: 1px solid var(--khataf-gray-200);
  transition: var(--transition-all);
  cursor: pointer;
}

.trip-card:hover {
  border-color: var(--khataf-primary);
  box-shadow: var(--shadow-md);
}

.trip-card-header {
  display: flex;
  justify-content: space-between;
  align-items: start;
  margin-bottom: var(--space-sm);
}

.trip-destination {
  font-weight: var(--weight-semibold);
  font-size: var(--text-body);
  color: var(--khataf-gray-900);
}

.trip-price {
  font-weight: var(--weight-bold);
  font-size: var(--text-h5);
  color: var(--khataf-primary);
}

.trip-route {
  color: var(--khataf-gray-600);
  font-size: var(--text-body-small);
  margin-bottom: var(--space-xs);
}

.trip-meta {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  font-size: var(--text-caption);
  color: var(--khataf-gray-500);
}

.trip-status {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
```

---

## 📱 MOBILE-SPECIFIC PATTERNS

### Pull to Refresh
```css
.pull-to-refresh {
  position: relative;
  overflow: auto;
  -webkit-overflow-scrolling: touch;
}

.pull-refresh-indicator {
  position: absolute;
  top: -60px;
  left: 50%;
  transform: translateX(-50%);
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: var(--transition-all);
}

.pull-refresh-active {
  top: 20px;
}
```

### Swipeable Card
```css
.swipeable-card {
  position: relative;
  touch-action: pan-y;
  transition: transform 200ms ease-out;
}

.swipeable-card-actions {
  position: absolute;
  top: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  padding: 0 var(--space-md);
}

.swipe-action-left {
  left: 0;
  background: var(--color-success);
}

.swipe-action-right {
  right: 0;
  background: var(--color-error);
}
```

---

## 🎨 USAGE EXAMPLES

### Complete Booking Form
```jsx
<Card>
  <CardHeader>
    <CardTitle>Book a Ride</CardTitle>
  </CardHeader>
  <CardBody>
    <Input
      label="Pickup Location"
      icon="map-pin"
      placeholder="Current location"
      value={pickup}
      onChange={setPickup}
    />

    <Input
      label="Dropoff Location"
      icon="map-pin"
      placeholder="Where to?"
      value={dropoff}
      onChange={setDropoff}
      required
    />

    <div className="ride-options">
      {rideTypes.map(ride => (
        <Card
          key={ride.id}
          className={selected === ride.id ? 'card-selected' : ''}
          onClick={() => setSelected(ride.id)}
        >
          <div className="ride-type-icon">{ride.icon}</div>
          <div className="ride-type-name">{ride.name}</div>
          <Price amount={ride.price} />
        </Card>
      ))}
    </div>

    <div className="payment-selector">
      <label>Payment Method</label>
      <Select value={payment} onChange={setPayment}>
        <option value="card">Visa •••• 4242</option>
        <option value="cash">Cash</option>
      </Select>
    </div>
  </CardBody>
  <CardFooter>
    <Button fullWidth size="lg" onClick={handleBook}>
      Request Ride
    </Button>
  </CardFooter>
</Card>
```

---

*This component library provides all the building blocks needed to create consistent, accessible, and delightful user interfaces across the Khataf platform.*
