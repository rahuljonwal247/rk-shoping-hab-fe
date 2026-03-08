// src/types/index.ts

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  basePrice: number;
  comparePrice?: number;
  avgRating: number;
  totalReviews: number;
  totalSold: number;
  isPublished: boolean;
  isApproved: boolean;
  isFeatured: boolean;
  tags: string[];
  sellerId: string;
  categoryId: string;
  images: ProductImage[];
  variants: ProductVariant[];
  category: Category;
  seller: {
    id: string;
    firstName: string;
    lastName: string;
    sellerProfile?: SellerProfile;
  };
  createdAt: string;
}

export interface ProductImage {
  id: string;
  url: string;
  altText?: string;
  sortOrder: number;
  isPrimary: boolean;
}

export interface ProductVariant {
  id: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
  attributes: Record<string, string>;
  image?: string;
  isActive: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  parentId?: string;
  children?: Category[];
  _count?: { products: number };
}

export interface Order {
  id: string;
  customerId: string;
  status: OrderStatus;
  subtotal: number;
  discount: number;
  shippingFee: number;
  tax: number;
  totalAmount: number;
  couponCode?: string;
  notes?: string;
  trackingNum?: string;
  items: OrderItem[];
  payment?: Payment;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus = 
  | 'PENDING' | 'CONFIRMED' | 'PROCESSING' 
  | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'REFUNDED';

export interface OrderItem {
  id: string;
  name: string;
  image?: string;
  price: number;
  quantity: number;
  sellerId: string;
}

export interface Payment {
  status: 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'REFUNDED';
  amount: number;
}

export interface Address {
  id: string;
  label: string;
  firstName: string;
  lastName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  isDefault: boolean;
}

export interface Review {
  id: string;
  rating: number;
  title?: string;
  body?: string;
  images: string[];
  isVerified: boolean;
  helpfulCount: number;
  reply?: string;
  repliedAt?: string;
  user: { id: string; firstName: string; lastName: string; avatar?: string };
  createdAt: string;
}

export interface SellerProfile {
  id: string;
  shopName: string;
  slug: string;
  description?: string;
  logo?: string;
  banner?: string;
  isVerified: boolean;
  rating: number;
  totalSales: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  error?: {
    code: string;
    message: string;
    statusCode: number;
  };
}

export interface DashboardStats {
  revenue: { total: number; thisMonth: number; growth: number };
  orders: { total: number; thisMonth: number };
  users: { total: number; newThisMonth: number };
  sellers: { total: number; active: number };
  pendingProducts: number;
  openDisputes: number;
}
