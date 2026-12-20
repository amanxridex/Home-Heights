import type { InquiryRecord, ViewingBookingRecord } from "../types";

export const STORAGE_KEYS = {
  inquiries: "home-heights:demo:inquiries:v1",
  bookings: "home-heights:demo:bookings:v1",
  savedIds: "home-heights:demo:saved:v1",
} as const;

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function loadInquiries(): InquiryRecord[] {
  return safeReadJson<InquiryRecord[]>(STORAGE_KEYS.inquiries, []);
}

export function saveInquiries(items: InquiryRecord[]): void {
  safeWriteJson(STORAGE_KEYS.inquiries, items);
}

export function loadBookings(): ViewingBookingRecord[] {
  return safeReadJson<ViewingBookingRecord[]>(STORAGE_KEYS.bookings, []);
}

export function saveBookings(items: ViewingBookingRecord[]): void {
  safeWriteJson(STORAGE_KEYS.bookings, items);
}

export function loadSavedIds(): string[] {
  return safeReadJson<string[]>(STORAGE_KEYS.savedIds, []);
}

export function saveSavedIds(ids: string[]): void {
  safeWriteJson(STORAGE_KEYS.savedIds, ids);
}

export function clearDemoStorage(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.inquiries);
    window.localStorage.removeItem(STORAGE_KEYS.bookings);
    window.localStorage.removeItem(STORAGE_KEYS.savedIds);
  } catch {
    // Ignore errors
  }
}

export function createDemoId(prefix: "INQ" | "BKG"): string {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = Math.random().toString(36).toUpperCase().slice(2, 5);
  return `HH-${prefix}-${stamp}-${rand}`;
}
