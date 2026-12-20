export type PropertyType = "Penthouse" | "Villa" | "Townhouse" | "Loft";

export type CityLocation = "Austin" | "Seattle" | "Denver" | "Miami" | "Portland";

export interface PropertyPhoto {
  src: string;
  alt: string;
  caption: string;
}

export interface PropertyListing {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  location: CityLocation;
  neighborhood: string;
  address: string;
  price: number;
  propertyType: PropertyType;
  beds: number;
  baths: number;
  sqft: number;
  yearBuilt: number;
  lotOrFloor: string;
  status: "Available" | "New Release" | "Open House";
  featured: boolean;
  advisor: {
    name: string;
    role: string;
    phone: string;
  };
  description: string;
  architecturalNote: string;
  highlights: string[];
  gradientTone: string;
  photos: PropertyPhoto[];
}

export interface InquiryRecord {
  id: string;
  propertyId: string;
  propertySlug: string;
  propertyTitle: string;
  fullName: string;
  email: string;
  phone: string;
  preferredContact: "Email" | "Phone";
  message: string;
  createdAt: string;
  simulated: true;
}

export interface ViewingBookingRecord {
  id: string;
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
  createdAt: string;
  simulated: true;
}

export interface ListingFilterState {
  search: string;
  location: CityLocation | "All";
  propertyType: PropertyType | "All";
  priceBand: "All" | "Under1M" | "1Mto2M" | "2Mto35M" | "Over35M";
  minPrice: string;
  maxPrice: string;
  sortBy: "featured" | "price-asc" | "price-desc" | "sqft-desc";
}

export interface NeighborhoodShowcaseItem {
  id: string;
  city: CityLocation;
  title: string;
  caption: string;
  avgPriceLabel: string;
  image: string;
  alt: string;
}
