import type { MarketplaceProduct } from "@/app/components/product-card";

export interface MarketplaceProductDetail extends MarketplaceProduct {
  galleryImages: { src: string; label: string }[];
  brand: string;
  packageContents: string[];
  ratingCounts: [number, number, number, number, number];
  sellerPerformance: { positive: number; onTime: number; responseRate: number };
  unitsSold: number;
  questions: { question: string; answer: string }[];
  subtitle: string;
  description: string;
  sku: string;
  stock: number;
  delivery: string;
  warranty: string;
  returnPolicy: string;
  variants: string[];
  selectedVariant: string;
  features: string[];
  specifications: Array<[string, string]>;
}

export const marketplaceProducts: MarketplaceProductDetail[] = [
  {
    id: "haier-ac",
    galleryImages: [
      { src: "/marketplace/product-ac.png", label: "Right-angle view" },
      { src: "/marketplace/product-ac-angle.png", label: "Left-angle view" },
      { src: "/marketplace/product-ac-detail.png", label: "Indoor unit, outdoor unit and remote" },
    ],
    brand: "Haier",
    packageContents: ["Indoor unit", "Outdoor unit", "Remote control", "User manual and warranty card"],
    ratingCounts: [190, 20, 7, 2, 1],
    sellerPerformance: { positive: 96, onTime: 94, responseRate: 92 },
    unitsSold: 364,
    questions: [
      { question: "Is installation included?", answer: "Installation arrangements and charges can be confirmed with the selling store before ordering." },
      { question: "Can this AC operate during low voltage?", answer: "This model supports low-voltage startup. Check the operating voltage with the seller for your specific installation." },
    ],
    kind: "ac",
    category: "ACs",
    badge: "Bestseller",
    name: "Haier 1.5 Ton Inverter AC",
    subtitle: "Energy-efficient cooling with Turbo mode and smart temperature control",
    store: "Haier Official Store",
    rating: "4.8",
    reviews: "220",
    price: 144999,
    sku: "HAI-INV-15T-26",
    stock: 18,
    delivery: "30–60 minutes",
    warranty: "10 years compressor warranty",
    returnPolicy: "7-day eligible return",
    variants: ["1 Ton", "1.5 Ton", "2 Ton"],
    selectedVariant: "1.5 Ton",
    description:
      "Designed for dependable cooling in Pakistani summers, this inverter air conditioner balances rapid cooling with lower power consumption. Its quiet operation and smart airflow make it suitable for bedrooms, lounges and medium-sized offices.",
    features: [
      "DC inverter technology for efficient energy use",
      "Turbo cooling with long-distance airflow",
      "Low-voltage startup and stabilizer-free operation",
      "Self-cleaning evaporator and hidden LED display",
    ],
    specifications: [
      ["Cooling capacity", "1.5 Ton / 18,000 BTU"],
      ["Technology", "DC Inverter"],
      ["Recommended room", "180–260 sq. ft."],
      ["Energy class", "A+"],
      ["Refrigerant", "R32"],
      ["Color", "Pearl White"],
    ],
  },
  {
    id: "dawlance-fridge",
    galleryImages: [
      { src: "/marketplace/product-fridge.png", label: "Side-angle view" },
      { src: "/marketplace/product-fridge-angle.png", label: "Front view" },
      { src: "/marketplace/product-fridge-detail.png", label: "Interior and storage" },
    ],
    brand: "Dawlance",
    packageContents: ["Refrigerator", "Shelves and storage drawers", "User manual and warranty card"],
    ratingCounts: [144, 26, 12, 4, 3],
    sellerPerformance: { positive: 94, onTime: 92, responseRate: 90 },
    unitsSold: 275,
    questions: [
      { question: "Is the refrigerator inverter-based?", answer: "Yes, this listing describes an inverter compressor." },
      { question: "Are the shelves removable?", answer: "Yes, the adjustable tempered-glass shelves can be removed for cleaning." },
    ],
    kind: "fridge",
    category: "Refrigerators",
    badge: "10% Off",
    name: "Dawlance Refrigerator 14 Cu Ft",
    subtitle: "Spacious inverter refrigerator with reliable cooling and organized storage",
    store: "Ahmed Electronics",
    rating: "4.6",
    reviews: "189",
    price: 109000,
    oldPrice: 121000,
    sku: "DWL-REF-14CF-S",
    stock: 11,
    delivery: "30–45 minutes",
    warranty: "12 years compressor warranty",
    returnPolicy: "7-day eligible return",
    variants: ["Silver", "Black", "Pearl Steel"],
    selectedVariant: "Silver",
    description:
      "A practical family refrigerator with wide shelves, dedicated produce storage and energy-saving inverter performance. It maintains stable cooling during voltage fluctuations and keeps everyday groceries organized.",
    features: [
      "Energy-saving inverter compressor",
      "Optimized door pockets and adjustable shelves",
      "Humidity-controlled vegetable compartment",
      "Low-voltage startup with fast ice making",
    ],
    specifications: [
      ["Capacity", "14 Cu Ft"],
      ["Compressor", "Inverter"],
      ["Configuration", "Top freezer"],
      ["Shelves", "Tempered glass"],
      ["Cooling", "Direct cool"],
      ["Color", "Silver"],
    ],
  },
  {
    id: "samsung-a16",
    galleryImages: [
      { src: "/marketplace/product-phone.png", label: "Display view" },
      { src: "/marketplace/product-phone-angle.png", label: "Rear cameras" },
      { src: "/marketplace/product-phone-detail.png", label: "Side and display" },
    ],
    brand: "Samsung",
    packageContents: ["Smartphone", "Charging cable", "SIM eject tool", "Product documentation"],
    ratingCounts: [350, 70, 21, 6, 3],
    sellerPerformance: { positive: 95, onTime: 93, responseRate: 94 },
    unitsSold: 678,
    questions: [
      { question: "How much storage does the listed model have?", answer: "The listed model has 128 GB storage and 8 GB RAM." },
      { question: "Is a charger included?", answer: "A charging cable is listed. Confirm power adapter availability with the store." },
    ],
    kind: "phone",
    category: "Mobiles",
    name: "Samsung Galaxy A16",
    subtitle: "Vivid display, dependable battery life and an everyday multi-camera system",
    store: "Mobile World",
    rating: "4.7",
    reviews: "450",
    price: 46999,
    sku: "SAM-A16-8-128-BK",
    stock: 32,
    delivery: "25–45 minutes",
    warranty: "1-year official warranty",
    returnPolicy: "7-day eligible return",
    variants: ["6/128 GB", "8/128 GB", "8/256 GB"],
    selectedVariant: "8/128 GB",
    description:
      "A balanced Android smartphone for work, entertainment and everyday photography. The large vivid display, long-lasting battery and clean design make it a dependable choice for daily use.",
    features: [
      "Large high-refresh-rate display",
      "Multi-camera system with portrait mode",
      "Long-lasting 5,000 mAh battery",
      "Side fingerprint reader and fast charging",
    ],
    specifications: [
      ["Memory", "8 GB RAM / 128 GB storage"],
      ["Display", "6.7-inch Super AMOLED"],
      ["Main camera", "50 MP"],
      ["Battery", "5,000 mAh"],
      ["Operating system", "Android"],
      ["Color", "Midnight Black"],
    ],
  },
  {
    id: "falak-rice",
    galleryImages: [
      { src: "/marketplace/product-rice.png", label: "Front packaging" },
      { src: "/marketplace/product-rice-angle.png", label: "Side packaging" },
      { src: "/marketplace/product-rice-detail.png", label: "Cooked rice serving" },
    ],
    brand: "Falak",
    packageContents: ["Sealed 5 kg basmati rice pack"],
    ratingCounts: [232, 49, 20, 6, 3],
    sellerPerformance: { positive: 97, onTime: 95, responseRate: 96 },
    unitsSold: 945,
    questions: [
      { question: "Can I use this rice for biryani?", answer: "Yes, the long-grain aromatic basmati is suitable for biryani and pulao." },
      { question: "How should I store the rice?", answer: "Keep the pack in a cool, dry place and seal it after opening." },
    ],
    kind: "rice",
    category: "Groceries",
    name: "Falak Basmati Rice 5kg",
    subtitle: "Long-grain aromatic basmati rice for biryani, pulao and everyday meals",
    store: "Kifayat Grocery",
    rating: "4.6",
    reviews: "310",
    price: 2450,
    sku: "FLK-RICE-BAS-5KG",
    stock: 74,
    delivery: "20–40 minutes",
    warranty: "Freshness guaranteed",
    returnPolicy: "Return if package seal is damaged",
    variants: ["1 kg", "5 kg", "10 kg"],
    selectedVariant: "5 kg",
    description:
      "Carefully selected aromatic basmati grains that cook long, separate and fluffy. The sealed pack preserves freshness and is suitable for family meals, biryani and traditional rice dishes.",
    features: [
      "Naturally aromatic long-grain basmati",
      "Fluffy, separate grains after cooking",
      "Hygienically packed for freshness",
      "Suitable for biryani, pulao and daily meals",
    ],
    specifications: [
      ["Net weight", "5 kg"],
      ["Rice type", "Basmati"],
      ["Grain", "Extra long"],
      ["Packaging", "Sealed food-grade bag"],
      ["Storage", "Keep in a cool, dry place"],
      ["Origin", "Pakistan"],
    ],
  },
  {
    id: "orient-microwave",
    galleryImages: [
      { src: "/marketplace/product-microwave.png", label: "Side-angle view" },
      { src: "/marketplace/product-microwave-angle.png", label: "Front controls" },
      { src: "/marketplace/product-microwave-detail.png", label: "Interior and turntable" },
    ],
    brand: "Orient",
    packageContents: ["Microwave oven", "Glass turntable", "User manual and warranty card"],
    ratingCounts: [96, 26, 12, 3, 2],
    sellerPerformance: { positive: 93, onTime: 91, responseRate: 89 },
    unitsSold: 218,
    questions: [
      { question: "Does it have a defrost feature?", answer: "Yes, the listed microwave supports both weight and time-based defrosting." },
      { question: "Is the glass turntable removable?", answer: "Yes, it can be removed for cleaning once the oven is cool." },
    ],
    kind: "microwave",
    category: "Appliances",
    badge: "10% Off",
    name: "Orient Microwave Oven 20L",
    subtitle: "Compact digital microwave for reheating, defrosting and everyday cooking",
    store: "Al-Fatah Appliances",
    rating: "4.5",
    reviews: "139",
    price: 21500,
    oldPrice: 23900,
    sku: "ORI-MWO-20L-DG",
    stock: 15,
    delivery: "30–60 minutes",
    warranty: "1-year manufacturer warranty",
    returnPolicy: "7-day eligible return",
    variants: ["20 L", "25 L", "30 L"],
    selectedVariant: "20 L",
    description:
      "A space-saving microwave designed for quick everyday meals. Digital controls, multiple power levels and convenient defrost settings make it easy to reheat, cook and prepare food consistently.",
    features: [
      "Digital control panel with timer",
      "Multiple power levels and auto menus",
      "Weight and time-based defrosting",
      "Easy-clean interior with glass turntable",
    ],
    specifications: [
      ["Capacity", "20 Litres"],
      ["Controls", "Digital"],
      ["Power levels", "5"],
      ["Functions", "Reheat, cook and defrost"],
      ["Turntable", "Glass"],
      ["Color", "Black / Graphite"],
    ],
  },
];

export function getMarketplaceProduct(slug: string) {
  return marketplaceProducts.find((product) => product.id === slug);
}
