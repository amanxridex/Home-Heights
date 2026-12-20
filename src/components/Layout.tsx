import { useState, type ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Building2, Info, Menu, RotateCcw, X } from "lucide-react";
import { useDemo } from "../context/DemoContext";
import { DemoGuideDrawer } from "./DemoGuideDrawer";
import styles from "./Layout.module.css";

export function Layout({ children }: { children: ReactNode }) {
  const { inquiries, bookings, setGuideOpen, resetDemoData, toastMessage, dismissToast } =
    useDemo();
  const [mobileOpen, setMobileOpen] = useState(false);
  const activityCount = inquiries.length + bookings.length;

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `${styles.navLink} ${isActive ? styles.navLinkActive : ""}`;

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `${styles.mobileNavLink} ${isActive ? styles.mobileNavLinkActive : ""}`;

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100svh" }}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Explicit Demo Content Banner */}
      <div className={styles.demoBanner} role="region" aria-label="Demo environment notice">
        <div className={`hh-container ${styles.demoBannerInner}`}>
          <div className={styles.demoBannerText}>
            <Info size={14} aria-hidden="true" />
            <span>
              <strong>Demo Preview:</strong> Seeded illustrative listings. Inquiry &amp; viewing
              booking flows are simulated locally with no backend.
            </span>
          </div>
          <div className={styles.demoBannerActions}>
            <button
              type="button"
              className={styles.bannerLink}
              onClick={() => setGuideOpen(true)}
            >
              Demo Guide
            </button>
            <button type="button" className={styles.bannerLink} onClick={resetDemoData}>
              Reset Demo Data
            </button>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className={styles.header}>
        <div className={`hh-container ${styles.headerInner}`}>
          <Link to="/" className={styles.brand} onClick={() => setMobileOpen(false)}>
            <span className={styles.brandMark} aria-hidden="true">
              <Building2 size={18} />
            </span>
            <span>Home Heights</span>
          </Link>

          <nav className={styles.nav} aria-label="Primary navigation">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/listings" className={navLinkClass}>
              Listings
            </NavLink>
            <NavLink to="/activity" className={navLinkClass}>
              My Requests
              {activityCount > 0 ? (
                <span className={styles.countSquare} aria-label={`${activityCount} saved requests`}>
                  {activityCount}
                </span>
              ) : null}
            </NavLink>
          </nav>

          <div className={styles.headerActions}>
            <button
              type="button"
              className="hh-btn hh-btn-ghost hh-btn-sm"
              onClick={() => setGuideOpen(true)}
            >
              <BookOpen size={15} aria-hidden="true" />
              Walkthrough
            </button>
            <button
              type="button"
              className="hh-btn hh-btn-secondary hh-btn-sm"
              onClick={resetDemoData}
            >
              <RotateCcw size={15} aria-hidden="true" />
              Reset Demo
            </button>
            <Link to="/listings" className="hh-btn hh-btn-primary hh-btn-sm">
              Find a Home
            </Link>
          </div>

          <button
            type="button"
            className={styles.mobileToggle}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        <div
          id="mobile-nav-drawer"
          className={`${styles.mobileMenu} ${mobileOpen ? styles.mobileMenuOpen : ""}`}
        >
          <nav className={styles.mobileNavList} aria-label="Mobile navigation">
            <NavLink to="/" end className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/listings" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
              Listings
            </NavLink>
            <NavLink to="/activity" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
              <span>My Requests</span>
              {activityCount > 0 ? <span className={styles.countSquare}>{activityCount}</span> : null}
            </NavLink>
          </nav>
          <div className={styles.mobileActions}>
            <button
              type="button"
              className="hh-btn hh-btn-secondary"
              onClick={() => {
                setMobileOpen(false);
                setGuideOpen(true);
              }}
            >
              <BookOpen size={16} aria-hidden="true" />
              Open Demo Walkthrough
            </button>
            <button
              type="button"
              className="hh-btn hh-btn-ghost"
              onClick={() => {
                setMobileOpen(false);
                resetDemoData();
              }}
            >
              <RotateCcw size={16} aria-hidden="true" />
              Reset Demo Data
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" style={{ flex: 1 }}>
        {children}
      </main>

      <footer className={styles.footer}>
        <div className="hh-container">
          <div className={styles.footerGrid}>
            <div>
              <Link to="/" className={styles.brand} style={{ color: "#ffffff" }}>
                <span className={styles.brandMark} aria-hidden="true">
                  <Building2 size={18} />
                </span>
                <span>Home Heights</span>
              </Link>
              <p className={styles.footerText}>
                Curated sky-lit residences presented with modern kinetic transitions and calm,
                accessible navigation. Built as a frontend-only client demo.
              </p>
            </div>

            <div>
              <h2 className={styles.footerHeading}>Explore</h2>
              <ul className={styles.footerList}>
                <li>
                  <Link to="/">Featured Showcase</Link>
                </li>
                <li>
                  <Link to="/listings">All Residences (9)</Link>
                </li>
                <li>
                  <Link to="/listings?propertyType=Penthouse">Penthouses</Link>
                </li>
                <li>
                  <Link to="/listings?propertyType=Villa">Coastal &amp; Hillside Villas</Link>
                </li>
                <li>
                  <Link to="/activity">My Inquiries &amp; Viewings</Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className={styles.footerHeading}>Demo Markets</h2>
              <ul className={styles.footerList}>
                <li>
                  <Link to="/listings?location=Austin">Austin, TX</Link>
                </li>
                <li>
                  <Link to="/listings?location=Miami">Miami, FL</Link>
                </li>
                <li>
                  <Link to="/listings?location=Seattle">Seattle, WA</Link>
                </li>
                <li>
                  <Link to="/listings?location=Denver">Denver, CO</Link>
                </li>
                <li>
                  <Link to="/listings?location=Portland">Portland, OR</Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className={styles.footerHeading}>Demo Controls</h2>
              <p className={styles.footerText} style={{ marginTop: 0, marginBottom: 14 }}>
                No backend, CRM, email delivery, or real MLS feed is attached in this build.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                <button
                  type="button"
                  className="hh-btn hh-btn-light hh-btn-sm"
                  onClick={() => setGuideOpen(true)}
                >
                  Open Guide
                </button>
                <button
                  type="button"
                  className="hh-btn hh-btn-outline-light hh-btn-sm"
                  onClick={resetDemoData}
                >
                  Reset Demo
                </button>
              </div>
            </div>
          </div>

          <div className={styles.footerBottom}>
            <span>© 2026 Home Heights — Frontend Demo Build (Illustrative Content)</span>
            <span>Simulated inquiries &amp; bookings stored locally in browser storage</span>
          </div>
        </div>
      </footer>

      <DemoGuideDrawer />

      <AnimatePresence>
        {toastMessage ? (
          <motion.div
            key="hh-toast"
            role="status"
            aria-live="polite"
            className={styles.toast}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.22 }}
          >
            <span>{toastMessage}</span>
            <button
              type="button"
              className={styles.toastClose}
              onClick={dismissToast}
              aria-label="Dismiss notification"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
