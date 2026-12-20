import { Link } from "react-router-dom";
import { ArrowUpRight, Bookmark } from "lucide-react";
import type { PropertyListing } from "../types";
import { useDemo } from "../context/DemoContext";
import { formatCurrency } from "../lib/format";
import styles from "./PropertyCard.module.css";

interface Props {
  property: PropertyListing;
}

export function PropertyCard({ property }: Props) {
  const { savedIds, toggleSaved } = useDemo();
  const isSaved = savedIds.includes(property.id);

  return (
    <article className={styles.card}>
      <div className={styles.mediaWrap}>
        <Link to={`/listings/${property.slug}`} aria-label={`View ${property.title}`}>
          <img
            src={property.photos[0].src}
            alt={property.photos[0].alt}
            className={styles.mediaImg}
            loading="lazy"
          />
        </Link>
        <div className={styles.mediaTopRow}>
          <span className="hh-tag hh-tag-accent">{property.status}</span>
          <button
            type="button"
            className={`${styles.saveBtn} ${isSaved ? styles.saveBtnActive : ""}`}
            aria-pressed={isSaved}
            aria-label={isSaved ? `Remove ${property.title} from saved` : `Save ${property.title}`}
            onClick={() => toggleSaved(property.id)}
          >
            <Bookmark size={16} fill={isSaved ? "currentColor" : "none"} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        className={styles.gradientStrip}
        style={{ background: property.gradientTone }}
        aria-hidden="true"
      />

      <div className={styles.body}>
        <div className={styles.topMeta}>
          <span>{property.location}</span>
          <span>{property.propertyType}</span>
        </div>

        <h3 className={styles.title}>
          <Link to={`/listings/${property.slug}`}>{property.title}</Link>
        </h3>

        <p className={styles.tagline}>{property.tagline}</p>

        <div className={styles.specs}>
          <div className={styles.specCell}>
            <strong>{property.beds}</strong>
            Beds
          </div>
          <div className={styles.specCell}>
            <strong>{property.baths}</strong>
            Baths
          </div>
          <div className={styles.specCell}>
            <strong>{property.sqft.toLocaleString()}</strong>
            Sq ft
          </div>
        </div>

        <div className={styles.footerRow}>
          <div>
            <span className={styles.price}>{formatCurrency(property.price)}</span>
            <span className={styles.demoLabel}>Demo listing</span>
          </div>
          <Link to={`/listings/${property.slug}`} className="hh-btn hh-btn-primary hh-btn-sm">
            Details
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
