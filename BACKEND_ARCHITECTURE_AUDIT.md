# Backend Architecture Audit

**Date**: January 22, 2026  
**Scope**: Data flow analysis and backend responsibility mapping

---

## Current State Analysis

### **Supabase Usage** (Content & Trees)

**Files using Supabase**:
1. `src/utils/api.ts` - Supabase client initialization
2. `src/components/hook/useTreeDetails.ts` - Fetch tree, images, audio
3. `src/components/hook/useTreesWithImages.ts` - Fetch all trees with images
4. `src/components/utils/qrHelper.ts` - Upload QR codes to storage
5. `src/pages/PaymentPage.tsx` - Fetch pricing (❌ WRONG - should be MySQL)

**Supabase Tables Used**:
- `trees` - Tree data
- `tree_images` - Tree images
- `tree_audio` - Audio guides
- `prices` - Ticket pricing (❌ WRONG - should be MySQL)

**Supabase Storage**:
- `ticket-qrs` - QR code images

---

### **MySQL Usage** (Payments & Tickets)

**Files using MySQL API**:
1. `src/utils/mysqlApi.ts` - MySQL API service
2. `src/pages/Tickets.tsx` - Fetch user tickets
3. `src/components/MapAccessGuard.tsx` - Validate tickets
4. `src/utils/paymentBypass.ts` - Create bypass tickets

**MySQL Endpoints**:
- `GET /api/prices` - Ticket pricing (✅ CORRECT)
- `POST /api/tickets` - Create ticket
- `GET /api/tickets/{user_id}` - Fetch user tickets
- `GET /api/tickets/validate/{ticket_number}` - Validate ticket

---

## Issues Identified

### **🔴 Critical: Cross-Pollution**

1. **PaymentPage fetches prices from Supabase instead of MySQL**
   - Location: `src/pages/PaymentPage.tsx` lines 94-114
   - Uses: `supabase.from("prices").select("*")`
   - Should use: `fetchTicketPrices()` from `mysqlApi.ts`

2. **Hardcoded Supabase credentials**
   - Location: `src/utils/api.ts` lines 3-5
   - Should be: Environment variables

3. **QR code storage in Supabase**
   - Location: `src/components/utils/qrHelper.ts`
   - Current: Uploads to Supabase storage
   - Question: Should QR codes be in MySQL or remain in Supabase?

4. **ticketService.tsx creates tickets in Supabase**
   - Location: `src/components/services/ticketService.tsx`
   - Uses: `supabase.from("tickets").insert()`
   - Should use: `createTicket()` from `mysqlApi.ts`

---

## Correct Architecture

### **Supabase Responsibilities**
✅ Trees data
✅ Tree images
✅ Tree audio
✅ Educational content
❓ QR code storage (decision needed)

### **MySQL Responsibilities**
✅ Payments
✅ Tickets
✅ Prices
✅ Anonymous user IDs
✅ Transaction audit fields

---

## Action Items

### **Phase 2: Backend Separation**

1. **Create `supabaseService.ts`**
   - Centralize all Supabase queries
   - Export typed functions for trees, images, audio
   - No direct imports in components

2. **Enhance `mysqlService.ts`** (rename from mysqlApi.ts)
   - Add pricing functions
   - Ensure all ticket operations go through this service
   - No direct MySQL calls in components

3. **Fix PaymentPage pricing**
   - Remove Supabase price query
   - Use MySQL API instead

4. **Fix ticketService.tsx**
   - Remove Supabase ticket creation
   - Use MySQL API instead

5. **Move Supabase credentials to .env**
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

6. **Decide on QR code storage**
   - Option A: Keep in Supabase (media storage)
   - Option B: Move to MySQL (all ticket data together)
   - Recommendation: Keep in Supabase (it's media, not transactional data)

---

## Component Query Audit

### **Components Directly Querying Databases**

❌ **useTreeDetails.ts** - Direct Supabase queries
❌ **useTreesWithImages.ts** - Direct Supabase queries
❌ **PaymentPage.tsx** - Direct Supabase queries
❌ **ticketService.tsx** - Direct Supabase queries

### **Should Be**

✅ All queries go through service layer
✅ Components import from `supabaseService` or `mysqlService`
✅ No direct `supabase.from()` or `fetch()` in components

---

## Next Steps

1. Create `supabaseService.ts`
2. Refactor hooks to use service layer
3. Fix PaymentPage pricing
4. Fix ticketService
5. Move credentials to .env
6. Test all data flows

