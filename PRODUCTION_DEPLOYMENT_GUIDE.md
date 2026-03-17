# WRTI Park - Production Deployment Guide

**Last Updated**: January 22, 2026  
**Application Version**: 1.0.0  
**Status**: Production-Ready (pending backend API)

---

## Overview

This guide provides step-by-step instructions for deploying the WRTI Park application to production. The application consists of a React frontend (this repository) and requires external services for full functionality.

---

## Prerequisites

Before deploying, ensure you have:

1. **Hosting Platform Account** (Vercel, Netlify, or similar)
2. **Mapbox Account** with production access token
3. **Supabase Project** with configured tables and storage
4. **MySQL API** deployed and accessible
5. **Domain Name** (optional but recommended)

---

## Architecture Overview

The WRTI application uses a **dual backend architecture**:

### **Supabase** (Content Management)
Handles read-only content and media storage:
- Tree data (species, descriptions, locations)
- Tree images (multiple per tree)
- Tree audio guides
- QR code image storage

### **MySQL via REST API** (Transactional Data)
Handles financial and user-specific data:
- Ticket purchases and validation
- Payment transactions (MPesa integration)
- Pricing information
- Anonymous user tracking

This separation ensures **content scalability** (Supabase) and **transactional integrity** (MySQL).

---

## Step 1: Prepare Environment Variables

Create a `.env` file in the project root (or configure in hosting platform):

```env
# Mapbox Configuration
VITE_MAPBOX_ACCESS_TOKEN=pk.your_production_token_here

# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_production_anon_key_here

# MySQL API Configuration
VITE_MYSQL_API_URL=https://api.wrti-park.com

# Feature Flags
VITE_ENABLE_PAYMENT_BYPASS=false
```

### **Important Notes:**

