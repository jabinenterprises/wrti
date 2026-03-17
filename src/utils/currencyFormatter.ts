/**
 * Currency Formatting Utilities
 * 
 * Centralized currency formatting to ensure consistency across the app.
 * Handles: KES (Kenyan Shilling), USD, EUR, etc.
 */

export type CurrencyCode = "KES" | "USD" | "EUR" | "GBP";

export interface FormatOptions {
  currency?: CurrencyCode;
  showSymbol?: boolean;
  showCode?: boolean;
  decimals?: number;
  locale?: string;
}

/**
 * Currency symbols map
 */
const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  KES: "KSh",
  USD: "$",
  EUR: "€",
  GBP: "£",
};

/**
 * Format price with currency
 * 
 * @param amount - Price amount (in major units, e.g., 500 = 500 KES)
 * @param options - Formatting options
 * @returns Formatted price string
 * 
 * @example
 * formatPrice(500) // "KSh 500.00"
 * formatPrice(500, { showSymbol: false }) // "500.00"
 * formatPrice(500, { showCode: true }) // "KSh 500.00 KES"
 * formatPrice(1234.56, { decimals: 0 }) // "KSh 1,235"
 */
export function formatPrice(
  amount: number,
  options: FormatOptions = {}
): string {
  const {
    currency = "KES",
    showSymbol = true,
    showCode = false,
    decimals = 2,
    locale = "en-KE",
  } = options;

  // Handle NaN, null, undefined
  if (typeof amount !== "number" || isNaN(amount)) {
    console.warn("Invalid amount for formatPrice:", amount);
    return showSymbol ? `${CURRENCY_SYMBOLS[currency]} 0.00` : "0.00";
  }

  // Format number with locale
  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);

  // Build result
  let result = formatted;

  if (showSymbol) {
    result = `${CURRENCY_SYMBOLS[currency]} ${result}`;
  }

  if (showCode) {
    result = `${result} ${currency}`;
  }

  return result;
}

/**
 * Format price compactly (e.g., 1.5K, 2.3M)
 * 
 * @param amount - Price amount
 * @param options - Formatting options
 * @returns Compact formatted price
 * 
 * @example
 * formatPriceCompact(1500) // "KSh 1.5K"
 * formatPriceCompact(2300000) // "KSh 2.3M"
 */
export function formatPriceCompact(
  amount: number,
  options: FormatOptions = {}
): string {
  const { currency = "KES", showSymbol = true } = options;

  if (typeof amount !== "number" || isNaN(amount)) {
    return formatPrice(0, options);
  }

  let value = amount;
  let suffix = "";

  if (amount >= 1_000_000) {
    value = amount / 1_000_000;
    suffix = "M";
  } else if (amount >= 1_000) {
    value = amount / 1_000;
    suffix = "K";
  }

  const formatted = value.toFixed(1).replace(/\.0$/, "") + suffix;

  if (showSymbol) {
    return `${CURRENCY_SYMBOLS[currency]} ${formatted}`;
  }

  return formatted;
}

/**
 * Parse price string to number
 * Handles various formats: "500", "500.00", "KSh 500", "$500.00"
 * 
 * @param priceString - Price string to parse
 * @returns Numeric value or 0 if invalid
 * 
 * @example
 * parsePrice("500") // 500
 * parsePrice("KSh 1,234.56") // 1234.56
 * parsePrice("invalid") // 0
 */
export function parsePrice(priceString: string): number {
  if (!priceString || typeof priceString !== "string") {
    return 0;
  }

  // Remove currency symbols and codes
  let cleaned = priceString
    .replace(/KSh|KES|\$|USD|€|EUR|£|GBP/gi, "")
    .replace(/,/g, "") // Remove thousand separators
    .trim();

  const parsed = parseFloat(cleaned);

  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Validate if amount is a valid price
 * 
 * @param amount - Amount to validate
 * @param options - Validation options
 * @returns True if valid
 */
export interface PriceValidationOptions {
  min?: number;
  max?: number;
  allowZero?: boolean;
  allowNegative?: boolean;
}

export function isValidPrice(
  amount: number,
  options: PriceValidationOptions = {}
): boolean {
  const {
    min = 0,
    max = Infinity,
    allowZero = false,
    allowNegative = false,
  } = options;

  if (typeof amount !== "number" || isNaN(amount)) {
    return false;
  }

  if (!allowZero && amount === 0) {
    return false;
  }

  if (!allowNegative && amount < 0) {
    return false;
  }

  if (amount < min || amount > max) {
    return false;
  }

  return true;
}

/**
 * Calculate total price from items
 * 
 * @param items - Array of prices
 * @returns Total price (never NaN)
 */
export function calculateTotal(items: number[]): number {
  if (!Array.isArray(items)) {
    return 0;
  }

  const total = items.reduce((sum, item) => {
    const value = typeof item === "number" && !isNaN(item) ? item : 0;
    return sum + value;
  }, 0);

  return total;
}

/**
 * Format price range
 * 
 * @param min - Minimum price
 * @param max - Maximum price
 * @param options - Formatting options
 * @returns Formatted price range
 * 
 * @example
 * formatPriceRange(100, 500) // "KSh 100.00 - KSh 500.00"
 * formatPriceRange(100, 500, { decimals: 0 }) // "KSh 100 - KSh 500"
 */
export function formatPriceRange(
  min: number,
  max: number,
  options: FormatOptions = {}
): string {
  const minFormatted = formatPrice(min, options);
  const maxFormatted = formatPrice(max, options);
  return `${minFormatted} - ${maxFormatted}`;
}
