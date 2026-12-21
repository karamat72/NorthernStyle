/**
 * Core data models mirroring MongoDB / Mongoose document schemas.
 * Used across both the persistent local JSON repository and MongoDB connection.
 */

export type UserRole = 'customer' | 'admin';

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  province: string;
  postalCode: string;
  isDefault?: boolean;
}

export interface CartItem {
  productId: string;
  quantity: number;
  size: string;
  color: string;
}

export interface UserDoc {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: UserRole;
  addresses: Address[];
  cart: CartItem[];
  wishlist: string[];
  createdAt: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  addresses: Address[];
  cart: CartItem[];
  wishlist: string[];
  createdAt: string;
}

export interface CategoryDoc {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  image?: string;
  accentColor: string;
  featured: boolean;
  displayOrder: number;
}

export type ProductVisualKind =
  | 'photo'
  | 'watch'
  | 'sunglasses'
  | 'backpack'
  | 'perfume'
  | 'hoodie'
  | 'shirt'
  | 'jeans'
  | 'kids'
  | 'home';

export interface ProductDoc {
  id: string;
  name: string;
  slug: string;
  sku: string;
  brand: string;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  description: string;
  highlights: string[];
  originalPrice: number;
  price: number;
  discountPercent: number;
  stock: number;
  sizes: string[];
  colors: string[];
  image: string;
  gallery: string[];
  visualKind: ProductVisualKind;
  visualAccent: string;
  visualLabel?: string;
  rating: number;
  reviewCount: number;
  sections: Array<
    'best_sellers' | 'new_arrivals' | 'trending' | 'winter' | 'recommended' | 'special_offers'
  >;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewDoc {
  id: string;
  productId: string;
  productName: string;
  userId?: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  approved: boolean;
  createdAt: string;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface OrderItemDoc {
  productId: string;
  name: string;
  slug: string;
  image: string;
  visualKind: ProductVisualKind;
  visualAccent: string;
  size: string;
  color: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderTimelineEvent {
  status: OrderStatus;
  note: string;
  timestamp: string;
}

export interface OrderDoc {
  id: string;
  orderNumber: string;
  userId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: Omit<Address, 'id' | 'isDefault'>;
  items: OrderItemDoc[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: 'cod' | 'online';
  paymentStatus: 'pending' | 'paid' | 'failed';
  status: OrderStatus;
  timeline: OrderTimelineEvent[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CouponDoc {
  id: string;
  code: string;
  description: string;
  type: 'percent' | 'fixed';
  value: number;
  minOrderAmount: number;
  maxDiscountAmount?: number;
  usageCount: number;
  usageLimit: number;
  active: boolean;
  expiresAt: string;
}

export interface BannerDoc {
  id: string;
  kicker: string;
  title: string;
  highlight: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  badgeText: string;
  image: string;
  active: boolean;
  order: number;
}

export interface SiteContentDoc {
  brandTagline: string;
  announcementItems: string[];
  freeShippingThreshold: number;
  standardShippingFee: number;
  supportPhone: string;
  supportEmail: string;
  warehouseCity: string;
  aboutStory: string;
  aboutMission: string;
}

export interface ContactMessageDoc {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'new' | 'replied';
  createdAt: string;
}

export interface StoreDatabase {
  users: UserDoc[];
  categories: CategoryDoc[];
  products: ProductDoc[];
  reviews: ReviewDoc[];
  orders: OrderDoc[];
  coupons: CouponDoc[];
  banners: BannerDoc[];
  siteContent: SiteContentDoc;
  contactMessages: ContactMessageDoc[];
  adminClaimed: boolean;
}
