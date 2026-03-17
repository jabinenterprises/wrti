# MySQL Tickets Table Schema Design

**Production-Ready Schema for WRTI Application**  
**Version**: 1.0  
**Date**: January 2026

---

## Executive Summary

This schema supports **anonymous users** (no accounts), **payment-backed and bypass-issued tickets**, **QR validation**, and **cross-device persistence**. It prioritizes **performance**, **maintainability**, and **data integrity** for production use.

---

## 1. Core Tickets Table

### Table: `tickets`

```sql
CREATE TABLE tickets (
  -- Primary Key
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  
  -- Ticket Identification
  ticket_number VARCHAR(32) NOT NULL UNIQUE COMMENT 'Human-readable unique ticket ID (e.g., WRTI-2026-ABC123)',
  qr_code_data VARCHAR(255) NOT NULL UNIQUE COMMENT 'QR code payload (can be same as ticket_number or signed token)',
  
  -- Anonymous User Identity
  anonymous_user_id VARCHAR(64) NOT NULL COMMENT 'Frontend-generated UUID stored in localStorage',
  device_fingerprint VARCHAR(128) DEFAULT NULL COMMENT 'Optional: Browser fingerprint for fraud detection',
  
  -- Ticket Type & Pricing
  ticket_type_id INT UNSIGNED NOT NULL COMMENT 'FK to ticket_types table',
  visitor_type ENUM('adult', 'child', 'senior', 'student') NOT NULL DEFAULT 'adult',
  quantity INT UNSIGNED NOT NULL DEFAULT 1 COMMENT 'Number of entries (usually 1)',
  price_paid DECIMAL(10, 2) NOT NULL COMMENT 'Amount paid in KES (0.00 for bypass tickets)',
  currency VARCHAR(3) NOT NULL DEFAULT 'KES',
  
  -- Payment Information
  payment_id BIGINT UNSIGNED DEFAULT NULL COMMENT 'FK to payments table (NULL for bypass tickets)',
  payment_source ENUM('mpesa', 'card', 'bypass', 'manual') NOT NULL COMMENT 'Payment method or bypass',
  payment_reference VARCHAR(128) DEFAULT NULL COMMENT 'MPesa transaction ID or payment gateway ref',
  
  -- Ticket Status & Lifecycle
  status ENUM('active', 'used', 'expired', 'revoked', 'pending') NOT NULL DEFAULT 'active',
  valid_from DATETIME NOT NULL COMMENT 'Ticket becomes valid from this time',
  valid_until DATETIME NOT NULL COMMENT 'Ticket expires after this time',
  
  -- Usage Tracking
  first_used_at DATETIME DEFAULT NULL COMMENT 'First time ticket was used to access map',
  last_used_at DATETIME DEFAULT NULL COMMENT 'Most recent map access time',
  usage_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Number of times map was accessed',
  max_usage INT UNSIGNED DEFAULT NULL COMMENT 'Max allowed uses (NULL = unlimited during validity)',
  
  -- QR Code & Validation
  qr_code_url VARCHAR(512) DEFAULT NULL COMMENT 'URL to QR code image (Supabase storage)',
  qr_scanned_at DATETIME DEFAULT NULL COMMENT 'Last time QR was scanned by staff',
  qr_scanned_by VARCHAR(128) DEFAULT NULL COMMENT 'Staff ID who scanned (future use)',
  
  -- Metadata
  issued_by ENUM('system', 'bypass', 'admin', 'api') NOT NULL DEFAULT 'system',
  notes TEXT DEFAULT NULL COMMENT 'Admin notes or bypass reason',
  metadata JSON DEFAULT NULL COMMENT 'Extensible field for future data (e.g., promo codes)',
  
  -- Timestamps
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  -- Indexes
  INDEX idx_anonymous_user (anonymous_user_id),
  INDEX idx_ticket_number (ticket_number),
  INDEX idx_qr_code (qr_code_data),
  INDEX idx_status (status),
  INDEX idx_valid_until (valid_until),
  INDEX idx_payment_id (payment_id),
  INDEX idx_created_at (created_at),
  INDEX idx_user_status (anonymous_user_id, status),
  
  -- Foreign Keys (if using InnoDB with referential integrity)
  FOREIGN KEY (ticket_type_id) REFERENCES ticket_types(id) ON DELETE RESTRICT,
  FOREIGN KEY (payment_id) REFERENCES payments(id) ON DELETE SET NULL
  
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Main tickets table for anonymous users';
```

