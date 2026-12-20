import type { ListingFilterState, PropertyListing } from "../types";

export function formatCurrency(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatCompactPrice(price: number): string {
  if (price >= 1_000_000) {
    const val = (price / 1_000_000).toFixed(price % 1_000_000 === 0 ? 0 : 2);
    return `$${val.replace(/\.00$/, "")}M`;
  }
  return `$${Math.round(price / 1000)}K`;
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function getTomorrowIsoDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function matchesPriceBand(price: number, band: ListingFilterState["priceBand"]): boolean {
  switch (band) {
    case "Under1M":
      return price < 1_000_000;
    case "1Mto2M":
      return price >= 1_000_000 && price < 2_000_000;
    case "2Mto35M":
      return price >= 2_000_000 && price <= 3_500_000;
    case "Over35M":
      return price > 3_500_000;
    default:
      return true;
  }
}

export function filterAndSortProperties(
  listings: PropertyListing[],
  filters: ListingFilterState
): PropertyListing[] {
  const query = filters.search.trim().toLowerCase();
  const minVal = filters.minPrice.trim() ? Number(filters.minPrice) : null;
  const maxVal = filters.maxPrice.trim() ? Number(filters.maxPrice) : null;

  const filtered = listings.filter((item) => {
    if (filters.location !== "All" && item.location !== filters.location) return false;
    if (filters.propertyType !== "All" && item.propertyType !== filters.propertyType) return false;
    if (!matchesPriceBand(item.price, filters.priceBand)) return false;
    if (minVal !== null && Number.isFinite(minVal) && item.price < minVal) return false;
    if (maxVal !== null && Number.isFinite(maxVal) && item.price > maxVal) return false;
    if (query) {
      const hay = `${item.title} ${item.location} ${item.neighborhood} ${item.propertyType} ${item.tagline}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  switch (filters.sortBy) {
    case "price-asc":
      sorted.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      sorted.sort((a, b) => b.price - a.price);
      break;
    case "sqft-desc":
      sorted.sort((a, b) => b.sqft - a.sqft);
      break;
    default:
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured) || b.yearBuilt - a.yearBuilt);
      break;
  }
  return sorted;
}

export const DEFAULT_FILTERS: ListingFilterState = {
  search: "",
  location: "All",
  propertyType: "All",
  priceBand: "All",
  minPrice: "",
  maxPrice: "",
  sortBy: "featured",
};

export function priceBandLabel(band: ListingFilterState["priceBand"]): string {
  switch (band) {
    case "Under1M":
      return "Under $1M";
    case "1Mto2M":
      return "$1M – $2M";
    case "2Mto35M":
      return "$2M – $3.5M";
    case "Over35M":
      return "Over $3.5M";
    default:
      return "Any Price";
  }
}
