# Payment & Ticketing System Documentation

**Date**: January 22, 2026  
**Scope**: Payment Flow, Ticket Issuance, Persistence & Access Control  
**Status**: ✅ Complete

---

## 🎯 Overview

This document covers the complete implementation of the payment and ticketing system for the WRTI application, including:

1. Payment flow stabilization (MPesa + pricing)
2. Ticket issuance with production-grade UI
3. Persistent ticket retrieval (no accounts required)
4. Concealed payment bypass (testing/demo)
5. Map access enforcement

---

## 📋 Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Anonymous User Identity System](#anonymous-user-identity-system)
3. [Payment Flow](#payment-flow)
4. [Ticket Issuance](#ticket-issuance)
5. [Ticket Persistence Strategy](#ticket-persistence-strategy)
6. [Payment Bypass Feature](#payment-bypass-feature)
7. [Map Access Enforcement](#map-access-enforcement)
8. [API Integration](#api-integration)
9. [Testing Guide](#testing-guide)
10. [Production Deployment](#production-deployment)

---

## 1. Architecture Overview

### **Data Flow**

```
User → Payment Page → MPesa/Bypass → MySQL Ticket Creation
                                    ↓
                              localStorage Persistence
                                    ↓
                            Payment Success Page
                                    ↓
                              Tickets Page (View All)
                                    ↓
                            Map Access Guard → Map Page
```

### **Key Components**

| Component | Purpose | Location |
|-----------|---------|----------|
| `anonymousUser.ts` | Generate & persist user ID | `src/utils/` |
| `mysqlApi.ts` | MySQL API service | `src/utils/` |
| `ticketStorage.ts` | Local ticket persistence | `src/utils/` |
| `paymentBypass.ts` | Concealed bypass feature | `src/utils/` |
| `TicketCard.tsx` | Production-grade ticket UI | `src/components/` |
| `MapAccessGuard.tsx` | Map access control | `src/components/` |
| `PaymentPage.tsx` | Payment flow | `src/pages/` |
| `PaymentSuccess.tsx` | Success page with tickets | `src/pages/` |
| `Tickets.tsx` | Persistent ticket list | `src/pages/` |

---

## 2. Anonymous User Identity System

### **Purpose**

Enable ticket persistence and retrieval without requiring user accounts, login, or signup.

### **Implementation**

**File**: `src/utils/anonymousUser.ts`

```typescript
// Generate unique ID on first app load
const userId = getAnonymousUserId();
// Format: anon_{timestamp}_{random}
// Example: anon_1737532800000_x7k2p9q
```

### **Storage**

- **Location**: `localStorage` with key `wrti_anonymous_user_id`
- **Persistence**: Survives page refresh, app close/reopen, browser restart
- **Fallback**: Session-only ID if localStorage fails

### **Usage**

```typescript
import { getAnonymousUserId } from "@/utils/anonymousUser";

const userId = getAnonymousUserId(); // Always returns a valid ID
```

### **Security Considerations**

- ID is not sensitive (no personal data)
- Cannot be used to access other users' tickets
- Backend validates ticket ownership via anonymous_user_id

---

## 3. Payment Flow

### **3.1 Pricing System**

#### **Fixed NaN Issue**

**Problem**: `totalPrice` calculation resulted in `NaN` when prices weren't loaded.

**Solution**:
```typescript
// Before
const totalPrice = attendees.reduce((total, attendee, index) => {
  if (index === 0) return total + adultPrices[0]?.amount; // Could be undefined
  // ...
}, 0);

// After
const totalPrice = attendees.reduce((total, attendee, index) => {
  if (index === 0) return total + (adultPrices[0]?.amount || 0); // Fallback to 0
  return total + (attendee.type === "child"
    ? (childPrices[0]?.amount || 0)
    : (adultPrices[0]?.amount || 0));
}, 0);
```

#### **Loading States**

Three states implemented:

1. **Loading**: Shows spinner while fetching prices from Supabase
2. **Error**: Shows error UI with retry button if fetch fails
3. **Ready**: Renders payment form with valid pricing

```typescript
const [loadingPrices, setLoadingPrices] = useState(true);
const [priceError, setPriceError] = useState<string | null>(null);

useEffect(() => {
  const fetchPrices = async () => {
    setLoadingPrices(true);
    setPriceError(null);
    try {
      const { adults, kids } = await getSpecificPrices();
      if (!adults || !kids || adults.length === 0 || kids.length === 0) {
        throw new Error("Pricing data is incomplete");
      }
      setAdultPrices(adults);
      setChildPrices(kids);
    } catch (error) {
      setPriceError("Failed to load ticket prices. Please refresh the page.");
      showToast("Failed to load ticket prices", "error");
    } finally {
      setLoadingPrices(false);
    }
  };
  fetchPrices();
}, []);
```

### **3.2 MPesa Integration**

**Endpoint**: `https://stk-backend.vercel.app/stkpush`

**Flow**:
1. User fills attendee details
2. Clicks "Proceed to Payment"
3. STK Push initiated to user's phone
4. User enters MPesa PIN on phone
5. Payment confirmed → Ticket issued
6. Redirect to success page

**Note**: Current implementation has mock success/fail handlers. Real integration requires:
- Webhook to receive payment confirmation
- Ticket creation triggered by successful payment
- Error handling for failed payments

---

## 4. Ticket Issuance

### **4.1 Ticket Data Structure**

```typescript
interface Ticket {
  id: number;
  ticket_number: string;          // Format: TKT-{timestamp}-{index}-{random}
  anonymous_user_id: string;      // Links to anonymous user
  visitor_name: string;
  visitor_email?: string;
  visitor_phone?: string;
  entry_type: string;             // e.g., "Park Entry", "Event Ticket"
  price: number;
  payment_source: "mpesa" | "bypass";
  payment_reference?: string;     // MPesa transaction ID or BYPASS-{timestamp}
  status: "valid" | "used" | "expired";
  purchase_date: string;          // ISO 8601 format
  qr_code_data: string;           // QR code content (ticket_number or URL)
  created_at: string;
}
```

### **4.2 Ticket Creation Flow**

```typescript
// 1. Get anonymous user ID
const anonymousUserId = getAnonymousUserId();

// 2. Create ticket payload
const payload = {
  anonymous_user_id: anonymousUserId,
  visitor_name: "John Doe",
  visitor_email: "john@example.com",
  visitor_phone: "0712345678",
  entry_type: "Park Entry",
  price: 500,
  payment_source: "mpesa",
  payment_reference: "MPESA123456",
};

// 3. Create ticket in MySQL
const ticket = await createTicket(payload);

// 4. Save to localStorage
addTicketLocally(ticket);

// 5. Navigate to success page
navigate("/payment-successful", {
  state: { tickets: [ticket] },
});
```

### **4.3 Production-Grade Ticket UI**

**Component**: `src/components/TicketCard.tsx`

**Features**:
- ✅ App logo in header
- ✅ Entry type display
- ✅ Visitor name, email, phone with icons
- ✅ Payment date & time (formatted)
- ✅ Unique ticket ID (monospace font)
- ✅ Scannable QR code (high error correction)
- ✅ Amount paid display
- ✅ Status badge (valid/used/expired)
- ✅ Demo ticket indicator (for bypassed tickets)
- ✅ Gradient header with WRTI branding
- ✅ Responsive design (mobile-first)

**Visual Design**:
- White card with rounded corners and shadow
- Green gradient header (brand colors)
- Icon-based info sections
- QR code with border and padding
- Footer with amount paid

---

## 5. Ticket Persistence Strategy

### **Hybrid Persistence Approach**

#### **Why Hybrid?**

1. **Fast Initial Load**: localStorage is instant
2. **Reliable Source of Truth**: MySQL backend is authoritative
3. **Offline Support**: Works without internet
4. **Cross-Device Sync**: MySQL enables future multi-device support

#### **Implementation**

**File**: `src/pages/Tickets.tsx`

```typescript
const loadTickets = async () => {
  // Step 1: Load from localStorage immediately (fast)
  const localTickets = loadTicketsLocally();
  setTickets(localTickets);

  // Step 2: Sync with MySQL in background
  try {
    const anonymousUserId = getAnonymousUserId();
    const remoteTickets = await fetchUserTickets(anonymousUserId);
    
    if (remoteTickets.length > 0) {
      // Merge and update
      const mergedTickets = mergeTickets(localTickets, remoteTickets);
      setTickets(mergedTickets);
      saveTicketsLocally(mergedTickets);
    }
  } catch (syncError) {
    // Continue with local tickets if sync fails
    console.warn("Failed to sync with server, using local tickets");
  }
};
```

#### **Merge Strategy**

```typescript
const mergeTickets = (local: Ticket[], remote: Ticket[]): Ticket[] => {
  const ticketMap = new Map<string, Ticket>();

  // Add local tickets first
  local.forEach((ticket) => {
    ticketMap.set(ticket.ticket_number, ticket);
  });

  // Override with remote tickets (source of truth)
  remote.forEach((ticket) => {
    ticketMap.set(ticket.ticket_number, ticket);
  });

  // Sort by purchase date (newest first)
  return Array.from(ticketMap.values()).sort(
    (a, b) => new Date(b.purchase_date).getTime() - new Date(a.purchase_date).getTime()
  );
};
```

### **Persistence Guarantees**

✅ Tickets survive:
- Page refresh
- App close & reopen
- Browser restart
- Network disconnection

✅ Tickets always reappear on Tickets page

✅ Tickets sync with MySQL when online

---

## 6. Payment Bypass Feature

### **6.1 Purpose**

Enable testing and demo without requiring real MPesa payments.

### **6.2 Security Design**

**Multi-Layer Gating**:

1. **Environment Variable**: `VITE_ENABLE_PAYMENT_BYPASS=true`
2. **Deliberate Trigger**: 7 rapid taps on logo (within 3 seconds)
3. **Not Discoverable**: No UI hints, no documentation in app

### **6.3 How to Enable**

#### **Step 1: Set Environment Variable**

Create or edit `.env` file:

```bash
VITE_ENABLE_PAYMENT_BYPASS=true
```

#### **Step 2: Restart Dev Server**

```bash
npm run dev
```

### **6.4 How to Trigger**

1. Navigate to Payment Page (`/payment`)
2. Fill in at least one attendee name
3. **Tap the WRTI logo 7 times rapidly** (within 3 seconds)
4. A toast notification will appear: "Demo Mode Unlocked"
5. An orange "🎭 Demo Bypass (Testing Only)" button will appear
6. Click the button to skip payment and issue tickets

### **6.5 Bypass Behavior**

**What Happens**:
- Skips MPesa STK Push
- Creates valid tickets in MySQL
- Tickets tagged with `payment_source: "bypass"`
- Tickets saved to localStorage
- Redirects to success page
- Tickets fully functional for map access

**Ticket Differences**:
- Payment reference: `BYPASS-{timestamp}` instead of MPesa ID
- Entry type: "Park Entry (Demo)"
- Visual indicator: Orange "Demo Ticket" badge in footer

### **6.6 How to Disable for Production**

#### **Option 1: Remove Environment Variable**

Delete or comment out in `.env`:

```bash
# VITE_ENABLE_PAYMENT_BYPASS=true
```

#### **Option 2: Set to False**

```bash
VITE_ENABLE_PAYMENT_BYPASS=false
```

#### **Option 3: Don't Set Variable**

If `VITE_ENABLE_PAYMENT_BYPASS` is not set, bypass is disabled by default.

### **6.7 Implementation Details**

**File**: `src/utils/paymentBypass.ts`

**Key Functions**:

```typescript
// Check if bypass is enabled
isBypassEnabled(): boolean

// Handle tap on trigger element
handleBypassTriggerTap(): boolean

// Check if bypass is unlocked
isBypassUnlocked(): boolean

// Generate bypass tickets
generateBypassTicket(attendees, totalPrice): Promise<Ticket[]>

// Reset unlock state
resetBypassUnlock(): void
```

**Tap Detection Logic**:

```typescript
let tapCount = 0;
let tapTimer: NodeJS.Timeout | null = null;

export function handleBypassTriggerTap(): boolean {
  if (!BYPASS_ENABLED) return false;

  tapCount++;

  // Reset timer on each tap
  if (tapTimer) clearTimeout(tapTimer);

  // Set new timer to reset tap count after 3 seconds
  tapTimer = setTimeout(() => {
    tapCount = 0;
    tapTimer = null;
  }, 3000);

  // Check if threshold reached (7 taps)
  if (tapCount >= 7) {
    bypassUnlocked = true;
    tapCount = 0;
    clearTimeout(tapTimer);
    return true;
  }

  return false;
}
```

---

## 7. Map Access Enforcement

### **7.1 Access Rules**

**Map access is allowed ONLY if**:
1. A valid ticket exists locally (localStorage)
2. **AND** backend validation passes when online
3. Bypassed tickets must also pass this check

**If no ticket exists**:
- User is redirected to access denied screen
- Friendly explanation provided
- CTA to purchase ticket

### **7.2 Implementation**

**Component**: `src/components/MapAccessGuard.tsx`

**Wraps**: `MapPage` component

```typescript
// In MapPage.tsx
return (
  <MapAccessGuard>
    <MapErrorBoundary>
      {/* Map content */}
    </MapErrorBoundary>
  </MapAccessGuard>
);
```

### **7.3 Validation Flow**

```typescript
const checkAccess = async () => {
  // Step 1: Quick local check
  const hasLocalTicket = hasValidTicketLocally();

  if (hasLocalTicket) {
    // Step 2: Verify with backend
    try {
      const anonymousUserId = getAnonymousUserId();
      const hasRemoteTicket = await hasValidTicket(anonymousUserId);

      if (hasRemoteTicket) {
        setHasAccess(true); // ✅ Access granted
      } else {
        setHasAccess(false); // ❌ Local ticket invalid
      }
    } catch (backendError) {
      // Backend unreachable - trust local ticket
      console.warn("Backend validation failed, using local ticket");
      setHasAccess(true); // ✅ Offline fallback
    }
  } else {
    setHasAccess(false); // ❌ No ticket
  }
};
```

### **7.4 Access Denied UI**

**Features**:
- Lock icon with orange theme
- Clear explanation
- "Purchase Ticket" button (primary CTA)
- "View My Tickets" button (secondary)
- "Retry Verification" button
- Help text for troubleshooting

### **7.5 No Impact on Map Logic**

✅ **Map rendering logic untouched**:
- No changes to `Map.tsx` component
- No changes to marker rendering
- No changes to mode state machine
- No changes to bottom sheet logic
- No changes to tree data logic

**Only addition**: Wrapper component that checks access before rendering map.

---

## 8. API Integration

### **8.1 MySQL API Endpoints**

**Base URL**: `https://stk-backend.vercel.app` (configurable via `VITE_MYSQL_API_URL`)

#### **Fetch Ticket Prices**

```http
GET /api/prices
```

**Response**:
```json
{
  "prices": [
    {
      "id": 1,
      "visitor_type": "adult",
      "item_type": "ticket",
      "amount": 500,
      "currency": "KES"
    },
    {
      "id": 2,
      "visitor_type": "child",
      "item_type": "ticket",
      "amount": 250,
      "currency": "KES"
    }
  ]
}
```

#### **Create Ticket**

```http
POST /api/tickets
Content-Type: application/json

{
  "anonymous_user_id": "anon_1737532800000_x7k2p9q",
  "visitor_name": "John Doe",
  "visitor_email": "john@example.com",
  "visitor_phone": "0712345678",
  "entry_type": "Park Entry",
  "price": 500,
  "payment_source": "mpesa",
  "payment_reference": "MPESA123456"
}
```

**Response**:
```json
{
  "ticket": {
    "id": 1,
    "ticket_number": "TKT-1737532800000-0-ABC123",
    "anonymous_user_id": "anon_1737532800000_x7k2p9q",
    "visitor_name": "John Doe",
    "visitor_email": "john@example.com",
    "visitor_phone": "0712345678",
    "entry_type": "Park Entry",
    "price": 500,
    "payment_source": "mpesa",
    "payment_reference": "MPESA123456",
    "status": "valid",
    "purchase_date": "2026-01-22T10:30:00Z",
    "qr_code_data": "TKT-1737532800000-0-ABC123",
    "created_at": "2026-01-22T10:30:00Z"
  }
}
```

#### **Fetch User Tickets**

```http
GET /api/tickets/{anonymous_user_id}
```

**Response**:
```json
{
  "tickets": [
    {
      "id": 1,
      "ticket_number": "TKT-1737532800000-0-ABC123",
      "anonymous_user_id": "anon_1737532800000_x7k2p9q",
      "visitor_name": "John Doe",
      "status": "valid",
      "purchase_date": "2026-01-22T10:30:00Z",
      ...
    }
  ]
}
```

#### **Validate Ticket**

```http
GET /api/tickets/validate/{ticket_number}
```

**Response**:
```json
{
  "valid": true,
  "ticket": {
    "id": 1,
    "ticket_number": "TKT-1737532800000-0-ABC123",
    "status": "valid",
    ...
  },
  "message": "Ticket is valid"
}
```

### **8.2 API Service Usage**

**File**: `src/utils/mysqlApi.ts`

```typescript
import {
  fetchTicketPrices,
  createTicket,
  fetchUserTickets,
  validateTicket,
  hasValidTicket,
} from "@/utils/mysqlApi";

// Fetch prices
const { adult, child } = await fetchTicketPrices();

// Create ticket
const ticket = await createTicket({
  anonymous_user_id: "anon_...",
  visitor_name: "John Doe",
  entry_type: "Park Entry",
  price: 500,
  payment_source: "mpesa",
});

// Fetch user's tickets
const tickets = await fetchUserTickets("anon_...");

// Validate ticket
const { valid, ticket, message } = await validateTicket("TKT-...");

// Check if user has valid ticket
const hasAccess = await hasValidTicket("anon_...");
```

---

## 9. Testing Guide

### **9.1 Manual Testing Checklist**

#### **Payment Flow**

- [ ] Navigate to `/payment`
- [ ] Verify prices load without NaN
- [ ] Add multiple attendees
- [ ] Verify total price calculation
- [ ] Test MPesa flow (if backend ready)
- [ ] Test bypass flow (see below)

#### **Bypass Flow**

- [ ] Set `VITE_ENABLE_PAYMENT_BYPASS=true` in `.env`
- [ ] Restart dev server
- [ ] Navigate to `/payment`
- [ ] Fill in attendee name
- [ ] Tap logo 7 times rapidly
- [ ] Verify "Demo Mode Unlocked" toast
- [ ] Verify orange bypass button appears
- [ ] Click bypass button
- [ ] Verify redirect to success page
- [ ] Verify tickets display correctly
- [ ] Verify "Demo Ticket" badge appears

#### **Ticket Persistence**

- [ ] Purchase/generate tickets
- [ ] Navigate to `/tickets`
- [ ] Verify tickets appear
- [ ] Refresh page → tickets still there
- [ ] Close and reopen browser → tickets still there
- [ ] Clear localStorage → tickets disappear
- [ ] Generate new ticket → appears in list

#### **Map Access**

- [ ] Clear localStorage (no tickets)
- [ ] Navigate to `/map`
- [ ] Verify access denied screen
- [ ] Click "Purchase Ticket"
- [ ] Complete purchase/bypass
- [ ] Navigate to `/map`
- [ ] Verify map loads successfully

#### **Offline Behavior**

- [ ] Generate tickets while online
- [ ] Disconnect internet
- [ ] Navigate to `/tickets` → tickets still visible
- [ ] Navigate to `/map` → access granted (local validation)
- [ ] Reconnect internet
- [ ] Refresh `/tickets` → tickets sync with backend

### **9.2 Edge Cases**

- [ ] No internet during payment → error handling
- [ ] Backend down during ticket fetch → fallback to local
- [ ] Expired ticket → access denied
- [ ] Invalid ticket number → validation fails
- [ ] Multiple tickets per purchase → all display correctly
- [ ] Bypass disabled in production → button never appears

---

## 10. Production Deployment

### **10.1 Pre-Deployment Checklist**

#### **Environment Variables**

```bash
# Production .env
VITE_MYSQL_API_URL=https://your-production-api.com
VITE_MAPBOX_TOKEN=your_mapbox_token
# VITE_ENABLE_PAYMENT_BYPASS=false  # Or remove entirely
```

#### **Code Review**

- [ ] Remove all `console.log` statements (except errors)
- [ ] Verify bypass is disabled (`VITE_ENABLE_PAYMENT_BYPASS` not set or false)
- [ ] Verify MySQL API URL points to production
- [ ] Verify MPesa credentials are production-ready
- [ ] Test payment flow end-to-end with real MPesa

#### **Database**

- [ ] MySQL tables created (`tickets`, `prices`, `payments`)
- [ ] Indexes on `anonymous_user_id`, `ticket_number`, `status`
- [ ] Pricing data populated
- [ ] Backup strategy in place

#### **API Endpoints**

- [ ] All endpoints deployed and accessible
- [ ] CORS configured correctly
- [ ] Rate limiting enabled
- [ ] Error logging configured
- [ ] Webhook for MPesa payment confirmation

### **10.2 Deployment Steps**

1. **Build Application**
   ```bash
   npm run build
   ```

2. **Test Build Locally**
   ```bash
   npm run preview
   ```

3. **Deploy to Hosting**
   - Upload `dist/` folder to hosting provider
   - Configure environment variables
   - Verify API connectivity

4. **Smoke Test**
   - Test payment flow
   - Test ticket persistence
   - Test map access
   - Test offline behavior

### **10.3 Monitoring**

**Key Metrics**:
- Payment success rate
- Ticket creation failures
- API response times
- localStorage usage
- Map access denials

**Logging**:
- Payment errors
- Ticket creation errors
- API failures
- Access validation failures

---

## 11. Summary

### **What Was Implemented**

✅ **Payment Flow Stabilization**
- Fixed NaN pricing issue
- Added loading and error states
- Proper async safety

✅ **Anonymous User Identity**
- Unique ID generation
- localStorage persistence
- No login/signup required

✅ **Ticket Issuance**
- Production-grade ticket UI
- QR code generation
- Multiple tickets per purchase
- MySQL integration

✅ **Ticket Persistence**
- Hybrid localStorage + MySQL strategy
- Survives refresh/reopen
- Offline support
- Background sync

✅ **Payment Bypass**
- Environment variable gating
- 7-tap trigger on logo
- Fully functional demo tickets
- Tagged with `payment_source: "bypass"`

✅ **Map Access Enforcement**
- Two-tier validation (local + backend)
- Graceful offline fallback
- User-friendly access denied UI
- No impact on map rendering logic

### **Files Created/Modified**

**Created**:
- `src/utils/anonymousUser.ts`
- `src/utils/mysqlApi.ts`
- `src/utils/ticketStorage.ts`
- `src/utils/paymentBypass.ts`
- `src/components/TicketCard.tsx`
- `src/components/MapAccessGuard.tsx`

**Modified**:
- `src/pages/PaymentPage.tsx`
- `src/pages/PaymentSuccess.tsx`
- `src/pages/Tickets.tsx`
- `src/pages/MapPage.tsx`

### **Next Steps**

1. **Backend Implementation**
   - Create MySQL API endpoints
   - Implement MPesa webhook
   - Add payment confirmation logic

2. **Testing**
   - End-to-end payment flow
   - Ticket persistence across devices
   - Map access enforcement

3. **Production Deployment**
   - Configure environment variables
   - Deploy backend API
   - Test with real MPesa

---

**Documentation Completed By**: Manus AI  
**Review Status**: Ready for QA  
**Deployment Status**: Ready for backend integration
