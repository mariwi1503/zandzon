export type Lang = "en" | "nl";
export type Country = "NL" | "BE";
export type L = { en: string; nl: string };
export type Gender = "women" | "men";

export type FibreType = "plant" | "animal" | "regenerated" | "synthetic";
export type FibreRule = "allowed" | "manual_review" | "blocked";

export interface Fibre {
  id: string;
  name: L;
  type: FibreType;
  rule: FibreRule;
  short: L;
  description: L;
  properties: L[];
  synonyms: string[];
  image: string;
  /** Credit for a real (e.g. Unsplash) photo; absent for generated artwork. */
  photo?: PhotoCredit;
}

export interface PhotoCredit {
  source: string;
  photo: string;
  photographer: string;
  profile: string | null;
  alt: string;
}

export interface Category {
  id: string;
  name: L;
  genders: Gender[];
  synonyms: string[];
}

export interface Colour {
  id: string;
  name: L;
  hex: string;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  description: L;
  logo: string;
}

export interface BrandCertificate {
  certId: string;
  number: string;
  validUntil: string; // ISO date
}

export interface Brand {
  id: string;
  slug: string;
  name: string;
  country: string; // ISO code e.g. NL
  city: string;
  logo: string;
  heroImage: string;
  /** Credit for a real (e.g. Unsplash) hero photo; absent for generated artwork. */
  heroPhoto?: PhotoCredit;
  tagline: L;
  story: L;
  production: L;
  location: L;
  certifications: BrandCertificate[];
  mainFibres: string[];
  shippingDays: [number, number];
  verifiedSince: string;
  featured: boolean;
}

export interface Variant {
  sku: string;
  colour: string;
  size: string;
  stock: number;
}

export interface ProductFibre {
  fibreId: string;
  percentage: number;
  origin: string;
}

export interface Product {
  id: string;
  slug: string;
  brandId: string;
  gender: Gender;
  categoryId: string;
  name: L;
  description: L;
  price: number; // cents
  compareAtPrice: number | null;
  images: string[];
  colours: string[];
  variants: Variant[];
  fibres: ProductFibre[];
  care: L;
  certifications: string[];
  madeIn: string;
  isNew: boolean;
  createdAt: string;
  popularity: number;
  sizeChart: "women" | "men" | "one-size";
}

export interface Catalog {
  brands: Brand[];
  products: Product[];
  fibres: Fibre[];
  categories: Category[];
  colours: Colour[];
  certifications: Certification[];
}

export interface DiscountCode {
  code: string;
  type: "percent" | "free_shipping";
  value: number; // percent
  fibreId?: string; // restrict percent discount to products whose main fibre matches
  label: L;
}

export interface Settings {
  shipping: { NL: number; BE: number; freeThreshold: number };
  vatRate: number;
  returnDays: number;
  commissionRate: number;
  discountCodes: DiscountCode[];
}

export interface Address {
  id: string;
  name: string;
  street: string;
  houseNumber: string;
  postcode: string;
  city: string;
  country: Country;
  isDefault: boolean;
}

export interface User {
  id: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  language: Lang;
  newsletter: boolean;
  addresses: Address[];
  createdAt: string;
}

export interface CartItem {
  sku: string;
  productId: string;
  qty: number;
}

export interface Cart {
  items: CartItem[];
  discountCode: string | null;
}

export type ParcelStatus =
  | "awaiting_shipment"
  | "shipped"
  | "in_transit"
  | "out_for_delivery"
  | "delivered"
  | "delayed";

export interface ParcelEvent {
  at: string;
  status: ParcelStatus;
  location: string;
}

export interface OrderItem {
  sku: string;
  productId: string;
  brandId?: string;
  name: L;
  colour: string;
  size: string;
  image: string;
  unitPrice: number;
  qty: number;
  discount: number; // total discount allocated to this line (cents)
}

export interface Parcel {
  id: string;
  brandId?: string;
  items: OrderItem[];
  shippingCost: number;
  status: ParcelStatus;
  carrier: string | null;
  trackingNumber: string | null;
  events: ParcelEvent[];
  schedule: ParcelEvent[]; // future events, moved to `events` by the demo clock
  deliveredAt: string | null;
  estimatedDelivery: string;
}

export type PaymentMethod = "ideal" | "bancontact" | "card" | "paypal" | "apple_pay" | "google_pay" | "klarna";

export interface Order {
  id: string;
  number: string;
  userId: string | null;
  guestEmail: string | null;
  email: string;
  createdAt: string;
  shippingAddress: Address;
  paymentMethod: PaymentMethod;
  parcels: Parcel[];
  discountCode: string | null;
  subtotal: number;
  shippingTotal: number;
  discount: number;
  total: number;
  vatIncluded: number;
}

export type ReturnStatus = "requested" | "approved" | "received" | "refunded";
export type ReturnReason = "size" | "not_as_expected" | "damaged" | "other";

export interface ReturnItem {
  sku: string;
  qty: number;
}

export interface ReturnRequest {
  id: string;
  number: string;
  orderId: string;
  parcelId: string;
  items: ReturnItem[];
  reason: ReturnReason;
  note: string;
  method: "drop_off" | "pickup";
  status: ReturnStatus;
  refundAmount: number;
  createdAt: string;
  events: { at: string; status: ReturnStatus }[];
  schedule: { at: string; status: ReturnStatus }[];
}

export interface AppNotification {
  id: string;
  at: string;
  title: L;
  body: L;
  href: string; // path without language prefix
  read: boolean;
  userId: string | null;
}

export interface Prefs {
  language: Lang;
  country: Country;
  cookieConsent: null | { necessary: true; analytics: boolean; marketing: boolean; at: string };
  recentSearches: string[];
  recentlyViewed: string[];
  newsletterEmails: string[];
}
