import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Search } from "lucide-react";
import { CITIES, NEIGHBORHOOD_SHOWCASE, PROPERTY_TYPES } from "../data/properties";
import { useDemo } from "../context/DemoContext";
import { formatCurrency } from "../lib/format";
import { SkyColourWash, type WashSlide } from "../components/animations/SkyColourWash";
import { ResidenceOrbitCarousel } from "../components/animations/ResidenceOrbitCarousel";
import { NeighborhoodWordDrum } from "../components/animations/NeighborhoodWordDrum";
import { PropertyCard } from "../components/PropertyCard";
import styles from "./HomePage.module.css";

export function HomePage() {
  const navigate = useNavigate();
  const { listings, setGuideOpen } = useDemo();
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("All");
  const [propertyType, setPropertyType] = useState("All");
  const [priceBand, setPriceBand] = useState("All");

  const featured = listings.filter((item) => item.featured);
  const heroSlides: WashSlide[] = featured.slice(0, 4).map((item, idx) => {
    const isLight = idx === 2;
    const gradients = [
      "linear-gradient(125deg, #075985 0%, #0284c7 52%, #38bdf8 100%)",
      "linear-gradient(125deg, #082f49 0%, #0369a1 50%, #0ea5e9 100%)",
      "linear-gradient(125deg, #dff1fd 0%, #b9e3fb 50%, #e8f6ff 100%)",
      "linear-gradient(125deg, #0c4a6e 0%, #0284c7 58%, #7dd3fc 100%)",
    ];
    return {
      id: item.id,
      src: item.photos[0].src,
      alt: item.photos[0].alt,
      word: item.location,
      kicker: `${item.status} · Demo Residence`,
      title: item.title,
      caption: item.tagline,
      meta: `${item.beds} Beds · ${item.baths} Baths · ${item.sqft.toLocaleString()} Sq ft`,
      priceLabel: formatCurrency(item.price),
      locationLabel: `${item.location} · ${item.neighborhood}`,
      gradient: gradients[idx % gradients.length],
      ink: isLight ? "#0b2540" : "#f4fbff",
      href: `/listings/${item.slug}`,
      isDarkBg: !isLight,
    };
  });

  const onQuickSearch = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (location !== "All") params.set("location", location);
    if (propertyType !== "All") params.set("propertyType", propertyType);
    if (priceBand !== "All") params.set("priceBand", priceBand);
    navigate(`/listings${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <>
      <SkyColourWash slides={heroSlides} interval={6.5} duration={0.85} />

      {/* Immediate Quick Search Strip */}
      <section className={styles.quickFilterBand} aria-label="Quick property search">
        <div className="hh-container">
          <form className={styles.quickForm} onSubmit={onQuickSearch}>
            <div className={styles.field}>
              <label htmlFor="home-search" className={styles.label}>
                Keyword
              </label>
              <input
                id="home-search"
                type="search"
                className={styles.control}
                placeholder="Penthouse, skyline, pool..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="home-location" className={styles.label}>
                Location
              </label>
              <select
                id="home-location"
                className={styles.control}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              >
                <option value="All">All Cities</option>
                {CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.field}>
              <label htmlFor="home-type" className={styles.label}>
                Property Type
              </label>
              <select
                id="home-type"
                className={styles.control}
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
              >
                <option value="All">All Types</option>
                {PROPERTY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.field}>
              <label htmlFor="home-price" className={styles.label}>
                Price Range
              </label>
              <select
                id="home-price"
                className={styles.control}
                value={priceBand}
                onChange={(e) => setPriceBand(e.target.value)}
              >
                <option value="All">Any Price</option>
                <option value="Under1M">Under $1M</option>
                <option value="1Mto2M">$1M – $2M</option>
                <option value="2Mto35M">$2M – $3.5M</option>
                <option value="Over35M">Over $3.5M</option>
              </select>
            </div>

            <button type="submit" className="hh-btn hh-btn-primary">
              <Search size={16} aria-hidden="true" />
              Search Homes
            </button>
          </form>
        </div>
      </section>

      {/* Architectural Portfolio Metrics */}
      <section className={styles.metricsStrip} aria-label="Home Heights demo overview">
        <div className="hh-container">
          <div className={styles.metricsGrid}>
            <div className={styles.metricCard}>
              <div className={styles.metricVal}>{listings.length} Homes</div>
              <div className={styles.metricLbl}>Realistic seeded demo listings</div>
            </div>
            <div className={styles.metricCard}>
              <div className={styles.metricVal}>5 Markets</div>
              <div className={styles.metricLbl}>Austin, Miami, Seattle, Denver, Portland</div>
            </div>
            <div className={styles.metricCard}>
              <div className={styles.metricVal}>100% Local</div>
              <div className={styles.metricLbl}>Simulated inquiry &amp; booking storage</div>
            </div>
            <div className={styles.metricCard}>
              <div className={styles.metricVal}>1-Click Reset</div>
              <div className={styles.metricLbl}>Instant restore for live client demos</div>
            </div>
          </div>
        </div>
      </section>

      {/* Signature Curated Grid */}
      <section className="hh-section" aria-label="Curated residences">
        <div className="hh-container">
          <div className={styles.sectionHeader}>
            <div>
              <span className="hh-eyebrow">Selected Portfolio</span>
              <h2 className={styles.sectionTitle}>Sky-Lit Residences</h2>
              <p className={styles.sectionSub}>
                Explore daylight-forward penthouses, coastal villas, townhouses, and lofts. Every
                listing below is clearly labeled demo data ready for interactive walkthroughs.
              </p>
            </div>
            <Link to="/listings" className="hh-btn hh-btn-secondary">
              View All {listings.length} Listings
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className={styles.cardGrid}>
            {listings.slice(0, 6).map((property, idx) => (
              <motion.div
                key={property.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: Math.min(idx * 0.06, 0.25),
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <PropertyCard property={property} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Orbit Showcase adapted from amanxridex/features-ui */}
      <ResidenceOrbitCarousel listings={featured} />

      {/* 3D Cylindrical Neighborhood Word Drum adapted from amanxridex/features-ui */}
      <NeighborhoodWordDrum items={NEIGHBORHOOD_SHOWCASE} />

      {/* Client Demo CTA Band */}
      <section className={styles.ctaBand} aria-label="Client demo walkthrough call to action">
        <div className={`hh-container ${styles.ctaInner}`}>
          <div>
            <span className="hh-tag hh-tag-outline" style={{ color: "#bae6fd", borderColor: "rgba(186,230,253,0.4)" }}>
              Client Demo Ready
            </span>
            <h2 className={styles.ctaTitle}>Test inquiry &amp; viewing flows end-to-end</h2>
            <p className={styles.ctaText}>
              Filter homes, step through galleries, submit simulated inquiries and tour bookings,
              inspect them in My Requests, and reset cleanly before the next walkthrough.
            </p>
          </div>
          <div className={styles.ctaBtns}>
            <Link to="/listings" className="hh-btn hh-btn-light">
              Browse Listings
            </Link>
            <button
              type="button"
              className="hh-btn hh-btn-outline-light"
              onClick={() => setGuideOpen(true)}
            >
              Open Walkthrough Guide
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
