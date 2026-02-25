/**
 * Utility functions for date/time handling with ICP nanosecond timestamps
 */

const NS_PER_MS = BigInt(1_000_000);
const MS_PER_DAY = 86_400_000;

/**
 * Convert nanosecond timestamp (bigint) to a Date object
 */
export function nsToDate(ns: bigint): Date {
  return new Date(Number(ns / NS_PER_MS));
}

/**
 * Format nanosecond timestamp to readable date string
 */
export function formatDate(ns: bigint): string {
  const date = nsToDate(ns);
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: '2-digit'
  });
}

/**
 * Format nanosecond timestamp to readable time string
 */
export function formatTime(ns: bigint): string {
  const date = nsToDate(ns);
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
}

/**
 * Format nanosecond timestamp to date + time string
 */
export function formatDateTime(ns: bigint): string {
  const date = nsToDate(ns);
  return date.toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
}

/**
 * Get start and end timestamps (in nanoseconds) for today
 */
export function getTodayRange(): { start: bigint; end: bigint } {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  return {
    start: BigInt(start.getTime()) * NS_PER_MS,
    end: BigInt(end.getTime()) * NS_PER_MS
  };
}

/**
 * Get start and end timestamps for a given date string (YYYY-MM-DD)
 */
export function getDateRange(dateStr: string): { start: bigint; end: bigint } {
  const [year, month, day] = dateStr.split('-').map(Number);
  const start = new Date(year, month - 1, day, 0, 0, 0, 0);
  const end = new Date(year, month - 1, day, 23, 59, 59, 999);
  return {
    start: BigInt(start.getTime()) * NS_PER_MS,
    end: BigInt(end.getTime()) * NS_PER_MS
  };
}

/**
 * Get start timestamp for N days ago
 */
export function getDaysAgoStart(days: number): bigint {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(0, 0, 0, 0);
  return BigInt(date.getTime()) * NS_PER_MS;
}

/**
 * Format a date input value (YYYY-MM-DD) from a Date
 */
export function toDateInputValue(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Get today's date as YYYY-MM-DD string
 */
export function todayString(): string {
  return toDateInputValue(new Date());
}

/**
 * Calculate attendance percentage
 */
export function calcPercentage(present: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((present / total) * 100);
}
