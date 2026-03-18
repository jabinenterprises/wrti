/**
 * MySQL Service Layer
 *
 * Centralized service for all MySQL operations via REST API.
 * Handles: Payments, Tickets, Prices, Anonymous Users
 *
 * DO NOT use this service for:
 * - Trees (use supabaseService)
 * - Images (use supabaseService)
 * - Audio (use supabaseService)
 */

const MYSQL_API_URL =
  import.meta.env.VITE_MYSQL_API_URL || "http://localhost:8000";
// import.meta.env.VITE_MYSQL_API_URL || "https://stk-backend.vercel.app";

// ============================================================================
// Types
// ============================================================================

export interface Ticket {
  id: number;
  ticket_number: string;
  anonymous_user_id: string;
  ticket_type_id: number;
  visitor_type: "adult" | "child" | "senior" | "student";
  visitor_name?: string | null;
  visitor_email?: string | null;
  visitor_phone?: string | null;
  quantity: number;
  price_paid: number;
  currency: string;
  payment_id?: number | null;
  payment_source: "mpesa" | "card" | "bypass" | "manual";
  payment_reference?: string | null;
  status: "active" | "used" | "expired" | "revoked" | "pending";
  valid_from: string;
  valid_until: string;
  qr_code_data: string;
  usage_count?: number;
  max_usage?: number | null;
  issued_by?: "system" | "bypass" | "admin" | "api";
  notes?: string | null;
  metadata?: unknown;
  created_at: string;
  updated_at?: string;
  ticketType?: {
    id: number;
    name: string;
    base_price: number;
    validity_days: number;
    max_usage: number | null;
    is_active: boolean;
    sort_order?: number;
  };
}

export interface TicketPayload {
  anonymous_user_id: string;
  visitor_name: string;
  visitor_email?: string;
  visitor_phone?: string;
  ticket_type_id: number;
  visitor_type: "adult" | "child" | "senior" | "student";
  payment_source: "mpesa" | "card" | "bypass" | "manual";
  payment_reference?: string;
}

export interface Price {
  id: number;
  visitor_type: "adult" | "child";
  item_type: string;
  amount: number;
  currency: string;
  created_at?: string;
  updated_at?: string;
}

export interface TicketValidationResult {
  valid: boolean;
  ticket?: Ticket;
  message: string;
}

// ============================================================================
// Pricing Operations
// ============================================================================

/**
 * Fetch all ticket prices from MySQL
 * @returns Object with adult and child prices
 */
export async function fetchTicketPrices(): Promise<{
  adult: Price[];
  child: Price[];
}> {
  try {
    const response = await fetch(`${MYSQL_API_URL}/api/prices`);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    if (!data.prices || !Array.isArray(data.prices)) {
      throw new Error("Invalid pricing data format");
    }

    // Separate adult and child prices
    const adult = data.prices.filter((p: Price) => p.visitor_type === "adult");
    const child = data.prices.filter((p: Price) => p.visitor_type === "child");

    return { adult, child };
  } catch (error) {
    console.error("Failed to fetch ticket prices:", error);
    throw error;
  }
}

/**
 * Fetch prices for a specific visitor type
 * @param visitorType - "adult" or "child"
 */
export async function fetchPricesByType(
  visitorType: "adult" | "child",
): Promise<Price[]> {
  const { adult, child } = await fetchTicketPrices();
  return visitorType === "adult" ? adult : child;
}

// ============================================================================
// Ticket Operations
// ============================================================================

/**
 * Create bypass tickets via backend
 * @param payload - Bypass ticket creation payload
 * @returns Created tickets array
 */
export async function createBypassTickets(payload: {
  anonymous_user_id: string;
  name: string;
  tickets: Array<{
    ticket_type_id: number;
    visitor_type: "adult" | "child" | "senior" | "student";
  }>;
  notes?: string;
}): Promise<Ticket[]> {
  try {
    const response = await fetch(`${MYSQL_API_URL}/api/payments/bypass`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || `HTTP ${response.status}: ${response.statusText}`,
      );
    }

    const data = await response.json();

    if (!data.success || !data.tickets || !Array.isArray(data.tickets)) {
      throw new Error("Invalid bypass tickets response format");
    }

    return data.tickets;
  } catch (error) {
    console.error("Failed to create bypass tickets:", error);
    throw error;
  }
}

