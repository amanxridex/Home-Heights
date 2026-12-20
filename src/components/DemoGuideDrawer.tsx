import { useEffect } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, RotateCcw, X } from "lucide-react";
import { useDemo } from "../context/DemoContext";
import styles from "./DemoGuideDrawer.module.css";

const WALKTHROUGH_STEPS = [
  {
    num: "01",
    title: "Explore the animated hero & spotlight",
    desc: "Switch slides in the ColourWash hero, rotate the Neighborhood Word Drum, and scrub the GSAP Orbital Residence Showcase.",
    href: "/",
    cta: "Go to Home",
  },
  {
    num: "02",
    title: "Filter by location, price & property type",
    desc: "Combine city, price band, min/max price, type, and search keyword filters — plus test the empty-state reset button.",
    href: "/listings",
    cta: "Open Listings",
  },
  {
    num: "03",
    title: "Open a residence detail gallery",
    desc: "Inspect multi-photo gallery navigation, keyboard arrows, fullscreen lightbox, and architectural highlights.",
    href: "/listings/solaris-sky-penthouse-austin",
    cta: "Open Solaris Penthouse",
  },
  {
    num: "04",
    title: "Submit simulated inquiry & viewing booking",
    desc: "Try inline validation, then submit both forms. Entries persist locally in your browser with simulated IDs.",
    href: "/listings/marina-azure-villa-miami#book-viewing",
    cta: "Jump to Booking Form",
  },
  {
    num: "05",
    title: "Review requests & reset demo state",
    desc: "Inspect every saved inquiry, viewing booking, and shortlisted home on My Requests, then click Reset Demo Data.",
    href: "/activity",
    cta: "Open My Requests",
  },
];

export function DemoGuideDrawer() {
  const { guideOpen, setGuideOpen, listings, inquiries, bookings, resetDemoData } = useDemo();

  useEffect(() => {
    if (!guideOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setGuideOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [guideOpen, setGuideOpen]);

  return (
    <AnimatePresence>
      {guideOpen ? (
        <motion.div
          key="guide-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Client Demo Guide"
          className={styles.overlay}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setGuideOpen(false);
          }}
        >
          <motion.div
            className={styles.drawer}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <header className={styles.header}>
              <div className={styles.titleWrap}>
                <span className="hh-tag hh-tag-accent">Client Demo Guide</span>
                <h2 className={styles.title}>Quick Start & Walkthrough</h2>
                <p className={styles.subtitle}>
                  Frontend-only preview with simulated inquiry and viewing booking persistence.
                </p>
              </div>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setGuideOpen(false)}
                aria-label="Close demo guide"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </header>

            <div className={styles.body}>
              <section className={styles.sectionBox} aria-label="Current demo state">
                <h3 className={styles.sectionTitle}>Live Session Snapshot</h3>
                <div className={styles.statsRow}>
                  <div className={styles.statCard}>
                    <span className={styles.statVal}>{listings.length}</span>
                    <span className={styles.statLbl}>Seeded Homes</span>
                  </div>
                  <div className={styles.statCard}>
                    <span className={styles.statVal}>{inquiries.length}</span>
                    <span className={styles.statLbl}>Inquiries</span>
                  </div>
                  <div className={styles.statCard}>
                    <span className={styles.statVal}>{bookings.length}</span>
                    <span className={styles.statLbl}>Viewings</span>
                  </div>
                </div>
              </section>

              <section className={styles.sectionBox} aria-label="5-step walkthrough">
                <h3 className={styles.sectionTitle}>5-Step Client Walkthrough</h3>
                <ol className={styles.stepList}>
                  {WALKTHROUGH_STEPS.map((step) => (
                    <li key={step.num} className={styles.stepItem}>
                      <span className={styles.stepNum}>{step.num}</span>
                      <div>
                        <p className={styles.stepTitle}>{step.title}</p>
                        <p className={styles.stepDesc}>{step.desc}</p>
                        <Link
                          to={step.href}
                          className={styles.stepLink}
                          onClick={() => setGuideOpen(false)}
                        >
                          {step.cta}
                          <ArrowRight size={13} aria-hidden="true" />
                        </Link>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              <section className={styles.sectionBox} aria-label="Demo disclosures">
                <h3 className={styles.sectionTitle}>What Is Simulated vs. Unfinished</h3>
                <ul className={styles.noteList}>
                  <li>
                    All 9 listings, advisor phone numbers, and architectural photos are{" "}
                    <strong>illustrative demo content</strong> (no MLS feed connected).
                  </li>
                  <li>
                    Inquiry and viewing forms save to browser <code>localStorage</code> only — no
                    backend API, email service, SMS, or calendar sync is active.
                  </li>
                  <li>
                    No admin dashboard, authentication, or real-time availability locking is
                    included in this frontend-only milestone.
                  </li>
                </ul>
              </section>
            </div>

            <footer className={styles.footer}>
              <button
                type="button"
                className="hh-btn hh-btn-secondary"
                onClick={() => {
                  resetDemoData();
                  setGuideOpen(false);
                }}
              >
                <RotateCcw size={16} aria-hidden="true" />
                Reset Demo Data
              </button>
              <button
                type="button"
                className="hh-btn hh-btn-primary"
                onClick={() => setGuideOpen(false)}
              >
                Close Guide
              </button>
            </footer>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