---

## 2. Supporting Tables

### Table: `ticket_types`

```sql
CREATE TABLE ticket_types (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(64) NOT NULL UNIQUE COMMENT 'e.g., "Single Entry", "Day Pass", "Annual Pass"',
  description TEXT DEFAULT NULL,
  base_price DECIMAL(10, 2) NOT NULL COMMENT 'Base price in KES',
  validity_days INT UNSIGNED NOT NULL DEFAULT 1 COMMENT 'How many days ticket is valid',
  max_usage INT UNSIGNED DEFAULT NULL COMMENT 'Max uses (NULL = unlimited)',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  INDEX idx_active (is_active),
  INDEX idx_sort (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**Initial Data**:
```sql
INSERT INTO ticket_types (name, description, base_price, validity_days, max_usage) VALUES
('Single Entry', 'One-time park entry valid for 24 hours', 500.00, 1, 1),
('Day Pass', 'Unlimited entries for one day', 800.00, 1, NULL),
('Weekend Pass', 'Unlimited entries for 3 days', 1500.00, 3, NULL);
```

---

### Table: `payments`

```sql
CREATE TABLE payments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  
  -- Payment Identification
  payment_reference VARCHAR(128) NOT NULL UNIQUE COMMENT 'MPesa transaction ID or gateway ref',
  anonymous_user_id VARCHAR(64) NOT NULL COMMENT 'User who made payment',
  
  -- Payment Details
  amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) NOT NULL DEFAULT 'KES',
  payment_method ENUM('mpesa', 'card', 'cash', 'other') NOT NULL,
  payment_status ENUM('pending', 'completed', 'failed', 'refunded') NOT NULL DEFAULT 'pending',
  
  -- MPesa Specific
  mpesa_phone VARCHAR(15) DEFAULT NULL,
  mpesa_receipt_number VARCHAR(64) DEFAULT NULL,
  mpesa_transaction_date DATETIME DEFAULT NULL,
  
  -- Metadata
  gateway_response JSON DEFAULT NULL COMMENT 'Raw payment gateway response',
  ip_address VARCHAR(45) DEFAULT NULL,
  user_agent TEXT DEFAULT NULL,
  
  -- Timestamps
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  completed_at DATETIME DEFAULT NULL,
  
  INDEX idx_anonymous_user (anonymous_user_id),
  INDEX idx_payment_reference (payment_reference),
  INDEX idx_status (payment_status),
  INDEX idx_created_at (created_at)
  
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## 3. Field Explanations

### **Primary Identification**

| Field | Purpose | Required | Indexed | Unique |
|-------|---------|----------|---------|--------|
| `id` | Auto-incrementing primary key | ✅ | ✅ (PK) | ✅ |
| `ticket_number` | Human-readable ticket ID (e.g., `WRTI-2026-ABC123`) | ✅ | ✅ | ✅ |
| `qr_code_data` | QR code payload (can be signed JWT or ticket number) | ✅ | ✅ | ✅ |

**Why**: `ticket_number` is user-facing, `qr_code_data` can be cryptographically signed for security.

---

### **Anonymous User Identity**

| Field | Purpose | Required | Indexed | Unique |
|-------|---------|----------|---------|--------|
| `anonymous_user_id` | Frontend-generated UUID (localStorage) | ✅ | ✅ | ❌ |
| `device_fingerprint` | Optional browser fingerprint | ❌ | ❌ | ❌ |

**Why**: Users don't have accounts, so we use a persistent client-side UUID. One user can have multiple tickets.

---

### **Ticket Type & Pricing**

| Field | Purpose | Required | Indexed | Unique |
|-------|---------|----------|---------|--------|
| `ticket_type_id` | Links to `ticket_types` table | ✅ | ❌ | ❌ |
| `visitor_type` | Adult/child/senior pricing tier | ✅ | ❌ | ❌ |
| `quantity` | Number of entries (usually 1) | ✅ | ❌ | ❌ |
| `price_paid` | Actual amount paid (0.00 for bypass) | ✅ | ❌ | ❌ |
| `currency` | Currency code (KES) | ✅ | ❌ | ❌ |

**Why**: Stores pricing snapshot at purchase time (prices may change later).

---

### **Payment Information**

| Field | Purpose | Required | Indexed | Unique |
|-------|---------|----------|---------|--------|
| `payment_id` | FK to `payments` table (NULL for bypass) | ❌ | ✅ | ❌ |
| `payment_source` | mpesa/card/bypass/manual | ✅ | ❌ | ❌ |
| `payment_reference` | MPesa transaction ID or gateway ref | ❌ | ❌ | ❌ |

