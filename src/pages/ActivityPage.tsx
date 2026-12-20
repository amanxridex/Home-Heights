import { Link } from "react-router-dom";
import { RotateCcw, Trash2 } from "lucide-react";
import { useDemo } from "../context/DemoContext";
import { formatDateTime } from "../lib/format";
import { PropertyCard } from "../components/PropertyCard";
import styles from "./ActivityPage.module.css";

export function ActivityPage() {
  const {
    listings,
    inquiries,
    bookings,
    savedIds,
    deleteInquiry,
    cancelBooking,
    resetDemoData,
  } = useDemo();

  const savedListings = listings.filter((item) => savedIds.includes(item.id));

  return (
    <>
      <section className={styles.pageHeader}>
        <div className="hh-container">
          <div className={styles.headerRow}>
            <div>
              <span className="hh-eyebrow">Local Demo Session</span>
              <h1 className={styles.title}>My Requests &amp; Shortlist</h1>
              <p className={styles.subtitle}>
                All inquiries, viewing bookings, and saved homes live only in your browser&apos;s{" "}
                <code>localStorage</code>. No emails, SMS messages, or backend records are created.
              </p>
            </div>
            <button type="button" className="hh-btn hh-btn-secondary" onClick={resetDemoData}>
              <RotateCcw size={16} aria-hidden="true" />
              Reset Demo Data
            </button>
          </div>
        </div>
      </section>

      <section className="hh-section">
        <div className="hh-container">
          <div className={styles.statsRow}>
            <div className={styles.statCard}>
              <div className={styles.statVal}>{bookings.length}</div>
              <div className={styles.statLbl}>Simulated Viewings</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statVal}>{inquiries.length}</div>
              <div className={styles.statLbl}>Simulated Inquiries</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statVal}>{savedListings.length}</div>
              <div className={styles.statLbl}>Shortlisted Homes</div>
            </div>
          </div>

          {/* Viewing Bookings */}
          <div className={styles.sectionBlock}>
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>Scheduled Viewings (Simulated)</h2>
              <span className="hh-tag hh-tag-outline">{bookings.length} Total</span>
            </div>

            {bookings.length === 0 ? (
              <div className={styles.emptyBox}>
                <p className={styles.emptyText}>
                  No viewing bookings yet. Open any residence detail page to simulate scheduling an
                  in-person or live video tour.
                </p>
                <Link to="/listings" className="hh-btn hh-btn-primary hh-btn-sm">
                  Browse Residences
                </Link>
              </div>
            ) : (
              <div className={styles.list}>
                {bookings.map((booking) => (
                  <article key={booking.id} className={styles.itemCard}>
                    <div className={styles.itemTop}>
                      <span className="hh-tag hh-tag-accent">Simulated Booking</span>
                      <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--hh-sky-800)" }}>
                        {booking.id}
                      </span>
                    </div>
                    <h3 className={styles.itemTitle}>
                      <Link to={`/listings/${booking.propertySlug}`}>{booking.propertyTitle}</Link>
                    </h3>
                    <div className={styles.metaGrid}>
                      <div>
                        <strong>Date:</strong> {booking.date}
                      </div>
                      <div>
                        <strong>Time:</strong> {booking.timeSlot}
                      </div>
                      <div>
                        <strong>Format:</strong> {booking.tourFormat}
                      </div>
                      <div>
                        <strong>Guests:</strong> {booking.attendees}
                      </div>
                      <div>
                        <strong>Visitor:</strong> {booking.fullName}
                      </div>
                      <div>
                        <strong>Email:</strong> {booking.email}
                      </div>
                    </div>
                    {booking.notes ? <p className={styles.messageBox}>{booking.notes}</p> : null}
                    <div className={styles.itemFooter}>
                      <span>Created {formatDateTime(booking.createdAt)}</span>
                      <button
                        type="button"
                        className="hh-btn hh-btn-ghost hh-btn-sm"
                        onClick={() => cancelBooking(booking.id)}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        Cancel Viewing
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Inquiries */}
          <div className={styles.sectionBlock}>
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>Property Inquiries (Simulated)</h2>
              <span className="hh-tag hh-tag-outline">{inquiries.length} Total</span>
            </div>

            {inquiries.length === 0 ? (
              <div className={styles.emptyBox}>
                <p className={styles.emptyText}>
                  No inquiries submitted yet. Visit a residence page to test the simulated inquiry
                  workflow.
                </p>
                <Link to="/listings" className="hh-btn hh-btn-secondary hh-btn-sm">
                  Find a Residence
                </Link>
              </div>
            ) : (
              <div className={styles.list}>
                {inquiries.map((inq) => (
                  <article key={inq.id} className={styles.itemCard}>
                    <div className={styles.itemTop}>
                      <span className="hh-tag hh-tag-accent">Simulated Inquiry</span>
                      <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--hh-sky-800)" }}>
                        {inq.id}
                      </span>
                    </div>
                    <h3 className={styles.itemTitle}>
                      <Link to={`/listings/${inq.propertySlug}`}>{inq.propertyTitle}</Link>
                    </h3>
                    <div className={styles.metaGrid}>
                      <div>
                        <strong>From:</strong> {inq.fullName}
                      </div>
                      <div>
                        <strong>Prefer:</strong> {inq.preferredContact}
                      </div>
                      <div>
                        <strong>Email:</strong> {inq.email}
                      </div>
                      <div>
                        <strong>Phone:</strong> {inq.phone || "Not provided"}
                      </div>
                    </div>
                    <p className={styles.messageBox}>{inq.message}</p>
                    <div className={styles.itemFooter}>
                      <span>Sent {formatDateTime(inq.createdAt)}</span>
                      <button
                        type="button"
                        className="hh-btn hh-btn-ghost hh-btn-sm"
                        onClick={() => deleteInquiry(inq.id)}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        Remove
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Saved Shortlist */}
          <div className={styles.sectionBlock} style={{ marginBottom: 0 }}>
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>Shortlisted Residences</h2>
              <span className="hh-tag hh-tag-outline">{savedListings.length} Saved</span>
            </div>

            {savedListings.length === 0 ? (
              <div className={styles.emptyBox}>
                <p className={styles.emptyText}>
                  No homes shortlisted yet. Click the bookmark button on any listing card to build a
                  shortlist for your client demo.
                </p>
                <Link to="/listings" className="hh-btn hh-btn-secondary hh-btn-sm">
                  Explore Homes
                </Link>
              </div>
            ) : (
              <div className={styles.savedGrid}>
                {savedListings.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
