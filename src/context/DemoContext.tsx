import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { SEEDED_PROPERTIES } from "../data/properties";
import {
  clearDemoStorage,
  createDemoId,
  loadBookings,
  loadInquiries,
  loadSavedIds,
  saveBookings,
  saveInquiries,
  saveSavedIds,
} from "../lib/storage";
import type {
  InquiryRecord,
  PropertyListing,
  ViewingBookingRecord,
} from "../types";

export interface NewInquiryInput {
  propertyId: string;
  propertySlug: string;
  propertyTitle: string;
  fullName: string;
  email: string;
  phone: string;
  preferredContact: "Email" | "Phone";
  message: string;
}

export interface NewBookingInput {
  propertyId: string;
  propertySlug: string;
  propertyTitle: string;
  fullName: string;
  email: string;
  phone: string;
  date: string;
  timeSlot: string;
  tourFormat: "In-person" | "Live video";
  attendees: number;
  notes: string;
}

interface DemoContextValue {
  listings: PropertyListing[];
  inquiries: InquiryRecord[];
  bookings: ViewingBookingRecord[];
  savedIds: string[];
  guideOpen: boolean;
  setGuideOpen: (open: boolean) => void;
  toastMessage: string | null;
  dismissToast: () => void;
  submitInquiry: (input: NewInquiryInput) => InquiryRecord;
  submitBooking: (input: NewBookingInput) => ViewingBookingRecord;
  toggleSaved: (propertyId: string) => void;
  deleteInquiry: (id: string) => void;
  cancelBooking: (id: string) => void;
  resetDemoData: () => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [inquiries, setInquiries] = useState<InquiryRecord[]>(() => loadInquiries());
  const [bookings, setBookings] = useState<ViewingBookingRecord[]>(() => loadBookings());
  const [savedIds, setSavedIds] = useState<string[]>(() => loadSavedIds());
  const [guideOpen, setGuideOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    saveInquiries(inquiries);
  }, [inquiries]);

  useEffect(() => {
    saveBookings(bookings);
  }, [bookings]);

  useEffect(() => {
    saveSavedIds(savedIds);
  }, [savedIds]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 4200);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const submitInquiry = useCallback(
    (input: NewInquiryInput): InquiryRecord => {
      const record: InquiryRecord = {
        ...input,
        id: createDemoId("INQ"),
        createdAt: new Date().toISOString(),
        simulated: true,
      };
      setInquiries((prev) => [record, ...prev]);
      showToast(`Simulated inquiry saved (${record.id}). No email was sent.`);
      return record;
    },
    [showToast]
  );

  const submitBooking = useCallback(
    (input: NewBookingInput): ViewingBookingRecord => {
      const record: ViewingBookingRecord = {
        ...input,
        id: createDemoId("BKG"),
        createdAt: new Date().toISOString(),
        simulated: true,
      };
      setBookings((prev) => [record, ...prev]);
      showToast(`Simulated viewing booked (${record.id}) for ${record.date} at ${record.timeSlot}.`);
      return record;
    },
    [showToast]
  );

  const toggleSaved = useCallback(
    (propertyId: string) => {
      setSavedIds((prev) => {
        const exists = prev.includes(propertyId);
        const next = exists ? prev.filter((id) => id !== propertyId) : [...prev, propertyId];
        showToast(exists ? "Removed from saved residences." : "Saved to your demo shortlist.");
        return next;
      });
    },
    [showToast]
  );

  const deleteInquiry = useCallback(
    (id: string) => {
      setInquiries((prev) => prev.filter((item) => item.id !== id));
      showToast("Simulated inquiry removed.");
    },
    [showToast]
  );

  const cancelBooking = useCallback(
    (id: string) => {
      setBookings((prev) => prev.filter((item) => item.id !== id));
      showToast("Simulated viewing cancelled.");
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    clearDemoStorage();
    setInquiries([]);
    setBookings([]);
    setSavedIds([]);
    showToast("Demo reset complete. Seeded listings restored and simulated requests cleared.");
  }, [showToast]);

  const value = useMemo<DemoContextValue>(
    () => ({
      listings: SEEDED_PROPERTIES,
      inquiries,
      bookings,
      savedIds,
      guideOpen,
      setGuideOpen,
      toastMessage,
      dismissToast: () => setToastMessage(null),
      submitInquiry,
      submitBooking,
      toggleSaved,
      deleteInquiry,
      cancelBooking,
      resetDemoData,
    }),
    [
      inquiries,
      bookings,
      savedIds,
      guideOpen,
      toastMessage,
      submitInquiry,
      submitBooking,
      toggleSaved,
      deleteInquiry,
      cancelBooking,
      resetDemoData,
    ]
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo(): DemoContextValue {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
}
