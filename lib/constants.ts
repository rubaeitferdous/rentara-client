export const CATEGORIES = [
  {
    name: "Construction Equipment",
    shortLabel: "Construction",
    description: "Excavators, mixers, scaffolding, and compactors for heavy civil builds.",
    icon: "HardHat",
    badge: "Industrial Grade",
    fallbackImage: "/images/construction.jpg",
  },
  {
    name: "Photography Equipment",
    shortLabel: "Media & Cinema",
    description: "Cinema cameras, prime lenses, drone kits, and production lighting.",
    icon: "Camera",
    badge: "4K / 8K Cinema",
    fallbackImage: "/images/media.jpg",
  },
  {
    name: "Vehicles & Transportation",
    shortLabel: "Fleet & Transit",
    description: "Cargo vans, flatbed trucks, utility pickups, and passenger haulers.",
    icon: "Truck",
    badge: "Commercial Fleet",
    fallbackImage: "/images/construction.jpg",
  },
  {
    name: "Agriculture Equipment",
    shortLabel: "Agriculture",
    description: "High-horsepower tractors, harvesters, rotavators, and irrigation pumps.",
    icon: "Tractor",
    badge: "Heavy Ag",
    fallbackImage: "/images/agriculture.jpg",
  },
  {
    name: "Electronics",
    shortLabel: "Pro Computing",
    description: "High-end render laptops, mobile workstations, displays, and audio rigs.",
    icon: "Laptop",
    badge: "High Performance",
    fallbackImage: "/images/media.jpg",
  },
  {
    name: "Event Equipment",
    shortLabel: "Live Events",
    description: "Line-array PA audio, staging, intelligent moving heads, and mixers.",
    icon: "Speaker",
    badge: "Pro Audio/Visual",
    fallbackImage: "/images/events.jpg",
  },
] as const;

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name);

export const RENTAL_TYPES = ["Daily", "Weekly", "Monthly"] as const;

export function getCategoryFallbackImage(category?: string): string {
  const lower = (category || "").toLowerCase();
  if (lower.includes("photo") || lower.includes("media") || lower.includes("elec")) {
    return "/images/media.jpg";
  }
  if (lower.includes("agri")) {
    return "/images/agriculture.jpg";
  }
  if (lower.includes("event") || lower.includes("audio")) {
    return "/images/events.jpg";
  }
  return "/images/construction.jpg";
}