**Why**: Links to payment record, but allows bypass tickets (`payment_id = NULL`).

---

### **Status & Lifecycle**

| Field | Purpose | Required | Indexed | Unique |
|-------|---------|----------|---------|--------|
| `status` | active/used/expired/revoked/pending | ✅ | ✅ | ❌ |
| `valid_from` | Ticket becomes valid from this time | ✅ | ❌ | ❌ |
| `valid_until` | Ticket expires after this time | ✅ | ✅ | ❌ |

**Status Values**:
- `pending`: Payment initiated but not confirmed
- `active`: Valid and unused (or within usage limits)
- `used`: All uses exhausted
- `expired`: Past `valid_until` date
- `revoked`: Manually cancelled by admin

---

### **Usage Tracking**

| Field | Purpose | Required | Indexed | Unique |
|-------|---------|----------|---------|--------|
| `first_used_at` | First map access timestamp | ❌ | ❌ | ❌ |
| `last_used_at` | Most recent map access | ❌ | ❌ | ❌ |
| `usage_count` | Number of map accesses | ✅ | ❌ | ❌ |
| `max_usage` | Max allowed uses (NULL = unlimited) | ❌ | ❌ | ❌ |

**Why**: Tracks ticket usage for analytics and enforcement.

---

### **QR Code & Validation**

| Field | Purpose | Required | Indexed | Unique |
|-------|---------|----------|---------|--------|
| `qr_code_url` | URL to QR image (Supabase storage) | ❌ | ❌ | ❌ |
| `qr_scanned_at` | Last staff scan timestamp | ❌ | ❌ | ❌ |
| `qr_scanned_by` | Staff ID (future use) | ❌ | ❌ | ❌ |

**Why**: Supports physical QR scanning at park entrance.

---

### **Metadata & Audit**

| Field | Purpose | Required | Indexed | Unique |
|-------|---------|----------|---------|--------|
| `issued_by` | system/bypass/admin/api | ✅ | ❌ | ❌ |
| `notes` | Admin notes or bypass reason | ❌ | ❌ | ❌ |
| `metadata` | JSON for extensibility | ❌ | ❌ | ❌ |
| `created_at` | Ticket creation timestamp | ✅ | ✅ | ❌ |
| `updated_at` | Last modification timestamp | ✅ | ❌ | ❌ |

**Why**: Audit trail and future-proofing.

---

## 4. Indexing Strategy

### **Performance-Critical Indexes**

```sql
-- Most frequent query: Check if user has valid ticket
INDEX idx_user_status (anonymous_user_id, status)

-- QR code validation at park entrance
INDEX idx_qr_code (qr_code_data)

-- Ticket lookup by number
INDEX idx_ticket_number (ticket_number)

-- Cleanup expired tickets (cron job)
INDEX idx_valid_until (valid_until)

-- User's ticket history
INDEX idx_anonymous_user (anonymous_user_id)

-- Payment reconciliation
INDEX idx_payment_id (payment_id)
```

### **Query Patterns**

**Frontend: Check if user has valid ticket**
```sql
SELECT id, ticket_number, status, valid_until, usage_count, max_usage
FROM tickets
WHERE anonymous_user_id = ? 
  AND status = 'active'
  AND valid_from <= NOW()
  AND valid_until >= NOW()
ORDER BY created_at DESC
LIMIT 1;
```

**Frontend: Get all user tickets**
```sql
SELECT *
FROM tickets
WHERE anonymous_user_id = ?
ORDER BY created_at DESC;
```

**QR Validation: Verify ticket at entrance**
```sql
SELECT id, ticket_number, status, visitor_type, usage_count, max_usage
FROM tickets
WHERE qr_code_data = ?
  AND status = 'active'
  AND valid_from <= NOW()
  AND valid_until >= NOW();
```

**Backend: Mark ticket as used**
```sql
UPDATE tickets
SET 
  first_used_at = COALESCE(first_used_at, NOW()),
  last_used_at = NOW(),
  usage_count = usage_count + 1,
  status = CASE 
    WHEN max_usage IS NOT NULL AND usage_count + 1 >= max_usage THEN 'used'
    ELSE 'active'
  END
WHERE id = ?;
```

---

## 5. Frontend Integration Guide

### **5.1 Ticket Creation Flow**

**After successful payment:**

