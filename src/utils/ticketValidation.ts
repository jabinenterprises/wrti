/**
 * Centralized Ticket Validation Logic
 *
 * Defines what makes a ticket "valid" and provides reusable validation functions.
 * Used across: Map access gating, Tickets page, QR validation
 */

import type { Ticket } from "@/services/mysqlService";

// ============================================================================
// Configuration
// ============================================================================

/**
 * Number of days a ticket remains valid after purchase
 * Default: 1 day (same-day entry)
 */
export const TICKET_VALIDITY_DAYS = 1;

/**
 * Ticket types are represented by `ticket_type_id` in the backend.
 * The frontend does not rely on `entry_type` strings anymore.
 *
 * If you want to restrict which ticket types grant map access, add an allowlist
 * here (e.g. [1, 2]) and update `isValidTicketTypeId` accordingly.
 */
export const VALID_TICKET_TYPE_IDS: number[] | null = null;

// ============================================================================
// Validation Functions
// ============================================================================

/**
 * Check if a ticket is expired based on purchase date
 * @param purchaseDate - Ticket purchase date (ISO 8601 string)
 * @param validityDays - Number of days ticket is valid (default: TICKET_VALIDITY_DAYS)
 * @returns True if ticket is expired
 */
export function isTicketExpired(
  purchaseDate: string,
  validityDays: number = TICKET_VALIDITY_DAYS,
): boolean {
  try {
    const purchase = new Date(purchaseDate);
    const now = new Date();

    // Check if date is valid
    if (isNaN(purchase.getTime())) {
      console.error("Invalid purchase date:", purchaseDate);
      return true; // Treat invalid dates as expired
    }

    const diffMs = now.getTime() - purchase.getTime();
    const diffDays = diffMs / (1000 * 60 * 60 * 24);

    return diffDays > validityDays;
  } catch (error) {
    console.error("Error checking ticket expiration:", error);
    return true; // Treat errors as expired for safety
  }
}

/**
 * Check if a ticket's entry type is valid
 * @param entryType - Entry type from ticket
 * @returns True if entry type is valid
 */
export function isValidTicketTypeId(ticketTypeId: number): boolean {
  if (!Number.isFinite(ticketTypeId) || ticketTypeId <= 0) return false;
  if (!VALID_TICKET_TYPE_IDS) return true;
  return VALID_TICKET_TYPE_IDS.includes(ticketTypeId);
}

/**
 * Check if a ticket status is "valid"
 * @param status - Ticket status
 * @returns True if status is "valid"
 */
export function hasValidStatus(status: string): boolean {
  return status === "active";
}

/**
 * Comprehensive ticket validation
 * Checks: status, expiration, entry type
 *
 * @param ticket - Ticket to validate
 * @param options - Validation options
 * @returns Validation result with reason if invalid
 */
export interface TicketValidationOptions {
  checkExpiration?: boolean;
  checkTicketType?: boolean;
  checkStatus?: boolean;
  validityDays?: number;
}

export interface TicketValidationResult {
  isValid: boolean;
  reason?: string;
}

export function validateTicket(
  ticket: Ticket,
  options: TicketValidationOptions = {},
): TicketValidationResult {
  const {
    checkExpiration = true,
    checkTicketType = true,
    checkStatus = true,
    validityDays = TICKET_VALIDITY_DAYS,
  } = options;

  // Check status
  if (checkStatus && !hasValidStatus(ticket.status)) {
    return {
      isValid: false,
      reason: `Ticket status is "${ticket.status}" (must be "active")`,
    };
  }

  // Check expiration
  if (checkExpiration && isTicketExpired(ticket.valid_until, validityDays)) {
    return {
      isValid: false,
      reason: "Ticket has expired",
    };
  }

  // Check ticket type id
  if (checkTicketType && !isValidTicketTypeId(ticket.ticket_type_id)) {
    return {
      isValid: false,
      reason: `Ticket type "${ticket.ticket_type_id}" is not valid for map access`,
    };
  }

  return {
    isValid: true,
  };
}

/**
 * Check if user has at least one valid ticket
 * @param tickets - Array of tickets
 * @param options - Validation options
 * @returns True if at least one ticket is valid
 */
export function hasAnyValidTicket(
  tickets: Ticket[],
  options: TicketValidationOptions = {},
): boolean {
  return tickets.some((ticket) => validateTicket(ticket, options).isValid);
}

/**
 * Filter tickets to only valid ones
 * @param tickets - Array of tickets
 * @param options - Validation options
 * @returns Array of valid tickets
 */
export function getValidTickets(
  tickets: Ticket[],
  options: TicketValidationOptions = {},
): Ticket[] {
  return tickets.filter((ticket) => validateTicket(ticket, options).isValid);
}

/**
 * Get validation status for display
 * @param ticket - Ticket to check
 * @returns Human-readable status
 */
export function getTicketDisplayStatus(ticket: Ticket): {
  status: "valid" | "expired" | "used" | "invalid";
  label: string;
  color: "green" | "red" | "gray" | "orange";
} {
  // Check database status first
  if (ticket.status === "used") {
    return {
      status: "used",
      label: "Used",
      color: "gray",
    };
  }

  if (ticket.status !== "active") {
    return {
      status: "invalid",
      label: "Invalid",
      color: "red",
    };
  }

  // Check expiration
  if (isTicketExpired(ticket.valid_until)) {
    return {
      status: "expired",
      label: "Expired",
      color: "orange",
    };
  }

  return {
    status: "valid",
    label: "Valid",
    color: "green",
  };
}

/**
 * Get remaining validity time for a ticket
 * @param purchaseDate - Ticket purchase date
 * @param validityDays - Number of days ticket is valid
 * @returns Remaining time in milliseconds (negative if expired)
 */
export function getRemainingValidity(
  purchaseDate: string,
  validityDays: number = TICKET_VALIDITY_DAYS,
): number {
  try {
    const purchase = new Date(purchaseDate);
    const expiry = new Date(
      purchase.getTime() + validityDays * 24 * 60 * 60 * 1000,
    );
    const now = new Date();

    return expiry.getTime() - now.getTime();
  } catch (error) {
    console.error("Error calculating remaining validity:", error);
    return -1; // Expired
  }
}

/**
 * Format remaining validity as human-readable string
 * @param purchaseDate - Ticket purchase date
 * @param validityDays - Number of days ticket is valid
 * @returns Human-readable string (e.g., "5 hours left", "Expired")
 */
export function formatRemainingValidity(
  purchaseDate: string,
  validityDays: number = TICKET_VALIDITY_DAYS,
): string {
  const remaining = getRemainingValidity(purchaseDate, validityDays);

  if (remaining <= 0) {
    return "Expired";
  }

  const hours = Math.floor(remaining / (1000 * 60 * 60));
  const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));

  if (hours > 24) {
    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? "s" : ""} left`;
  }

  if (hours > 0) {
    return `${hours} hour${hours > 1 ? "s" : ""} left`;
  }

  return `${minutes} minute${minutes > 1 ? "s" : ""} left`;
}
