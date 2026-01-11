/**
 * Formats a number as USD currency
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Parses a currency string or number input to a number
 * Returns 0 for invalid inputs
 */
export function parseCurrencyInput(value: string): number {
  // Remove currency symbols, commas, and whitespace
  const cleaned = value.replace(/[$,\s]/g, "");
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Formats a number for display in an input field (no currency symbol)
 */
export function formatInputValue(value: number): string {
  if (value === 0) return "";
  return value.toFixed(2);
}

/**
 * Clamps a value between min and max
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Validates that a value is a non-negative number
 */
export function isValidPositiveNumber(value: number): boolean {
  return !isNaN(value) && isFinite(value) && value >= 0;
}

