export interface ProductSummary {
  id: number;
  name: string;
  category: string;
  basePrice: number;
  imageKey: string;
  imageUrl?: string;
}

export interface ProductPage {
  items: ProductSummary[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface Variant {
  id: number;
  size: string;
  color: string;
  sku: string;
  price: number;
  stock: number;
  inStock: boolean;
}

export interface Review {
  id: number;
  username: string;
  stars: number;
  comment: string;
  createdAt: string;
}

export interface ProductDetail extends ProductSummary {
  description: string;
  averageRating: number;
  reviewCount: number;
  reviews: Review[];
  canReview: boolean;
  variants: Variant[];
}

export interface CartItem {
  variantId: number;
  productId: number;
  name: string;
  size: string;
  color: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  imageKey?: string;
}

export interface UserProfile {
  id: number;
  email: string;
  username: string;
  role: string;
  address?: string;
}

export interface OrderSummary {
  id: number;
  status: string;
  paymentStatus: string;
  total: number;
  orderDate: string;
  expectedDeliveryDate: string;
  itemCount: number;
}

export interface OrderDetail extends OrderSummary {
  paymentMethod: string;
  shippingAddress: string;
  subtotal: number;
  discount: number;
  promoCode?: string;
  tax: number;
  shipping: number;
  actualDeliveryDate?: string;
  items: Array<{
    id: number;
    productName: string;
    size: string;
    color: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  trackingSteps: Array<{ code: string; label: string; completed: boolean; active: boolean }>;
  canCancel: boolean;
  cancelMessage: string;
  canReturn: boolean;
  returnMessage: string;
  returnReason?: string;
}

export interface AdminProduct {
  id: number;
  name: string;
  description: string;
  category: string;
  imageUrl?: string;
  basePrice: number;
  active: boolean;
}

export interface AdminVariant {
  id: number;
  sku: string;
  size: string;
  color: string;
  price: number;
  stock: number;
  active: boolean;
}

export interface AdminOrderFeedItem {
  id: number;
  customerEmail: string;
  status: string;
  total: number;
  orderDate: string;
  itemCount: number;
  actualDeliveryDate?: string;
  returnReason?: string;
}

export interface AdminPromo {
  id: number;
  code: string;
  discountType: string;
  discountValue: number;
  minSubtotal: number;
  maxUses?: number;
  usedCount: number;
  active: boolean;
  validFrom?: string;
  validUntil?: string;
}

export interface AdminTopProduct {
  productId: number;
  productName: string;
  totalQuantity: number;
  totalRevenue: number;
}

export interface AdminDashboardStats {
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  topProducts: AdminTopProduct[];
}