/**
 * Confirm payment and issue tickets via backend
 * @param payload - Payment confirmation payload
 * @returns Created tickets array
 */
export async function confirmPaymentAndIssueTickets(payload: {
  payment_reference: string;
  anonymous_user_id: string;
  tickets: Array<{
    ticket_type_id: number;
    visitor_type: "adult" | "child" | "senior" | "student";
  }>;
}): Promise<Ticket[]> {
  try {
    const response = await fetch(`${MYSQL_API_URL}/api/payments/confirm`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || `HTTP ${response.status}: ${response.statusText}`,
      );
    }

    const data = await response.json();

    if (!data.success || !data.tickets || !Array.isArray(data.tickets)) {
      throw new Error("Invalid payment confirmation response format");
    }

    return data.tickets;
  } catch (error) {
    console.error("Failed to confirm payment and issue tickets:", error);
    throw error;
  }
}

/**
 * Fetch all tickets for a specific anonymous user
 * @param anonymousUserId - Anonymous user ID
 * @returns Array of tickets
 */
export async function fetchUserTickets(
  anonymousUserId: string,
): Promise<Ticket[]> {
  try {
    const response = await fetch(
      `${MYSQL_API_URL}/api/tickets/${anonymousUserId}`,
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    if (!data.tickets || !Array.isArray(data.tickets)) {
      throw new Error("Invalid tickets response format");
    }

    return data.tickets;
  } catch (error) {
    console.error("Failed to fetch user tickets:", error);
    throw error;
  }
}

/**
 * Validate a ticket by ticket number
 * @param ticketNumber - Ticket number to validate
 * @returns Validation result
 */
export async function validateTicket(
  ticketNumber: string,
): Promise<TicketValidationResult> {
  try {
    const response = await fetch(
      `${MYSQL_API_URL}/api/tickets/validate/${ticketNumber}`,
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    return {
      valid: data.valid || false,
      ticket: data.ticket,
      message: data.message || "Validation failed",
    };
  } catch (error) {
    console.error("Failed to validate ticket:", error);
    throw error;
  }
}

/**
 * Check if a user has at least one valid ticket
 * @param anonymousUserId - Anonymous user ID
 * @returns True if user has valid ticket
 */
export async function hasValidTicket(
  anonymousUserId: string,
): Promise<boolean> {
  try {
    const response = await fetch(`${MYSQL_API_URL}/api/tickets/validate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ anonymous_user_id: anonymousUserId }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    return data.success && data.valid === true;
  } catch (error) {
    console.error("Failed to check for valid tickets:", error);
    return false;
  }
}

// ============================================================================
// Payment Operations
// ============================================================================

export interface PaymentPayload {
  phone: string;
  amount: number;
  accountReference: string;
  transactionDesc: string;
}

export interface PaymentResponse {
  success: boolean;
  message: string;
  checkoutRequestID?: string;
  merchantRequestID?: string;
}

/**
 * Initiate MPesa STK Push payment
 * @param payload - Payment payload
 * @returns Payment response
 */
export async function initiateMpesaPayment(
  payload: PaymentPayload,
): Promise<PaymentResponse> {
  try {
    const response = await fetch(`${MYSQL_API_URL}/stkpush`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    return {
      success: data.success || false,
      message: data.message || "Payment initiation failed",
      checkoutRequestID: data.checkoutRequestID,
      merchantRequestID: data.merchantRequestID,
    };
  } catch (error) {
    console.error("Failed to initiate MPesa payment:", error);
    throw error;
  }
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Format price with currency
 * @param amount - Price amount
 * @param currency - Currency code (default: "KES")
 */
export function formatPrice(amount: number, currency: string = "KES"): string {
  return `${currency} ${amount.toFixed(2)}`;
}

/**
 * Check if ticket is expired based on purchase date
 * @param purchaseDate - Ticket purchase date
 * @param validityDays - Number of days ticket is valid (default: 1)
 */
export function isTicketExpired(
  purchaseDate: string,
  validityDays: number = 1,
): boolean {
  const purchase = new Date(purchaseDate);
  const now = new Date();
  const diffMs = now.getTime() - purchase.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  return diffDays > validityDays;
}

/**
 * Generate ticket number
 * Format: TKT-{timestamp}-{index}-{random}
 */
export function generateTicketNumber(index: number = 0): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `TKT-${timestamp}-${index}-${random}`;
}
