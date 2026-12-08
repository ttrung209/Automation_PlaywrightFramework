import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

function parseBoolean(value: string | undefined, defaultValue: boolean): boolean {
  if (value === undefined) return defaultValue;
  return value.toLowerCase() === 'true';
}

function parseNumber(value: string | undefined, defaultValue: number): number {
  if (!value) return defaultValue;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : defaultValue;
}

export const env = {
  baseUrl: process.env.BASE_URL || 'https://goldprice.org',
  headless: parseBoolean(process.env.HEADLESS, true),
  timeout: parseNumber(process.env.TEST_TIMEOUT, 60_000),
  expectTimeout: parseNumber(process.env.EXPECT_TIMEOUT, 15_000),
} as const;
