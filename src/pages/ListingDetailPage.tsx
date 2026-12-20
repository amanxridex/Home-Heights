import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Info,
  Maximize2,
  X,
} from "lucide-react";
import { TIME_SLOTS } from "../data/properties";
import { useDemo } from "../context/DemoContext";
import { formatCurrency, getTomorrowIsoDate } from "../lib/format";
import type { InquiryRecord, ViewingBookingRecord } from "../types";
import styles from "./ListingDetailPage.module.css";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ListingDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const { listings, savedIds, toggleSaved, submitInquiry, submitBooking } = useDemo();

  const property = listings.find((item) => item.slug === slug);

  const [photoIdx, setPhotoIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"booking" | "inquiry">(
    location.hash === "#inquiry" ? "inquiry" : "booking"
  );

  // Inquiry state
  const [inqName, setInqName] = useState("");
  const [inqEmail, setInqEmail] = useState("");
  const [inqPhone, setInqPhone] = useState("");
  const [inqPref, setInqPref] = useState<"Email" | "Phone">("Email");
  const [inqMessage, setInqMessage] = useState("");
  const [inqErrors, setInqErrors] = useState<Record<string, string>>({});
  const [inqReceipt, setInqReceipt] = useState<InquiryRecord | null>(null);

  // Booking state
  const [bkName, setBkName] = useState("");
  const [bkEmail, setBkEmail] = useState("");
  const [bkPhone, setBkPhone] = useState("");
  const [bkDate, setBkDate] = useState(() => getTomorrowIsoDate());
  const [bkSlot, setBkSlot] = useState<string>(TIME_SLOTS[1]);
  const [bkFormat, setBkFormat] = useState<"In-person" | "Live video">("In-person");
  const [bkAttendees, setBkAttendees] = useState(2);
  const [bkNotes, setBkNotes] = useState("");
  const [bkErrors, setBkErrors] = useState<Record<string, string>>({});
  const [bkReceipt, setBkReceipt] = useState<ViewingBookingRecord | null>(null);

  useEffect(() => {
    setPhotoIdx(0);
    setInqReceipt(null);
    setBkReceipt(null);
    setInqErrors({});
    setBkErrors({});
  }, [slug]);

  useEffect(() => {
    if (!property) return;
    if (!inqMessage) {
      setInqMessage(`I would like to learn more about ${property.title} and request floor plans.`);
    }
  }, [property, inqMessage]);

  useEffect(() => {
    if (!lightboxOpen || !property) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") setPhotoIdx((i) => (i + 1) % property.photos.length);
      if (e.key === "ArrowLeft")
        setPhotoIdx((i) => (i - 1 + property.photos.length) % property.photos.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, property]);

  if (!property) {
    return (
      <section className="hh-section">
        <div className="hh-container" style={{ maxWidth: 640, textAlign: "center" }}>
          <h1 style={{ fontSize: "2rem", marginBottom: 12 }}>Residence not found</h1>
          <p style={{ color: "var(--hh-ink-muted)", marginBottom: 24 }}>
            This demo listing URL does not match one of our seeded properties.
          </p>
          <Link to="/listings" className="hh-btn hh-btn-primary">
            Return to All Listings
          </Link>
        </div>
      </section>
    );
  }

  const isSaved = savedIds.includes(property.id);
  const activePhoto = property.photos[photoIdx] ?? property.photos[0];
  const photoCount = property.photos.length;

  const handleInquirySubmit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (inqName.trim().length < 2) errs.name = "Please enter your full name.";
    if (!EMAIL_RE.test(inqEmail.trim())) errs.email = "Please enter a valid email address.";
    if (inqMessage.trim().length < 10) errs.message = "Please include a brief message (10+ characters).";

    setInqErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const saved = submitInquiry({
      propertyId: property.id,
      propertySlug: property.slug,
      propertyTitle: property.title,
      fullName: inqName.trim(),
      email: inqEmail.trim(),
      phone: inqPhone.trim(),
      preferredContact: inqPref,
      message: inqMessage.trim(),
    });
    setInqReceipt(saved);
  };

  const handleBookingSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (bkName.trim().length < 2) errs.name = "Please enter your full name.";
    if (!EMAIL_RE.test(bkEmail.trim())) errs.email = "Please enter a valid email address.";
    if (!bkDate) errs.date = "Please choose a preferred viewing date.";
    if (!bkSlot) errs.slot = "Please choose a viewing time slot.";

    setBkErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const saved = submitBooking({
      propertyId: property.id,
      propertySlug: property.slug,
      propertyTitle: property.title,
      fullName: bkName.trim(),
      email: bkEmail.trim(),
      phone: bkPhone.trim(),
      date: bkDate,
      timeSlot: bkSlot,
      tourFormat: bkFormat,
      attendees: bkAttendees,
      notes: bkNotes.trim(),
    });
    setBkReceipt(saved);
  };

  return (
    <>
      <section className={styles.topBand}>
        <div className="hh-container">
          <Link to="/listings" className={styles.backLink}>
            <ArrowLeft size={15} aria-hidden="true" />
            Back to Listings
          </Link>

          <div className={styles.headerRow}>
            <div>
              <div className={styles.tagRow}>
                <span className="hh-tag hh-tag-accent">{property.status}</span>
                <span className="hh-tag hh-tag-outline">{property.propertyType}</span>
                <span className="hh-tag">Demo Listing</span>
              </div>
              <h1 className={styles.title}>{property.title}</h1>
              <p className={styles.address}>
                {property.address} · {property.neighborhood}
              </p>
            </div>

            <div className={styles.priceCol}>
              <span className={styles.price}>{formatCurrency(property.price)}</span>
              <button
                type="button"
                className={isSaved ? "hh-btn hh-btn-primary hh-btn-sm" : "hh-btn hh-btn-secondary hh-btn-sm"}
                aria-pressed={isSaved}
                onClick={() => toggleSaved(property.id)}
              >
                <Bookmark size={14} fill={isSaved ? "currentColor" : "none"} aria-hidden="true" />
                {isSaved ? "Saved to Shortlist" : "Save Residence"}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Multi-photo Architectural Gallery */}
      <section className={styles.gallerySection} aria-label="Property photo gallery">
        <div className="hh-container">
          <div className={styles.mainPhotoFrame}>
            <img
              src={activePhoto.src}
              alt={activePhoto.alt}
              className={styles.mainPhotoImg}
            />

            <div className={styles.galleryControls}>
              <button
                type="button"
                className={styles.galleryNavBtn}
                aria-label="Previous photo"
                onClick={() => setPhotoIdx((i) => (i - 1 + photoCount) % photoCount)}
              >
                <ArrowLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={styles.galleryNavBtn}
                aria-label="Next photo"
                onClick={() => setPhotoIdx((i) => (i + 1) % photoCount)}
              >
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>

            <div className={styles.galleryBar}>
              <span aria-live="polite">
                <strong>
                  {String(photoIdx + 1).padStart(2, "0")} / {String(photoCount).padStart(2, "0")}
                </strong>{" "}
                — {activePhoto.caption}
              </span>
              <button
                type="button"
                className={styles.expandBtn}
                onClick={() => setLightboxOpen(true)}
              >
                <Maximize2 size={14} aria-hidden="true" />
                Fullscreen
              </button>
            </div>
          </div>

          <div className={styles.thumbRow} role="tablist" aria-label="Select property photo">
            {property.photos.map((photo, idx) => (
              <button
                key={`${photo.src}-${idx}`}
                type="button"
                role="tab"
                aria-selected={idx === photoIdx}
                aria-label={`View photo ${idx + 1}: ${photo.caption}`}
                className={`${styles.thumbBtn} ${idx === photoIdx ? styles.thumbBtnActive : ""}`}
                onClick={() => setPhotoIdx(idx)}
              >
                <img src={photo.src} alt="" className={styles.thumbImg} />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Details + Inquiry/Booking Panel */}
      <div className="hh-container">
        <div className={styles.contentGrid}>
          <div className={styles.leftCol}>
            <div className={styles.specsGrid}>
              <div className={styles.specBox}>
                <div className={styles.specVal}>{property.beds}</div>
                <div className={styles.specLbl}>Bedrooms</div>
              </div>
              <div className={styles.specBox}>
                <div className={styles.specVal}>{property.baths}</div>
                <div className={styles.specLbl}>Bathrooms</div>
              </div>
              <div className={styles.specBox}>
                <div className={styles.specVal}>{property.sqft.toLocaleString()}</div>
                <div className={styles.specLbl}>Sq Feet</div>
              </div>
              <div className={styles.specBox}>
                <div className={styles.specVal}>{property.yearBuilt}</div>
                <div className={styles.specLbl}>Year Built</div>
              </div>
            </div>

            <section className={styles.panel}>
              <h2 className={styles.panelTitle}>About This Residence</h2>
              <p className={styles.bodyText}>{property.description}</p>
              <div className={styles.archNote}>
                <strong>Architectural Note:</strong> {property.architecturalNote}
              </div>
            </section>

            <section className={styles.panel}>
              <h2 className={styles.panelTitle}>Key Highlights &amp; Specifications</h2>
              <p className={styles.bodyText} style={{ marginBottom: 14 }}>
                {property.lotOrFloor} · Listed in {property.location} ({property.neighborhood}).
              </p>
              <ul className={styles.highlightsGrid}>
                {property.highlights.map((hl) => (
                  <li key={hl} className={styles.highlightItem}>
                    <span className={styles.highlightMark} aria-hidden="true" />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className={styles.advisorBox} aria-label="Demo residence advisor">
              <div>
                <span className="hh-tag hh-tag-outline" style={{ color: "#bae6fd", borderColor: "rgba(186,230,253,0.4)", marginBottom: 8 }}>
                  Illustrative Demo Advisor
                </span>
                <h2 style={{ fontSize: "1.25rem", margin: 0, color: "#ffffff" }}>
                  {property.advisor.name}
                </h2>
                <p style={{ margin: "4px 0 0", fontSize: "0.88rem", color: "#bae6fd" }}>
                  {property.advisor.role} · {property.advisor.phone}
                </p>
              </div>
              <button
                type="button"
                className="hh-btn hh-btn-light hh-btn-sm"
                onClick={() => setActiveTab("inquiry")}
              >
                Send Simulated Inquiry
              </button>
            </section>
          </div>

          {/* Right Column: Simulated Viewing Booking & Inquiry Flows */}
          <aside className={styles.actionCard} id="book-viewing" aria-label="Book viewing or inquire">
            <div className={styles.simNotice}>
              <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
              <span>
                <strong>Simulated Demo Flow:</strong> Submissions are saved locally in your browser
                only. No emails, SMS, calendar invites, or backend calls occur.
              </span>
            </div>

            <div className={styles.modeTabs} role="tablist" aria-label="Request type">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "booking"}
                className={`${styles.modeTab} ${activeTab === "booking" ? styles.modeTabActive : ""}`}
                onClick={() => setActiveTab("booking")}
              >
                Book Viewing
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "inquiry"}
                className={`${styles.modeTab} ${activeTab === "inquiry" ? styles.modeTabActive : ""}`}
                onClick={() => setActiveTab("inquiry")}
              >
                Send Inquiry
              </button>
            </div>

            {activeTab === "booking" ? (
              bkReceipt ? (
                <div className={styles.receiptBox} role="status" aria-live="polite">
                  <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--hh-sky-800)" }}>
                    <CheckCircle2 size={20} aria-hidden="true" />
                    <span className="hh-tag hh-tag-accent">Simulated Booking Confirmed</span>
                  </div>
                  <h3 className={styles.receiptTitle}>Viewing Reserved (Demo)</h3>
                  <p className={styles.receiptMeta}>
                    <strong>Reference:</strong> {bkReceipt.id}
                    <br />
                    <strong>Property:</strong> {bkReceipt.propertyTitle}
                    <br />
                    <strong>Schedule:</strong> {bkReceipt.date} at {bkReceipt.timeSlot}
                    <br />
                    <strong>Format:</strong> {bkReceipt.tourFormat} ({bkReceipt.attendees}{" "}
                    {bkReceipt.attendees === 1 ? "guest" : "guests"})
                  </p>
                  <div className={styles.receiptActions}>
                    <Link to="/activity" className="hh-btn hh-btn-primary hh-btn-sm">
                      View in My Requests
                    </Link>
                    <button
                      type="button"
                      className="hh-btn hh-btn-secondary hh-btn-sm"
                      onClick={() => setBkReceipt(null)}
                    >
                      Book Another Slot
                    </button>
                  </div>
                </div>
              ) : (
                <form className={styles.form} onSubmit={handleBookingSubmit} noValidate>
                  <div className={styles.field}>
                    <label htmlFor="bk-name" className={styles.label}>
                      Full Name *
                    </label>
                    <input
                      id="bk-name"
                      type="text"
                      className={`${styles.input} ${bkErrors.name ? styles.inputError : ""}`}
                      value={bkName}
                      onChange={(e) => setBkName(e.target.value)}
                      placeholder="Alex Rivera"
                    />
                    {bkErrors.name ? <span className={styles.errorText}>{bkErrors.name}</span> : null}
                  </div>

                  <div className={styles.formRow}>
                    <div className={styles.field}>
                      <label htmlFor="bk-email" className={styles.label}>
                        Email *
                      </label>
                      <input
                        id="bk-email"
                        type="email"
                        className={`${styles.input} ${bkErrors.email ? styles.inputError : ""}`}
                        value={bkEmail}
                        onChange={(e) => setBkEmail(e.target.value)}
                        placeholder="alex@example.com"
                      />
                      {bkErrors.email ? <span className={styles.errorText}>{bkErrors.email}</span> : null}
                    </div>
                    <div className={styles.field}>
                      <label htmlFor="bk-phone" className={styles.label}>
                        Phone (optional)
                      </label>
                      <input
                        id="bk-phone"
                        type="tel"
                        className={styles.input}
                        value={bkPhone}
                        onChange={(e) => setBkPhone(e.target.value)}
                        placeholder="(555) 010-2040"
                      />
                    </div>
                  </div>

                  <div className={styles.formRow}>
                    <div className={styles.field}>
                      <label htmlFor="bk-date" className={styles.label}>
                        Preferred Date *
                      </label>
                      <input
                        id="bk-date"
                        type="date"
                        className={`${styles.input} ${bkErrors.date ? styles.inputError : ""}`}
                        value={bkDate}
                        onChange={(e) => setBkDate(e.target.value)}
                      />
                      {bkErrors.date ? <span className={styles.errorText}>{bkErrors.date}</span> : null}
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="bk-slot" className={styles.label}>
                        Time Slot *
                      </label>
                      <select
                        id="bk-slot"
                        className={styles.select}
                        value={bkSlot}
                        onChange={(e) => setBkSlot(e.target.value)}
                      >
                        {TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className={styles.formRow}>
                    <div className={styles.field}>
                      <label htmlFor="bk-format" className={styles.label}>
                        Tour Format
                      </label>
                      <select
                        id="bk-format"
                        className={styles.select}
                        value={bkFormat}
                        onChange={(e) =>
                          setBkFormat(e.target.value as "In-person" | "Live video")
                        }
                      >
                        <option value="In-person">In-person</option>
                        <option value="Live video">Live video</option>
                      </select>
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="bk-attendees" className={styles.label}>
                        Attendees
                      </label>
                      <select
                        id="bk-attendees"
                        className={styles.select}
                        value={bkAttendees}
                        onChange={(e) => setBkAttendees(Number(e.target.value))}
                      >
                        {[1, 2, 3, 4].map((num) => (
                          <option key={num} value={num}>
                            {num} {num === 1 ? "Guest" : "Guests"}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="bk-notes" className={styles.label}>
                      Tour Notes
                    </label>
                    <textarea
                      id="bk-notes"
                      className={styles.textarea}
                      value={bkNotes}
                      onChange={(e) => setBkNotes(e.target.value)}
                      placeholder="Parking questions, accessibility needs, or areas to focus on..."
                    />
                  </div>

                  <button type="submit" className="hh-btn hh-btn-primary">
                    Confirm Simulated Viewing
                  </button>
                </form>
              )
            ) : inqReceipt ? (
              <div className={styles.receiptBox} role="status" aria-live="polite" id="inquiry">
                <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--hh-sky-800)" }}>
                  <CheckCircle2 size={20} aria-hidden="true" />
                  <span className="hh-tag hh-tag-accent">Simulated Inquiry Saved</span>
                </div>
                <h3 className={styles.receiptTitle}>Inquiry Recorded (Demo)</h3>
                <p className={styles.receiptMeta}>
                  <strong>Reference:</strong> {inqReceipt.id}
                  <br />
                  <strong>Property:</strong> {inqReceipt.propertyTitle}
                  <br />
                  <strong>Contact:</strong> {inqReceipt.fullName} via {inqReceipt.preferredContact} (
                  {inqReceipt.email})
                </p>
                <div className={styles.receiptActions}>
                  <Link to="/activity" className="hh-btn hh-btn-primary hh-btn-sm">
                    View in My Requests
                  </Link>
                  <button
                    type="button"
                    className="hh-btn hh-btn-secondary hh-btn-sm"
                    onClick={() => setInqReceipt(null)}
                  >
                    Send Another Inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form className={styles.form} id="inquiry" onSubmit={handleInquirySubmit} noValidate>
                <div className={styles.field}>
                  <label htmlFor="inq-name" className={styles.label}>
                    Full Name *
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    className={`${styles.input} ${inqErrors.name ? styles.inputError : ""}`}
                    value={inqName}
                    onChange={(e) => setInqName(e.target.value)}
                    placeholder="Morgan Ellis"
                  />
                  {inqErrors.name ? <span className={styles.errorText}>{inqErrors.name}</span> : null}
                </div>

                <div className={styles.formRow}>
                  <div className={styles.field}>
                    <label htmlFor="inq-email" className={styles.label}>
                      Email *
                    </label>
                    <input
                      id="inq-email"
                      type="email"
                      className={`${styles.input} ${inqErrors.email ? styles.inputError : ""}`}
                      value={inqEmail}
                      onChange={(e) => setInqEmail(e.target.value)}
                      placeholder="morgan@example.com"
                    />
                    {inqErrors.email ? <span className={styles.errorText}>{inqErrors.email}</span> : null}
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="inq-phone" className={styles.label}>
                      Phone (optional)
                    </label>
                    <input
                      id="inq-phone"
                      type="tel"
                      className={styles.input}
                      value={inqPhone}
                      onChange={(e) => setInqPhone(e.target.value)}
                      placeholder="(555) 012-8840"
                    />
                  </div>
                </div>

                <div className={styles.field}>
                  <label htmlFor="inq-pref" className={styles.label}>
                    Preferred Contact
                  </label>
                  <select
                    id="inq-pref"
                    className={styles.select}
                    value={inqPref}
                    onChange={(e) => setInqPref(e.target.value as "Email" | "Phone")}
                  >
                    <option value="Email">Email</option>
                    <option value="Phone">Phone</option>
                  </select>
                </div>

                <div className={styles.field}>
                  <label htmlFor="inq-message" className={styles.label}>
                    Message *
                  </label>
                  <textarea
                    id="inq-message"
                    className={`${styles.textarea} ${inqErrors.message ? styles.inputError : ""}`}
                    value={inqMessage}
                    onChange={(e) => setInqMessage(e.target.value)}
                  />
                  {inqErrors.message ? (
                    <span className={styles.errorText}>{inqErrors.message}</span>
                  ) : null}
                </div>

                <button type="submit" className="hh-btn hh-btn-primary">
                  Submit Simulated Inquiry
                </button>
              </form>
            )}
          </aside>
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {lightboxOpen ? (
          <motion.div
            key="hh-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label="Fullscreen property photo viewer"
            className={styles.lightboxOverlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxOpen(false);
            }}
          >
            <img src={activePhoto.src} alt={activePhoto.alt} className={styles.lightboxImg} />
            <div className={styles.lightboxBar}>
              <span>
                {photoIdx + 1} / {photoCount} — {activePhoto.caption}
              </span>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="hh-btn hh-btn-outline-light hh-btn-sm"
                  aria-label="Previous fullscreen photo"
                  onClick={() => setPhotoIdx((i) => (i - 1 + photoCount) % photoCount)}
                >
                  <ArrowLeft size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="hh-btn hh-btn-outline-light hh-btn-sm"
                  aria-label="Next fullscreen photo"
                  onClick={() => setPhotoIdx((i) => (i + 1) % photoCount)}
                >
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="hh-btn hh-btn-light hh-btn-sm"
                  onClick={() => setLightboxOpen(false)}
                >
                  <X size={15} aria-hidden="true" />
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
