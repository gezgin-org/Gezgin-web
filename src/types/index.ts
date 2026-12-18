export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ProductVariant {
  volume: string;
  price: number;
  compare_at_price?: number | null;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  category_id: string | null;
  category?: Category | null;
  price: number;
  compare_at_price: number | null;
  volume: string;
  variants?: ProductVariant[];
  concentration: string;
  image_url: string;
  gallery_urls: string[];
  top_notes: string[];
  heart_notes: string[];
  base_notes: string[];
  stock: number;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  tagline: string;
  price: number;
  volume: string;
  image_url: string;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string | null;
  customer_notes: string | null;
  items: CartItem[];
  subtotal: number;
  currency: string;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  created_at: string;
  updated_at?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface HeroContent {
  titleLine1: string;
  titleLine2: string;
  titleHighlight: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  desktopBgImage: string;
  mobileBgImage: string;
  /** Legacy fallback field */
  heroImage?: string;
}

export interface CollectionSectionContent {
  eyebrow: string;
  heading: string;
  subtitle: string;
}

export interface StoryPillar {
  title: string;
  description: string;
}

export interface StoryContent {
  eyebrow: string;
  heading: string;
  lead: string;
  body1: string;
  body2: string;
  quote: string;
  quoteAuthor: string;
  atelierImage: string;
  pillars: StoryPillar[];
}

export interface ContactSettings {
  brandName: string;
  brandSubtitle: string;
  whatsappNumber: string;
  currencySymbol: string;
  email: string;
  phone: string;
  address: string;
  hours: string;
  instagramUrl: string;
  announcementText: string;
  footerNote: string;
}

export interface CharityUpdate {
  id: string;
  title: string;
  date: string;
  amount: number;
  note: string;
  image_url?: string;
}

export interface CharityContent {
  enabled: boolean;
  programName: string;
  percentage: number;
  eyebrow: string;
  heading: string;
  subtitle: string;
  missionTitle: string;
  missionBody: string;
  coverImage: string;
  totalRaised: number;
  totalDonated: number;
  availableFund: number;
  lastUpdated: string;
  updates: CharityUpdate[];
}

export interface SiteContent {
  hero: HeroContent;
  collection: CollectionSectionContent;
  story: StoryContent;
  contact: ContactSettings;
  charity: CharityContent;
}