```typescript
// Frontend sends to backend API
POST /api/tickets

{
  "anonymous_user_id": "uuid-from-localStorage",
  "ticket_type_id": 1,
  "visitor_type": "adult",
  "quantity": 2,
  "payment_id": 12345,
  "payment_source": "mpesa",
  "payment_reference": "QGR7XYZ123"
}

// Backend responds with:
{
  "success": true,
  "tickets": [
    {
      "id": 1001,
      "ticket_number": "WRTI-2026-ABC123",
      "qr_code_data": "WRTI-2026-ABC123",
      "qr_code_url": "https://supabase.co/storage/qr/abc123.png",
      "status": "active",
      "valid_from": "2026-01-22T00:00:00Z",
      "valid_until": "2026-01-23T23:59:59Z",
      "visitor_type": "adult",
      "price_paid": 500.00
    }
  ]
}
```

**Frontend stores tickets in localStorage:**
```typescript
localStorage.setItem('wrti_tickets', JSON.stringify(tickets));
```

---

### **5.2 Map Access Validation**

**Frontend checks before allowing map access:**

```typescript
// 1. Quick local check (localStorage)
const localTickets = getLocalTickets();
const hasValidLocal = localTickets.some(t => 
  t.status === 'active' && 
  new Date(t.valid_until) > new Date()
);

if (!hasValidLocal) {
  // 2. Backend verification (authoritative)
  const response = await fetch('/api/tickets/validate', {
    method: 'POST',
    body: JSON.stringify({
      anonymous_user_id: getAnonymousUserId()
    })
  });
  
  const { valid, tickets } = await response.json();
  
  if (!valid) {
    // Show "Purchase Ticket" screen
    navigate('/payment');
  }
}

// 3. Record usage
await fetch('/api/tickets/use', {
  method: 'POST',
  body: JSON.stringify({
    ticket_id: ticket.id
  })
});
```

---

### **5.3 API Endpoints Required**

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/tickets` | POST | Create ticket after payment |
| `/api/tickets/{user_id}` | GET | Get all user tickets |
| `/api/tickets/validate` | POST | Validate if user has active ticket |
| `/api/tickets/use` | POST | Record ticket usage (map access) |
| `/api/tickets/qr/{qr_code}` | GET | Validate QR code at entrance |
| `/api/tickets/{id}` | GET | Get single ticket details |

---

## 6. Bypass Ticket Handling

**When bypass feature is triggered:**

```sql
INSERT INTO tickets (
  ticket_number,
  qr_code_data,
  anonymous_user_id,
  ticket_type_id,
  visitor_type,
  quantity,
  price_paid,
  currency,
  payment_id,
  payment_source,
  status,
  valid_from,
  valid_until,
  issued_by,
  notes
) VALUES (
  'WRTI-2026-BYPASS-XYZ',
  'WRTI-2026-BYPASS-XYZ',
  ?, -- anonymous_user_id
  1, -- ticket_type_id (Single Entry)
  'adult',
  1,
  0.00, -- Free
  'KES',
  NULL, -- No payment record
  'bypass',
  'active',
  NOW(),
  DATE_ADD(NOW(), INTERVAL 1 DAY),
  'bypass',
  'Demo bypass ticket for testing'
);
```

**Bypass tickets are identical to paid tickets** except:
- `price_paid = 0.00`
- `payment_id = NULL`
- `payment_source = 'bypass'`
- `issued_by = 'bypass'`
- `notes` contains reason

---

## 7. Status Lifecycle Management

### **Automatic Status Updates (Cron Job)**

```sql
-- Run every hour: Mark expired tickets
UPDATE tickets
SET status = 'expired'
WHERE status = 'active'
  AND valid_until < NOW();

-- Mark tickets that exceeded usage limit
UPDATE tickets
SET status = 'used'
WHERE status = 'active'
  AND max_usage IS NOT NULL
  AND usage_count >= max_usage;
