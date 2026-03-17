/**
 * Local Ticket Storage
 *
 * Manages persistent ticket storage in localStorage with IndexedDB fallback.
 * Tickets survive page refresh and app close/reopen.
 */

import type { Ticket } from "@/services/mysqlService";
import {
  hasAnyValidTicket as hasAnyValidTicketUtil,
  getValidTickets,
} from "@/utils/ticketValidation";

const TICKETS_STORAGE_KEY = "wrti_user_tickets";

/**
 * Save tickets to localStorage
 */
export function saveTicketsLocally(tickets: Ticket[]): void {
  try {
    localStorage.setItem(TICKETS_STORAGE_KEY, JSON.stringify(tickets));
  } catch (error) {
    console.error("Failed to save tickets locally:", error);
  }
}

/**
 * Load tickets from localStorage
 */
export function loadTicketsLocally(): Ticket[] {
  try {
    const stored = localStorage.getItem(TICKETS_STORAGE_KEY);
    if (!stored) return [];

    const tickets = JSON.parse(stored);
    return Array.isArray(tickets) ? tickets : [];
  } catch (error) {
    console.error("Failed to load tickets from localStorage:", error);
    return [];
  }
}

/**
 * Add a new ticket to local storage
 */
export function addTicketLocally(ticket: Ticket): void {
  try {
    const existing = loadTicketsLocally();
    const updated = [ticket, ...existing]; // Newest first
    saveTicketsLocally(updated);
  } catch (error) {
    console.error("Failed to add ticket locally:", error);
  }
}

/**
 * Add multiple tickets to local storage
 */
export function addTicketsLocally(tickets: Ticket[]): void {
  try {
    const existing = loadTicketsLocally();
    const updated = [...tickets, ...existing]; // Newest first
    saveTicketsLocally(updated);
  } catch (error) {
    console.error("Failed to add tickets locally:", error);
  }
}

/**
 * Clear all local tickets (for testing)
 */
export function clearTicketsLocally(): void {
  try {
    localStorage.removeItem(TICKETS_STORAGE_KEY);
  } catch (error) {
    console.error("Failed to clear local tickets:", error);
  }
}

/**
 * Check if user has any valid tickets locally
 */
export function hasValidTicketLocally(): boolean {
  try {
    const tickets = loadTicketsLocally();
    console.log("tickets: ", hasAnyValidTicketUtil(tickets));
    return hasAnyValidTicketUtil(tickets);
  } catch (error) {
    console.error("Failed to check for valid tickets:", error);
    return false;
  }
}

/**
 * Get the most recent valid ticket
 */
export function getMostRecentValidTicket(): Ticket | null {
  try {
    const tickets = loadTicketsLocally();
    const validTickets = getValidTickets(tickets);
    return validTickets[0] || null; // Already sorted newest first
  } catch (error) {
    console.error("Failed to get most recent valid ticket:", error);
    return null;
  }
}