- **Mapbox Token**: Create a production token with URL restrictions at [Mapbox Account](https://account.mapbox.com/access-tokens/)
- **Supabase Keys**: Use the **anon/public** key, not the service role key
- **MySQL API**: Must be deployed separately (see Backend Deployment section)
- **Payment Bypass**: MUST be `false` in production

---

## Step 2: Configure Supabase

### **2.1 Database Tables**

Ensure the following tables exist with proper schema:

#### **trees**
```sql
CREATE TABLE trees (
  id SERIAL PRIMARY KEY,
  common_name TEXT NOT NULL,
  scientific_name TEXT,
  family TEXT,
  description TEXT,
  height TEXT,
  location TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  conservation_status TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### **tree_images**
```sql
CREATE TABLE tree_images (
  id SERIAL PRIMARY KEY,
  tree_id INTEGER REFERENCES trees(id),
  image_url TEXT NOT NULL,
  caption TEXT,
  is_primary BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### **tree_audio**
```sql
CREATE TABLE tree_audio (
  id SERIAL PRIMARY KEY,
  tree_id INTEGER REFERENCES trees(id),
  audio_url TEXT NOT NULL,
  title TEXT,
  description TEXT,
  duration INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### **2.2 Row Level Security (RLS)**

Enable RLS and create policies for public read access:

```sql
-- Enable RLS
ALTER TABLE trees ENABLE ROW LEVEL SECURITY;
ALTER TABLE tree_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE tree_audio ENABLE ROW LEVEL SECURITY;

-- Allow public read access
CREATE POLICY "Public read access" ON trees FOR SELECT USING (true);
CREATE POLICY "Public read access" ON tree_images FOR SELECT USING (true);
CREATE POLICY "Public read access" ON tree_audio FOR SELECT USING (true);
```

### **2.3 Storage Buckets**

Create a storage bucket for QR codes:

1. Go to **Storage** in Supabase dashboard
2. Create bucket named `ticket-qrs`
3. Set to **Public** access
4. Configure CORS if needed

---

## Step 3: Deploy MySQL API

The MySQL API must be deployed separately. It should provide the following endpoints:

### **Required Endpoints**

#### **GET /api/prices**
Returns ticket pricing information.

**Response:**
```json
{
  "prices": [
    {
      "id": 1,
      "visitor_type": "adult",
      "item_type": "Park Entry",
      "amount": 500,
      "currency": "KES"
    },
    {
      "id": 2,
      "visitor_type": "child",
      "item_type": "Park Entry",
      "amount": 250,
      "currency": "KES"
    }
  ]
}
```

#### **POST /api/tickets**
Creates a new ticket after payment.

**Request:**
```json
{
  "anonymous_user_id": "uuid-here",
  "visitor_name": "John Doe",
  "visitor_email": "john@example.com",
  "visitor_phone": "254712345678",
  "entry_type": "Park Entry",
  "price": 500,
  "payment_source": "mpesa",
  "payment_reference": "ABC123XYZ"
}
```

**Response:**
```json
{
  "ticket": {
    "id": 1,
    "ticket_number": "TKT-1234567890-0-ABC123",
    "anonymous_user_id": "uuid-here",
    "visitor_name": "John Doe",
    "entry_type": "Park Entry",
    "price": 500,
    "payment_source": "mpesa",
    "status": "valid",
    "purchase_date": "2026-01-22T10:30:00Z",
    "qr_code_data": "TKT-1234567890-0-ABC123",
    "created_at": "2026-01-22T10:30:00Z"
  }
}
```

#### **GET /api/tickets/:user_id**
Fetches all tickets for a user.

**Response:**
```json
{
  "tickets": [
    { /* ticket object */ },
    { /* ticket object */ }
  ]
}
```

#### **GET /api/tickets/validate/:ticket_number**
Validates a ticket by number.

**Response:**
```json
{
  "valid": true,
  "ticket": { /* ticket object */ },
  "message": "Ticket is valid"
}
```

#### **POST /stkpush**
Initiates MPesa STK Push payment.

**Request:**
```json
{
  "phone": "254712345678",
  "amount": 500,
  "accountReference": "WRTI-TICKET",
  "transactionDesc": "Park Entry Ticket"
}
```

**Response:**
```json
{
  "success": true,
  "message": "STK Push sent successfully",
  "checkoutRequestID": "ws_CO_123456789",
  "merchantRequestID": "12345-67890-1"
}
```

### **API Deployment Options**

- **Vercel** (recommended for Node.js APIs)
- **Railway** (good for full-stack apps)
- **AWS Lambda** (serverless option)
- **DigitalOcean App Platform** (traditional hosting)

### **CORS Configuration**

Ensure the API allows requests from your frontend domain:

```javascript
// Example for Express.js
app.use(cors({
  origin: ['https://wrti-park.com', 'https://www.wrti-park.com'],
  credentials: true
}));
```

---

## Step 4: Deploy Frontend

### **Option A: Vercel (Recommended)**

1. **Install Vercel CLI**:
   ```bash
   npm install -g vercel
   ```

2. **Login**:
   ```bash
   vercel login
   ```

3. **Deploy**:
   ```bash
   vercel --prod
   ```

4. **Configure Environment Variables**:
   - Go to Vercel dashboard → Project → Settings → Environment Variables
   - Add all variables from `.env`
   - Redeploy if needed

### **Option B: Netlify**

1. **Install Netlify CLI**:
   ```bash
   npm install -g netlify-cli
   ```

2. **Login**:
   ```bash
   netlify login
   ```

3. **Deploy**:
   ```bash
   netlify deploy --prod
   ```

4. **Configure Environment Variables**:
   - Go to Netlify dashboard → Site settings → Environment variables
   - Add all variables from `.env`

### **Option C: Manual Build**

1. **Build the app**:
   ```bash
   npm run build
   ```

2. **Upload `dist/` folder** to your hosting provider

3. **Configure environment variables** in hosting platform

---

## Step 5: Post-Deployment Testing

### **5.1 Smoke Tests**

Test the following user flows:

1. **Splash Screen**
   - Visit root URL `/`
   - Verify splash screen appears
   - Verify routing to `/payment` (no ticket) or `/welcome` (has ticket)

2. **Payment Flow**
   - Navigate to `/payment`
   - Verify prices load correctly (no NaN)
   - Fill in attendee details
   - Initiate payment (test with small amount)
   - Verify MPesa prompt appears
   - Complete payment
   - Verify redirect to `/payment-successful`
   - Verify ticket card displays correctly

3. **Map Access**
   - Navigate to `/map`
   - Verify access granted (if ticket exists)
   - Verify location permission prompt
   - Verify map loads with Mapbox tiles
   - Verify user location (blue pulsing dot)
   - Verify tree markers appear

4. **Tickets Page**
   - Navigate to `/tickets`
   - Verify purchased tickets display
   - Verify QR codes render
   - Verify ticket status (Valid/Expired)

5. **Tree Details**
   - Click a tree marker on map
   - Verify tree details load
   - Verify images display
   - Verify audio player (if available)

### **5.2 Error Scenarios**

Test error handling:

1. **Network Offline**
   - Disable network
   - Verify graceful error messages
   - Verify retry buttons work

2. **Invalid Ticket**
   - Manually edit localStorage to invalid ticket
   - Navigate to `/map`
   - Verify access denied message

3. **API Errors**
   - Temporarily break API URL in env vars
   - Verify error boundaries catch errors
   - Verify user-friendly error messages

### **5.3 Device Testing**

Test on multiple devices:

- **iOS Safari** (iPhone)
- **Android Chrome** (Samsung, Pixel)
- **Desktop Chrome** (Windows, Mac)
- **Desktop Firefox**
- **Desktop Safari** (Mac)

---

## Step 6: Monitoring & Maintenance

### **6.1 Error Monitoring**

Integrate error reporting (recommended: Sentry):

```typescript
// src/main.tsx
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "your-sentry-dsn",
  environment: import.meta.env.MODE,
  integrations: [new Sentry.BrowserTracing()],
  tracesSampleRate: 0.1,
});
```

### **6.2 Analytics**

Add analytics tracking (Google Analytics, Mixpanel, etc.):

```typescript
// Track key events
- Ticket purchase
- Map access
- Tree view
- Navigation start
- Proximity notification
```

### **6.3 Performance Monitoring**

Monitor Web Vitals:
- **LCP** (Largest Contentful Paint) < 2.5s
- **FID** (First Input Delay) < 100ms
- **CLS** (Cumulative Layout Shift) < 0.1

### **6.4 Uptime Monitoring**

Set up uptime monitoring:
- **Pingdom** or **UptimeRobot**
- Check `/` every 5 minutes
- Alert on downtime

---

## Step 7: Security Checklist

Before going live:

- [ ] **Environment Variables**: All secrets in env vars, not code
- [ ] **HTTPS**: Enforce HTTPS on all pages
- [ ] **CORS**: API CORS configured for frontend domain only
- [ ] **Rate Limiting**: API rate limiting enabled
- [ ] **Supabase RLS**: Row Level Security enabled
- [ ] **Payment Bypass**: `VITE_ENABLE_PAYMENT_BYPASS=false`
- [ ] **Error Messages**: No sensitive data in error messages
- [ ] **API Keys**: Mapbox token has URL restrictions
- [ ] **CSP**: Content Security Policy configured (optional)

---

## Step 8: Scaling Considerations

### **Frontend Scaling**

Vercel/Netlify handle frontend scaling automatically via CDN.

### **Backend Scaling**

- **Supabase**: Auto-scales, monitor usage in dashboard
- **MySQL API**: Consider:
  - Load balancer (if high traffic)
  - Database connection pooling
  - Caching layer (Redis) for prices
  - Horizontal scaling (multiple API instances)

### **Mapbox**

- Monitor tile requests in Mapbox dashboard
- Upgrade plan if approaching limits
- Consider caching tiles for offline use

---

## Troubleshooting

### **Map Not Loading**

**Symptom**: Blank map or "Error loading map"

**Solutions**:
1. Check `VITE_MAPBOX_ACCESS_TOKEN` is set correctly
2. Verify token has no URL restrictions blocking your domain
3. Check browser console for Mapbox errors
4. Verify internet connectivity

### **Prices Showing NaN**

**Symptom**: "KSh NaN" on payment page

**Solutions**:
1. Check `VITE_MYSQL_API_URL` is correct
2. Verify API `/api/prices` endpoint is accessible
3. Check API response format matches expected schema
4. Check browser console for fetch errors

### **Tickets Not Persisting**

**Symptom**: Tickets disappear after refresh

**Solutions**:
1. Check localStorage is enabled in browser
2. Verify ticket creation API call succeeds
3. Check browser console for storage errors
4. Verify `ticketStorage.ts` functions are called

### **Map Access Denied**

**Symptom**: "Access Denied" on map page despite having ticket

**Solutions**:
1. Check ticket status in localStorage (DevTools → Application → Local Storage)
2. Verify ticket is not expired (check `purchase_date`)
3. Check API validation endpoint is accessible
4. Clear localStorage and purchase new ticket

---

## Rollback Procedure

If deployment fails or critical issues arise:

1. **Vercel/Netlify**: Revert to previous deployment in dashboard
2. **Environment Variables**: Restore previous values
3. **Database**: Restore from backup if schema changed
4. **DNS**: Update DNS if domain changed

---

## Support & Maintenance

### **Regular Maintenance Tasks**

- **Weekly**: Check error logs, monitor performance
- **Monthly**: Review analytics, update dependencies
- **Quarterly**: Security audit, performance optimization

### **Updating the Application**

1. Pull latest code from repository
2. Test locally with production env vars
3. Run build: `npm run build`
4. Deploy: `vercel --prod` or `netlify deploy --prod`
5. Verify deployment with smoke tests

---

## Conclusion

Following this guide ensures a smooth production deployment of the WRTI Park application. The application is designed for reliability, performance, and maintainability.

**Key Success Factors**:
- Proper environment variable configuration
- Functional MySQL API with all required endpoints
- Supabase tables and RLS configured correctly
- Thorough testing before and after deployment
- Monitoring and error tracking in place

For questions or issues, refer to the codebase documentation or contact the development team.

---

**Document Version**: 1.0  
**Last Reviewed**: January 22, 2026  
**Next Review**: March 22, 2026
