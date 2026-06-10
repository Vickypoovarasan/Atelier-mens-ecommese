import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import {
  AdminDashboardStats,
  AdminOrderFeedItem,
  AdminProduct,
  AdminPromo,
  AdminVariant,
  OrderDetail,
  OrderSummary,
  ProductDetail,
  ProductPage,
  UserProfile
} from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  products(category = '', q = '') {
    let params = new HttpParams().set('page', '0').set('size', '12');
    if (category) params = params.set('category', category);
    if (q) params = params.set('q', q);
    return this.http.get<ProductPage>('/api/products', { params });
  }

  product(id: number) {
    return this.http.get<ProductDetail>(`/api/products/${id}`);
  }

  submitReview(productId: number, body: { stars: number; comment: string }) {
    return this.http.post(`/api/products/${productId}/reviews`, body);
  }

  me() {
    return this.http.get<UserProfile>('/api/me');
  }

  updateProfile(body: Partial<Pick<UserProfile, 'username' | 'address'>>) {
    return this.http.patch<UserProfile>('/api/me', body);
  }

  validatePromo(code: string, subtotal: number) {
    return this.http.post<{ valid: boolean; code: string; discountAmount: number; message: string }>('/api/promos/validate', {
      code,
      subtotal
    });
  }

  checkout(body: unknown, idempotencyKey: string) {
    return this.http.post<{
      orderId: number;
      status: string;
      paymentStatus: string;
      subtotal: number;
      tax: number;
      shipping: number;
      total: number;
      expectedDeliveryDate: string;
      paymentSessionId?: string;
      paymentPending: boolean;
      shippingAddress: string;
      promoCode?: string;
      discount: number;
    }>('/api/orders/checkout', body, { headers: { 'Idempotency-Key': idempotencyKey } });
  }

  confirmPayment(sessionId: string) {
    return this.http.post('/api/payments/sandbox/confirm', { sessionId });
  }

  orders() {
    return this.http.get<OrderSummary[]>('/api/orders');
  }

  order(id: number) {
    return this.http.get<OrderDetail>(`/api/orders/${id}`);
  }

  cancelOrder(id: number) {
    return this.http.post<OrderDetail>(`/api/orders/${id}/cancel`, {});
  }

  returnOrder(id: number, reason: string) {
    return this.http.post<OrderDetail>(`/api/orders/${id}/return`, { reason });
  }

  adminProducts() {
    return this.http.get<AdminProduct[]>('/api/admin/products');
  }

  saveAdminProduct(body: Partial<AdminProduct>) {
    return body.id
      ? this.http.put<AdminProduct>(`/api/admin/products/${body.id}`, body)
      : this.http.post<AdminProduct>('/api/admin/products', body);
  }

  adminVariants(productId: number) {
    return this.http.get<AdminVariant[]>(`/api/admin/products/${productId}/variants`);
  }

  saveVariant(productId: number, body: Partial<AdminVariant>) {
    return body.id
      ? this.http.put<AdminVariant>(`/api/admin/variants/${body.id}`, body)
      : this.http.post<AdminVariant>(`/api/admin/products/${productId}/variants`, body);
  }

  updateStock(variantId: number, stock: number) {
    return this.http.patch<void>(`/api/admin/variants/${variantId}/stock`, { stock });
  }

  adminOrders(kind: 'dispatch' | 'returns' | 'completed', from?: string | null, to?: string | null) {
    let params: any = {};
    if (kind === 'completed') {
      if (from) params.from = from;
      if (to) params.to = to;
    }
    const options = Object.keys(params).length ? { params } : undefined;
    return this.http.get<AdminOrderFeedItem[]>(`/api/admin/orders/${kind}`, options);
  }

  adminAnalytics() {
    return this.http.get<AdminDashboardStats>('/api/admin/analytics');
  }

  updateOrderStatus(id: number, status: string) {
    return this.http.patch<AdminOrderFeedItem>(`/api/admin/orders/${id}/status`, { status });
  }

  approveReturn(id: number) {
    return this.http.post<AdminOrderFeedItem>(`/api/admin/orders/${id}/returns/approve`, {});
  }

  promos() {
    return this.http.get<AdminPromo[]>('/api/admin/promos');
  }

  savePromo(body: Partial<AdminPromo>) {
    return body.id
      ? this.http.put<AdminPromo>(`/api/admin/promos/${body.id}`, body)
      : this.http.post<AdminPromo>('/api/admin/promos', body);
  }
}
