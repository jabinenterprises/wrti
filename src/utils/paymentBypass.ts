/**
 * Payment Bypass System (Concealed Feature)
 *
 * This feature allows bypassing the MPesa payment flow for testing/demo purposes.
 *
 * SECURITY:
 * - Gated by environment variable (VITE_ENABLE_PAYMENT_BYPASS)
 * - Requires deliberate trigger (7 rapid taps on logo)
 * - Not discoverable via normal UI
 * - Bypassed tickets are tagged with payment_source: "bypass"
 *
 * USAGE:
 * 1. Set VITE_ENABLE_PAYMENT_BYPASS=true in .env
 * 2. On payment page, tap the WRTI logo 7 times rapidly (within 3 seconds)
 * 3. A hidden "Demo Bypass" button will appear
 * 4. Click to skip payment and issue valid ticket
 *
 * PRODUCTION:
 * - Set VITE_ENABLE_PAYMENT_BYPASS=false or remove from .env
 * - Bypass will be completely disabled
 */

const BYPASS_ENABLED = import.meta.env.VITE_ENABLE_PAYMENT_BYPASS === "true";
const TAP_THRESHOLD = 7; // Number of taps required
const TAP_WINDOW = 3000; // Time window in ms

let tapCount = 0;
let tapTimer: NodeJS.Timeout | null = null;
let bypassUnlocked = false;

/**
 * Check if bypass feature is enabled via environment variable
 */
export function isBypassEnabled(): boolean {
  return BYPASS_ENABLED;
}

/**
 * Handle tap on trigger element (e.g., logo)
 * Returns true if bypass is unlocked after this tap
 */
export function handleBypassTriggerTap(): boolean {
  if (!BYPASS_ENABLED) return false;

  tapCount++;

  // Reset timer on each tap
  if (tapTimer) {
    clearTimeout(tapTimer);
  }

  // Set new timer to reset tap count
  tapTimer = setTimeout(() => {
    tapCount = 0;
    tapTimer = null;
  }, TAP_WINDOW);

  // Check if threshold reached
  if (tapCount >= TAP_THRESHOLD) {
    bypassUnlocked = true;
    tapCount = 0;
    if (tapTimer) {
      clearTimeout(tapTimer);
      tapTimer = null;
    }
    console.log("🔓 Payment bypass unlocked");
    return true;
  }

  return false;
}

/**
 * Check if bypass is currently unlocked
 */
export function isBypassUnlocked(): boolean {
  return BYPASS_ENABLED && bypassUnlocked;
}

/**
 * Reset bypass unlock state
 */
export function resetBypassUnlock(): void {
  bypassUnlocked = false;
  tapCount = 0;
  if (tapTimer) {
    clearTimeout(tapTimer);
    tapTimer = null;
  }
}

/**
 * Generate a bypass ticket (without payment)
 * This creates a valid ticket with payment_source: "bypass"
 */
export async function generateBypassTicket(
  name: string,
  attendees: Array<{
    name: string;
    email?: string;
    phone?: string;
    type?: string;
  }>,
  totalPrice: number,
): Promise<any[]> {
  if (!BYPASS_ENABLED || !bypassUnlocked) {
    throw new Error("Bypass not enabled or unlocked");
  }

  // Import here to avoid circular dependencies
  const { getAnonymousUserId } = await import("./anonymousUser");
  const { createBypassTickets } = await import("../services/mysqlService");
  const { addTicketLocally } = await import("./ticketStorage");

  const anonymousUserId = getAnonymousUserId();

  try {
    // Map attendees to ticket creation payload
    const ticketsPayload = attendees.map((attendee) => ({
      ticket_type_id: 1, // Default to ticket type 1 (Single Entry)
      visitor_type: (attendee.type || "adult") as
        | "adult"
        | "child"
        | "senior"
        | "student",
    }));

    // Create all tickets via backend in one call
    const createdTickets = await createBypassTickets({
      anonymous_user_id: anonymousUserId,
      name: name,
      tickets: ticketsPayload,
      notes: `Demo bypass - ${attendees.length} attendee(s)`,
    });

    // Save all tickets to localStorage
    createdTickets.forEach((ticket) => {
      addTicketLocally(ticket);
    });

    console.log(`✅ Generated ${createdTickets.length} bypass ticket(s)`);
    return createdTickets;
  } catch (error) {
    console.error("Failed to generate bypass tickets:", error);
    throw error;
  }
}