```

### **Manual Status Changes**

```sql
-- Admin revokes ticket
UPDATE tickets
SET status = 'revoked', notes = 'Refund requested'
WHERE id = ?;
```

---

## 8. Future-Proofing Recommendations

### **✅ Included in Schema**

1. **JSON metadata field** - Store promo codes, referral sources, etc.
2. **device_fingerprint** - Fraud detection (optional)
3. **max_usage** - Support multi-entry passes
4. **ticket_types table** - Easy to add new ticket types
5. **issued_by** - Track ticket origin (system/bypass/admin)

### **🔮 Future Enhancements (Not Yet Implemented)**

1. **Ticket Transfers**
   - Add `transferred_from_user_id` and `transferred_at` fields
   - Allow users to gift tickets

2. **Group Tickets**
   - Add `group_id` field to link multiple tickets
   - Support family passes

3. **Partial Refunds**
   - Add `refund_amount` and `refunded_at` fields

4. **Ticket Upgrades**
   - Add `upgraded_from_ticket_id` field
   - Allow upgrading Single Entry → Day Pass

5. **Geofencing**
   - Add `entry_latitude`, `entry_longitude` fields
   - Validate ticket usage within park boundaries

6. **Multi-Park Support**
   - Add `park_id` field
   - Support multiple WRTI locations

---

## 9. Data Retention & Privacy

### **GDPR/Privacy Considerations**

Since users are **anonymous** (no personal data except optional phone for MPesa):

```sql
-- Anonymize old tickets (run quarterly)
UPDATE tickets
SET 
  anonymous_user_id = CONCAT('ANON-', id),
  device_fingerprint = NULL,
  notes = NULL,
  metadata = NULL
WHERE created_at < DATE_SUB(NOW(), INTERVAL 1 YEAR);
```

### **Backup Strategy**

```sql
-- Archive old tickets to separate table
CREATE TABLE tickets_archive LIKE tickets;

INSERT INTO tickets_archive
SELECT * FROM tickets
WHERE created_at < DATE_SUB(NOW(), INTERVAL 2 YEARS);

DELETE FROM tickets
WHERE created_at < DATE_SUB(NOW(), INTERVAL 2 YEARS);
```

---

## 10. Production Deployment Checklist

### **Before Launch**

- [ ] Create `tickets`, `ticket_types`, `payments` tables
- [ ] Insert initial ticket types
- [ ] Set up indexes (verify with `EXPLAIN` queries)
- [ ] Configure MySQL connection pool (min 5, max 20 connections)
- [ ] Set up automated backups (daily)
- [ ] Create cron job for expiring tickets (hourly)
- [ ] Test QR code generation and validation
- [ ] Load test ticket validation endpoint (target: <100ms response)
- [ ] Set up monitoring alerts (ticket creation failures, validation errors)

### **Performance Targets**

| Operation | Target | Notes |
|-----------|--------|-------|
| Ticket validation | <100ms | Most frequent query |
| Ticket creation | <500ms | Includes QR generation |
| User ticket list | <200ms | Paginated if >50 tickets |
| QR scan validation | <150ms | Park entrance use case |

---

## 11. Example SQL Queries

### **Get valid tickets for user**
```sql
SELECT 
  id,
  ticket_number,
  qr_code_url,
  visitor_type,
  status,
  valid_from,
  valid_until,
  usage_count,
  max_usage,
  created_at
FROM tickets
WHERE anonymous_user_id = 'uuid-here'
  AND status IN ('active', 'used')
ORDER BY created_at DESC;
```

### **Validate QR code**
```sql
SELECT 
  t.id,
  t.ticket_number,
  t.status,
  t.visitor_type,
  t.usage_count,
  t.max_usage,
  t.valid_until,
  tt.name AS ticket_type_name
FROM tickets t
JOIN ticket_types tt ON t.ticket_type_id = tt.id
WHERE t.qr_code_data = 'WRTI-2026-ABC123'
  AND t.status = 'active'
  AND t.valid_from <= NOW()
  AND t.valid_until >= NOW();
```

### **Analytics: Tickets sold today**
```sql
SELECT 
  COUNT(*) AS total_tickets,
  SUM(price_paid) AS total_revenue,
  visitor_type,
  payment_source
FROM tickets
WHERE DATE(created_at) = CURDATE()
  AND payment_source != 'bypass'
GROUP BY visitor_type, payment_source;
```

---

## Summary

This schema provides:

✅ **Anonymous user support** via `anonymous_user_id`  
✅ **Payment tracking** with `payments` table linkage  
✅ **Bypass tickets** via `payment_source = 'bypass'`  
✅ **QR validation** with `qr_code_data` field  
✅ **Status lifecycle** (pending → active → used/expired/revoked)  
✅ **Usage tracking** with `usage_count` and `max_usage`  
✅ **Performance** via strategic indexing  
✅ **Future-proofing** with JSON metadata and extensible design  
✅ **Production-ready** with audit trails and data retention

**This schema is ready for immediate production deployment.**
