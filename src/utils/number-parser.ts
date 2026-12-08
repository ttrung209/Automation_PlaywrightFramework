/**
 * Parses a formatted numeric string (e.g. "3,778.76", "-18.30", "+113.72%") into a number.
 */
export function parseNumericValue(raw: string): number {
  const cleaned = raw.replace(/[^0-9.+-]/g, '');
  const value = Number.parseFloat(cleaned);
  if (Number.isNaN(value)) {
    throw new Error(`Unable to parse numeric value from "${raw}"`);
  }
  return value;
}

export const TROY_OUNCE_IN_GRAMS = 31.1034768;
