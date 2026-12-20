import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { RotateCcw, X } from "lucide-react";
import { CITIES, PROPERTY_TYPES } from "../data/properties";
import { useDemo } from "../context/DemoContext";
import { DEFAULT_FILTERS, filterAndSortProperties, priceBandLabel } from "../lib/format";
import type { CityLocation, ListingFilterState, PropertyType } from "../types";
import { PropertyCard } from "../components/PropertyCard";
import styles from "./ListingsPage.module.css";

function parseInitialFilters(params: URLSearchParams): ListingFilterState {
  const loc = params.get("location");
  const type = params.get("propertyType");
  const band = params.get("priceBand");
  return {
    search: params.get("search") ?? "",
    location:
      loc && CITIES.includes(loc as CityLocation) ? (loc as CityLocation) : "All",
    propertyType:
      type && PROPERTY_TYPES.includes(type as PropertyType) ? (type as PropertyType) : "All",
    priceBand:
      band && ["Under1M", "1Mto2M", "2Mto35M", "Over35M"].includes(band)
        ? (band as ListingFilterState["priceBand"])
        : "All",
    minPrice: params.get("minPrice") ?? "",
    maxPrice: params.get("maxPrice") ?? "",
    sortBy: "featured",
  };
}

export function ListingsPage() {
  const { listings } = useDemo();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<ListingFilterState>(() =>
    parseInitialFilters(searchParams)
  );

  // Sync URL query params when filters change
  useEffect(() => {
    const next = new URLSearchParams();
    if (filters.search.trim()) next.set("search", filters.search.trim());
    if (filters.location !== "All") next.set("location", filters.location);
    if (filters.propertyType !== "All") next.set("propertyType", filters.propertyType);
    if (filters.priceBand !== "All") next.set("priceBand", filters.priceBand);
    if (filters.minPrice.trim()) next.set("minPrice", filters.minPrice.trim());
    if (filters.maxPrice.trim()) next.set("maxPrice", filters.maxPrice.trim());
    setSearchParams(next, { replace: true });
  }, [filters, setSearchParams]);

  const filtered = useMemo(
    () => filterAndSortProperties(listings, filters),
    [listings, filters]
  );

  const hasActiveFilters =
    Boolean(filters.search.trim()) ||
    filters.location !== "All" ||
    filters.propertyType !== "All" ||
    filters.priceBand !== "All" ||
    Boolean(filters.minPrice.trim()) ||
    Boolean(filters.maxPrice.trim());

  const clearFilters = () => setFilters(DEFAULT_FILTERS);

  return (
    <>
      <section className={styles.pageHeader}>
        <div className="hh-container">
          <div className={styles.headerRow}>
            <div>
              <span className="hh-eyebrow">Seeded Demo Catalog</span>
              <h1 className={styles.title}>Browse Residences</h1>
              <p className={styles.subtitle}>
                Filter by location, price range, property type, or keyword. All residences are
                illustrative demo listings with simulated inquiry and viewing flows.
              </p>
            </div>
            <span className="hh-tag hh-tag-outline">Frontend Only · Demo Data</span>
          </div>

          <div className={styles.filterPanel} role="search" aria-label="Filter property listings">
            <div className={styles.filterGrid}>
              <div className={styles.field}>
                <label htmlFor="filter-search" className={styles.label}>
                  Keyword
                </label>
                <input
                  id="filter-search"
                  type="search"
                  className={styles.control}
                  placeholder="Title, district, feature..."
                  value={filters.search}
                  onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="filter-location" className={styles.label}>
                  Location
                </label>
                <select
                  id="filter-location"
                  className={styles.control}
                  value={filters.location}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      location: e.target.value as ListingFilterState["location"],
                    }))
                  }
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
                <label htmlFor="filter-type" className={styles.label}>
                  Property Type
                </label>
                <select
                  id="filter-type"
                  className={styles.control}
                  value={filters.propertyType}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      propertyType: e.target.value as ListingFilterState["propertyType"],
                    }))
                  }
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
                <label htmlFor="filter-price-band" className={styles.label}>
                  Price Band
                </label>
                <select
                  id="filter-price-band"
                  className={styles.control}
                  value={filters.priceBand}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      priceBand: e.target.value as ListingFilterState["priceBand"],
                    }))
                  }
                >
                  <option value="All">Any Price</option>
                  <option value="Under1M">Under $1M</option>
                  <option value="1Mto2M">$1M – $2M</option>
                  <option value="2Mto35M">$2M – $3.5M</option>
                  <option value="Over35M">Over $3.5M</option>
                </select>
              </div>

              <div className={styles.field}>
                <label htmlFor="filter-min-price" className={styles.label}>
                  Min Price ($)
                </label>
                <input
                  id="filter-min-price"
                  type="number"
                  min={0}
                  step={50000}
                  className={styles.control}
                  placeholder="e.g. 1000000"
                  value={filters.minPrice}
                  onChange={(e) => setFilters((prev) => ({ ...prev, minPrice: e.target.value }))}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="filter-max-price" className={styles.label}>
                  Max Price ($)
                </label>
                <input
                  id="filter-max-price"
                  type="number"
                  min={0}
                  step={50000}
                  className={styles.control}
                  placeholder="e.g. 4000000"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters((prev) => ({ ...prev, maxPrice: e.target.value }))}
                />
              </div>
            </div>

            {hasActiveFilters ? (
              <div className={styles.toolbar}>
                <div className={styles.activeTags} aria-label="Active filters">
                  {filters.location !== "All" ? (
                    <button
                      type="button"
                      className={styles.activeTagBtn}
                      onClick={() => setFilters((prev) => ({ ...prev, location: "All" }))}
                    >
                      City: {filters.location} <X size={13} aria-hidden="true" />
                    </button>
                  ) : null}
                  {filters.propertyType !== "All" ? (
                    <button
                      type="button"
                      className={styles.activeTagBtn}
                      onClick={() => setFilters((prev) => ({ ...prev, propertyType: "All" }))}
                    >
                      Type: {filters.propertyType} <X size={13} aria-hidden="true" />
                    </button>
                  ) : null}
                  {filters.priceBand !== "All" ? (
                    <button
                      type="button"
                      className={styles.activeTagBtn}
                      onClick={() => setFilters((prev) => ({ ...prev, priceBand: "All" }))}
                    >
                      {priceBandLabel(filters.priceBand)} <X size={13} aria-hidden="true" />
                    </button>
                  ) : null}
                  {filters.minPrice.trim() ? (
                    <button
                      type="button"
                      className={styles.activeTagBtn}
                      onClick={() => setFilters((prev) => ({ ...prev, minPrice: "" }))}
                    >
                      Min: ${Number(filters.minPrice).toLocaleString()} <X size={13} aria-hidden="true" />
                    </button>
                  ) : null}
                  {filters.maxPrice.trim() ? (
                    <button
                      type="button"
                      className={styles.activeTagBtn}
                      onClick={() => setFilters((prev) => ({ ...prev, maxPrice: "" }))}
                    >
                      Max: ${Number(filters.maxPrice).toLocaleString()} <X size={13} aria-hidden="true" />
                    </button>
                  ) : null}
                  {filters.search.trim() ? (
                    <button
                      type="button"
                      className={styles.activeTagBtn}
                      onClick={() => setFilters((prev) => ({ ...prev, search: "" }))}
                    >
                      “{filters.search.trim()}” <X size={13} aria-hidden="true" />
                    </button>
                  ) : null}
                </div>

                <button type="button" className="hh-btn hh-btn-ghost hh-btn-sm" onClick={clearFilters}>
                  <RotateCcw size={14} aria-hidden="true" />
                  Clear All Filters
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section className="hh-section">
        <div className="hh-container">
          <div className={styles.resultsBar}>
            <p className={styles.resultCount} aria-live="polite">
              Showing {filtered.length} of {listings.length}{" "}
              {filtered.length === 1 ? "residence" : "residences"}
            </p>

            <div className={styles.sortRow}>
              <label htmlFor="sort-listings" className={styles.label}>
                Sort By
              </label>
              <select
                id="sort-listings"
                className={styles.control}
                style={{ width: "auto", minWidth: "180px" }}
                value={filters.sortBy}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    sortBy: e.target.value as ListingFilterState["sortBy"],
                  }))
                }
              >
                <option value="featured">Featured First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="sqft-desc">Largest Area</option>
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className={styles.emptyState}>
              <h2 className={styles.emptyTitle}>No residences match those filters</h2>
              <p className={styles.emptyDesc}>
                Try widening your price range, switching cities, or clearing active filters to view
                all {listings.length} seeded demo residences.
              </p>
              <button type="button" className="hh-btn hh-btn-primary" onClick={clearFilters}>
                <RotateCcw size={16} aria-hidden="true" />
                Reset Filters
              </button>
            </div>
          ) : (
            <div className={styles.grid}>
              {filtered.map((property, idx) => (
                <motion.div
                  key={property.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.35,
                    delay: Math.min(idx * 0.04, 0.2),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <PropertyCard property={property} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
