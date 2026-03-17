/**
 * Anonymous User Identity System
 * 
 * Generates and persists a unique identifier for users without requiring login/signup.
 * This ID is used to:
 * - Persist tickets locally
 * - Sync tickets with MySQL backend
 * - Track purchases across sessions
 */

const ANONYMOUS_USER_KEY = "wrti_anonymous_user_id";

/**
 * Generate a unique anonymous user ID
 * Format: anon_{timestamp}_{random}
 */
function generateAnonymousUserId(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 15);
  return `anon_${timestamp}_${random}`;
}

/**
 * Get or create anonymous user ID
 * Returns existing ID from localStorage or creates a new one
 */
export function getAnonymousUserId(): string {
  try {
    const existingId = localStorage.getItem(ANONYMOUS_USER_KEY);
    
    if (existingId) {
      return existingId;
    }
    
    const newId = generateAnonymousUserId();
    localStorage.setItem(ANONYMOUS_USER_KEY, newId);
    return newId;
  } catch (error) {
    console.error("Failed to get/set anonymous user ID:", error);
    // Fallback to session-only ID if localStorage fails
    return generateAnonymousUserId();
  }
}

/**
 * Check if anonymous user ID exists
 */
export function hasAnonymousUserId(): boolean {
  try {
    return !!localStorage.getItem(ANONYMOUS_USER_KEY);
  } catch {
    return false;
  }
}

/**
 * Clear anonymous user ID (for testing/debugging)
 */
export function clearAnonymousUserId(): void {
  try {
    localStorage.removeItem(ANONYMOUS_USER_KEY);
  } catch (error) {
    console.error("Failed to clear anonymous user ID:", error);
  }
}
