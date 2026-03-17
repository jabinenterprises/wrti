# Payment Bypass Feature - Quick Reference

## 🎯 Purpose

Skip MPesa payment for testing and demo purposes.

---

## 🔓 How to Enable

### Step 1: Set Environment Variable

Add to `.env` file:

```bash
VITE_ENABLE_PAYMENT_BYPASS=true
```

### Step 2: Restart Dev Server

```bash
npm run dev
```

---

## 🎮 How to Use

### Step 1: Navigate to Payment Page

Go to `/payment` or click "Purchase Tickets" from anywhere in the app.

### Step 2: Fill Attendee Details

Enter at least one attendee name (required for ticket generation).

### Step 3: Unlock Bypass

**Tap the WRTI logo 7 times rapidly** (within 3 seconds).

You'll see a toast notification: **"Demo Mode Unlocked"**

### Step 4: Use Bypass

An orange button will appear: **"🎭 Demo Bypass (Testing Only)"**

Click it to:
- Skip MPesa payment
- Generate valid tickets
- Redirect to success page

---

## ✅ What You Get

- **Valid tickets** that work for map access
- **Saved to localStorage** (persistent)
- **Saved to MySQL** (if backend is running)
- **Tagged as demo tickets** (`payment_source: "bypass"`)
- **Visual indicator**: Orange "Demo Ticket" badge

---

## 🚫 How to Disable (Production)

### Option 1: Remove from .env

```bash
# VITE_ENABLE_PAYMENT_BYPASS=true
```

### Option 2: Set to False

```bash
VITE_ENABLE_PAYMENT_BYPASS=false
```

### Option 3: Don't Set Variable

If not set, bypass is disabled by default.

---

## 🔒 Security

- **Environment gated**: Only works if `VITE_ENABLE_PAYMENT_BYPASS=true`
- **Hidden trigger**: 7 rapid taps (not discoverable)
- **No UI hints**: Button only appears after unlock
- **Tagged tickets**: Backend can identify bypassed tickets
- **Production safe**: Disabled by default

---

## 🧪 Testing Scenarios

### Test 1: Basic Bypass

1. Enable bypass
2. Go to payment page
3. Unlock bypass (7 taps)
4. Click bypass button
5. Verify tickets appear on success page
6. Verify tickets saved to Tickets page
7. Verify map access granted

### Test 2: Multiple Attendees

1. Add 3 attendees
2. Unlock bypass
3. Click bypass button
4. Verify 3 tickets created
5. Verify all tickets display correctly

### Test 3: Persistence

1. Generate bypass tickets
2. Close browser
3. Reopen browser
4. Go to Tickets page
5. Verify tickets still there

### Test 4: Map Access

1. Clear localStorage (no tickets)
2. Try to access map → denied
3. Generate bypass ticket
4. Try to access map → granted

---

## 🐛 Troubleshooting

### Bypass button doesn't appear

- ✅ Check `.env` has `VITE_ENABLE_PAYMENT_BYPASS=true`
- ✅ Restart dev server after changing `.env`
- ✅ Tap logo 7 times **rapidly** (within 3 seconds)
- ✅ Check browser console for "🔓 Payment bypass unlocked"

### Tickets not generated

- ✅ Fill in at least one attendee name
- ✅ Check browser console for errors
- ✅ Verify MySQL API is accessible (or will save locally)

### Map access still denied

- ✅ Check localStorage has tickets (`wrti_user_tickets`)
- ✅ Verify ticket status is "valid"
- ✅ Check browser console for validation errors

---

## 📝 Implementation Details

### Files Involved

- `src/utils/paymentBypass.ts` - Core bypass logic
- `src/pages/PaymentPage.tsx` - Trigger and button UI
- `src/utils/mysqlApi.ts` - Ticket creation
- `src/utils/ticketStorage.ts` - Local persistence

### Key Functions

```typescript
// Check if enabled
isBypassEnabled(): boolean

// Handle tap
handleBypassTriggerTap(): boolean

// Check if unlocked
isBypassUnlocked(): boolean

// Generate tickets
generateBypassTicket(attendees, totalPrice): Promise<Ticket[]>
```

### Tap Detection Logic

```typescript
const TAP_THRESHOLD = 7;
const TAP_WINDOW = 3000; // 3 seconds

let tapCount = 0;
let tapTimer: NodeJS.Timeout | null = null;

// Increment on each tap
// Reset after 3 seconds of inactivity
// Unlock when 7 taps reached
```

---

## 📊 Bypass vs Real Payment

| Feature | Real Payment | Bypass |
|---------|-------------|--------|
| MPesa STK Push | ✅ Yes | ❌ No |
| Ticket Created | ✅ Yes | ✅ Yes |
| Saved to MySQL | ✅ Yes | ✅ Yes |
| Saved Locally | ✅ Yes | ✅ Yes |
| Map Access | ✅ Yes | ✅ Yes |
| Payment Reference | MPesa ID | `BYPASS-{timestamp}` |
| Payment Source | `mpesa` | `bypass` |
| Visual Indicator | None | Orange "Demo Ticket" badge |

---

## 🚀 Quick Start

```bash
# 1. Enable bypass
echo "VITE_ENABLE_PAYMENT_BYPASS=true" >> .env

# 2. Restart server
npm run dev

# 3. Go to payment page
# http://localhost:5173/payment

# 4. Tap logo 7 times rapidly

# 5. Click "🎭 Demo Bypass (Testing Only)"

# 6. Done! Tickets generated.
```

---

## ⚠️ Important Notes

1. **Never enable in production** - Set `VITE_ENABLE_PAYMENT_BYPASS=false` or remove from `.env`
2. **Bypass tickets are tagged** - Backend can identify them via `payment_source: "bypass"`
3. **No security risk** - Requires deliberate action (7 taps) and environment variable
4. **For testing only** - Not intended for end users

---

**Last Updated**: January 22, 2026  
**Version**: 1.0  
**Status**: Production Ready
