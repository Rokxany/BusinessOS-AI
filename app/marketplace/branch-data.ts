import type { MarketplaceStore } from "@/app/components/store-card";
import type { DeliveryArea } from "./location-data";

const branches: MarketplaceStore[] = [
  {
    id: "haier-dha",
    initials: "H",
    name: "Haier Official Store",
    branch: "DHA Branch",
    delivery: "30–60 min",
    rating: "4.8",
    reviews: "425",
    distance: "2.1 km",
    tone: "blue",
    image: "haier-v2",
    logo: "haier",
    tags: ["electronics", "acs", "refrigerators"],
    productIds: ["haier-ac"],
  },
  {
    id: "ahmed-dha",
    initials: "AE",
    name: "Ahmed Electronics",
    branch: "DHA Branch",
    delivery: "30–45 min",
    rating: "4.6",
    reviews: "856",
    distance: "1.8 km",
    tone: "red",
    image: "ahmed-electronics-v2",
    logo: "ahmed-electronics",
    tags: ["electronics", "refrigerators", "mobiles"],
    productIds: ["dawlance-fridge"],
  },
  {
    id: "kifayat-dha",
    initials: "K",
    name: "Kifayat Grocery",
    branch: "DHA Branch",
    delivery: "20–40 min",
    rating: "4.7",
    reviews: "980",
    distance: "2.5 km",
    tone: "green",
    image: "kifayat-grocery-v2",
    logo: "kifayat-grocery",
    tags: ["groceries", "grocery", "essentials"],
    productIds: ["falak-rice"],
  },
  {
    id: "alfatah-clifton",
    initials: "AF",
    name: "Al-Fatah Appliances",
    branch: "Clifton Branch",
    delivery: "30–60 min",
    rating: "4.5",
    reviews: "643",
    distance: "4.9 km",
    tone: "orange",
    image: "alfatah-appliances-v2",
    logo: "alfatah-appliances",
    tags: ["electronics", "appliances", "home"],
    productIds: ["orient-microwave"],
  },
  {
    id: "haier-clifton",
    initials: "H",
    name: "Haier Official Store",
    branch: "Clifton Branch",
    delivery: "35–55 min",
    rating: "4.7",
    reviews: "380",
    distance: "4.4 km",
    tone: "blue",
    image: "haier-clifton",
    logo: "haier",
    tags: ["electronics", "acs", "refrigerators"],
    productIds: ["haier-ac"],
  },
  {
    id: "haier-pechs",
    initials: "H",
    name: "Haier Official Store",
    branch: "PECHS Branch",
    delivery: "40–60 min",
    rating: "4.6",
    reviews: "395",
    distance: "5.8 km",
    tone: "blue",
    image: "haier-pechs",
    logo: "haier",
    tags: ["electronics", "acs", "refrigerators"],
    productIds: ["haier-ac"],
  },
  {
    id: "kifayat-clifton",
    initials: "K",
    name: "Kifayat Grocery",
    branch: "Clifton Branch",
    delivery: "25–45 min",
    rating: "4.8",
    reviews: "1.3k",
    distance: "4.1 km",
    tone: "green",
    image: "kifayat-clifton",
    logo: "kifayat-grocery",
    tags: ["groceries", "grocery", "essentials"],
    productIds: ["falak-rice"],
  },
];

// Prototype distances in kilometres, measured from each selected delivery area.
// They will be replaced by real branch coordinates and delivery coverage.
const areaDistances: Record<DeliveryArea, Record<string, number>> = {
  "DHA, Karachi": { "haier-dha": 2.1, "ahmed-dha": 1.8, "kifayat-dha": 2.5, "alfatah-clifton": 4.9, "haier-clifton": 4.4, "haier-pechs": 5.8, "kifayat-clifton": 4.1, "mobile-world-pechs": 5.5 },
  "Clifton, Karachi": { "haier-dha": 4.2, "ahmed-dha": 4.8, "kifayat-dha": 4.6, "alfatah-clifton": 1.2, "haier-clifton": 1.5, "haier-pechs": 7.1, "kifayat-clifton": 1.9, "mobile-world-pechs": 7.4 },
  "Gulshan-e-Iqbal, Karachi": { "haier-dha": 12, "ahmed-dha": 12.5, "kifayat-dha": 11.6, "alfatah-clifton": 14, "haier-clifton": 13, "haier-pechs": 5.2, "kifayat-clifton": 13.7, "mobile-world-pechs": 4.9 },
  "PECHS, Karachi": { "haier-dha": 5.8, "ahmed-dha": 6.3, "kifayat-dha": 6.5, "alfatah-clifton": 8, "haier-clifton": 6.6, "haier-pechs": 1.4, "kifayat-clifton": 7.4, "mobile-world-pechs": 1.7 },
  "Bahadurabad, Karachi": { "haier-dha": 6.4, "ahmed-dha": 7, "kifayat-dha": 7.1, "alfatah-clifton": 9, "haier-clifton": 8, "haier-pechs": 2.3, "kifayat-clifton": 8.5, "mobile-world-pechs": 2.1 },
  "Saddar, Karachi": { "haier-dha": 5.4, "ahmed-dha": 5.8, "kifayat-dha": 5.9, "alfatah-clifton": 3.9, "haier-clifton": 4.1, "haier-pechs": 3.2, "kifayat-clifton": 3.6, "mobile-world-pechs": 3.9 },
};

const DELIVERY_RADIUS_KM = 6;

type NearbyStore = MarketplaceStore & { distanceKm: number };

function deliveryEstimate(distance: number, grocery = false) {
  if (grocery && distance <= 2.5) return "15–30 min";
  if (distance <= 2.5) return "20–40 min";
  if (distance <= 4.5) return "30–50 min";
  return "40–60 min";
}

export function getNearbyStores(area: DeliveryArea | null | undefined): NearbyStore[] {
  if (!area) return [];
  return branches
    .map((branch) => {
      const distanceKm = areaDistances[area][branch.id];
      return {
        ...branch,
        distanceKm,
        distance: `${distanceKm.toFixed(1)} km`,
        delivery: area === "DHA, Karachi" ? branch.delivery : deliveryEstimate(distanceKm, branch.productIds.includes("falak-rice")),
      };
    })
    .filter((branch) => branch.distanceKm <= DELIVERY_RADIUS_KM)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

export interface LocalProductOffer {
  name: string;
  branch: string;
  id: string;
  delivery: string;
  distanceKm: number;
  image?: string;
}

export function getLocalProductOffer(area: DeliveryArea | null | undefined, productId: string, preferredBranchId?: string | null): LocalProductOffer | undefined {
  if (!area) return undefined;
  const matchingBranches = getNearbyStores(area).filter((store) => store.productIds.includes(productId));
  const branch = matchingBranches.find((store) => store.id === preferredBranchId) ?? matchingBranches[0];
  if (branch) return branch;

  // The existing Mobile World listing has a sample fulfillment branch outside the featured-store cards.
  if (productId === "samsung-a16") {
    const distanceKm = areaDistances[area]["mobile-world-pechs"];
    if (distanceKm <= DELIVERY_RADIUS_KM) {
      return { name: "Mobile World", branch: "PECHS Branch", id: "mobile-world-pechs", delivery: deliveryEstimate(distanceKm), distanceKm };
    }
  }
  return undefined;
}
