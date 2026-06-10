import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ApiService } from '../../core/api.service';
import { AdminDashboardStats, AdminOrderFeedItem, AdminProduct, AdminPromo, AdminTopProduct, AdminVariant } from '../../core/models';
import { formatPrice } from '../../shared/format';
import { ToastService } from '../../shared/toast.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="container admin-wrap">
      <div class="admin-layout">
        <aside class="admin-sidebar">
          <div class="admin-sidebar-header">
            <h1 class="page-title">Admin</h1>
            <p class="admin-hint">Manage catalog, orders, returns, and promos.</p>
          </div>
          <div class="admin-tabs">
            @for (tab of tabs; track tab.id) {
              <button type="button" class="filter-btn" [class.active]="activeTab() === tab.id" (click)="activeTab.set(tab.id); refreshTab()">{{ tab.label }}</button>
            }
          </div>
        </aside>

        <section class="admin-main">
          @if (activeTab() === 'dashboard') {
            <section class="dashboard-grid">
              <article class="dashboard-card ui-enhanced">
                <h3>Total orders</h3>
                <strong>{{ dashboardStats()?.totalOrders ?? 0 }}</strong>
                <p class="dashboard-help">Delivered orders analyzed in real time.</p>
              </article>
              <article class="dashboard-card ui-enhanced">
                <h3>Total revenue</h3>
                <strong>{{ money(dashboardStats()?.totalRevenue ?? 0) }}</strong>
                <p class="dashboard-help">Revenue from delivered orders only.</p>
              </article>
              <article class="dashboard-card ui-enhanced">
                <h3>Average order value</h3>
                <strong>{{ money(dashboardStats()?.averageOrderValue ?? 0) }}</strong>
                <p class="dashboard-help">Average across completed orders.</p>
              </article>
            </section>
            <section class="top-products-panel ui-enhanced">
              <h2 class="detail-section-title">Top selling products</h2>
              @if (topProducts().length > 0) {
                <div class="top-product-list">
                  @for (product of topProducts(); track product.productId) {
                    <article class="top-product-item">
                      <div>
                        <strong>{{ product.productName }}</strong>
                        <p>{{ product.totalQuantity }} sold</p>
                      </div>
                      <span>{{ money(product.totalRevenue) }}</span>
                    </article>
                  }
                </div>
              } @else {
                <p class="loading">No sales yet — check back once orders complete.</p>
              }
            </section>
          }

          @if (activeTab() === 'products') {
            <section class="admin-product-form">
              <h2 class="detail-section-title">{{ productForm.id ? 'Edit Product' : 'New Product' }}</h2>
              <div class="form-grid">
                <input [(ngModel)]="productForm.name" placeholder="Name">
                <input [(ngModel)]="productForm.category" placeholder="Category">
                <input [(ngModel)]="productForm.basePrice" type="number" min="0.01" placeholder="Base price">
                <input [(ngModel)]="productForm.imageUrl" placeholder="Image URL">
              </div>
              <textarea [(ngModel)]="productForm.description" rows="3" placeholder="Description"></textarea>
              <label class="chk"><input type="checkbox" [(ngModel)]="productForm.active"> Active</label>
              <button class="btn btn-primary btn-sm" type="button" (click)="saveProduct()">Save Product</button>
              <button class="btn btn-outline btn-sm" type="button" (click)="resetProduct()">Clear</button>
            </section>

            <div class="order-list admin-list">
              @for (product of products(); track product.id) {
                <article class="order-card ui-enhanced">
                  <div class="order-card-head">
                    <div>
                      <strong>{{ product.name }}</strong>
                      <p class="order-meta">{{ product.category }} · {{ money(product.basePrice) }}</p>
                    </div>
                    <span class="status-pill">{{ product.active ? 'ACTIVE' : 'INACTIVE' }}</span>
                  </div>
                  <div class="admin-order-actions">
                    <button class="btn btn-outline btn-sm" type="button" (click)="editProduct(product)">Edit</button>
                    <button class="btn btn-outline btn-sm" type="button" (click)="loadVariants(product.id)">Variants</button>
                  </div>
                  @if (selectedProductId() === product.id) {
                    <div class="variant-panel">
                      <h3 class="detail-section-title">Variants</h3>
                      <div class="form-grid">
                        <input [(ngModel)]="variantForm.size" placeholder="Size">
                        <input [(ngModel)]="variantForm.color" placeholder="Color">
                        <input [(ngModel)]="variantForm.sku" placeholder="SKU">
                        <input [(ngModel)]="variantForm.price" type="number" placeholder="Price">
                        <input [(ngModel)]="variantForm.stock" type="number" placeholder="Stock">
                        <label class="chk"><input type="checkbox" [(ngModel)]="variantForm.active"> Active</label>
                      </div>
                      <button class="btn btn-primary btn-sm" type="button" (click)="saveVariant(product.id)">Save Variant</button>
                      @for (variant of variants(); track variant.id) {
                        <div class="variant-stock-row">
                          <strong>{{ variant.sku }}</strong>
                          <span>{{ variant.size }} / {{ variant.color }}</span>
                          <span>{{ money(variant.price) }}</span>
                          <input class="stock-input" type="number" [ngModel]="variant.stock" (ngModelChange)="variant.stock = $event">
                          <button class="btn btn-outline btn-sm" type="button" (click)="saveStock(variant)">Save Stock</button>
                          <button class="link-btn" type="button" (click)="editVariant(variant)">Edit</button>
                        </div>
                      }
                    </div>
                  }
                </article>
              }
            </div>
          }

          @if (activeTab() === 'dispatch' || activeTab() === 'returns' || activeTab() === 'completed') {
            @if (activeTab() === 'completed') {
              <div class="admin-filter-row" style="display:flex;gap:0.5rem;align-items:center;margin-bottom:1rem;">
                <label style="color:var(--muted);font-size:0.85rem">From <input type="date" [(ngModel)]="completedFrom"></label>
                <label style="color:var(--muted);font-size:0.85rem">To <input type="date" [(ngModel)]="completedTo"></label>
                <button class="btn btn-outline btn-sm" type="button" (click)="loadOrders('completed')">Filter</button>
                <button class="btn btn-outline btn-sm" type="button" (click)="clearCompletedFilter()">Clear</button>
              </div>
            }
            <div class="order-list">
              @for (order of adminOrders(); track order.id) {
                <article class="order-card ui-enhanced">
                  <div class="order-card-head">
                    <div>
                      <strong>Order #{{ order.id }}</strong>
                      <p class="order-meta">{{ order.customerEmail }} · {{ order.itemCount }} items · {{ money(order.total) }}</p>
                    </div>
                    <span class="status-pill">{{ order.status }}</span>
                  </div>
                  @if (order.returnReason) {
                    <p class="rule-hint">Return reason: {{ order.returnReason }}</p>
                  }
                  <div class="admin-order-actions">
                    <select [(ngModel)]="statusDraft[order.id]">
                      <option value="CONFIRMED">Confirmed</option>
                      <option value="PACKED">Packed</option>
                      <option value="SHIPPED">Shipped</option>
                      <option value="DELIVERED">Delivered</option>
                      <option value="RETURNED">Returned</option>
                    </select>
                    <button class="btn btn-primary btn-sm" type="button" (click)="updateStatus(order)">Update Status</button>
                    @if (activeTab() === 'returns') {
                      <button class="btn btn-outline btn-sm" type="button" (click)="approveReturn(order.id)">Approve Return</button>
                    }
                  </div>
                </article>
              } @empty {
                <p class="loading">Nothing in this queue.</p>
              }
            </div>
          }

          @if (activeTab() === 'promos') {
            <section class="admin-product-form">
              <h2 class="detail-section-title">{{ promoForm.id ? 'Edit Promo' : 'New Promo' }}</h2>
              <div class="form-grid">
                <input [(ngModel)]="promoForm.code" placeholder="Code">
                <select [(ngModel)]="promoForm.discountType">
                  <option value="PERCENT">PERCENT</option>
                  <option value="FIXED">FIXED</option>
                </select>
                <input [(ngModel)]="promoForm.discountValue" type="number" placeholder="Discount">
                <input [(ngModel)]="promoForm.minSubtotal" type="number" placeholder="Min subtotal">
                <input [(ngModel)]="promoForm.maxUses" type="number" placeholder="Max uses">
                <label class="chk"><input type="checkbox" [(ngModel)]="promoForm.active"> Active</label>
              </div>
              <button class="btn btn-primary btn-sm" type="button" (click)="savePromo()">Save Promo</button>
              <button class="btn btn-outline btn-sm" type="button" (click)="resetPromo()">Clear</button>
            </section>

            <div class="order-list admin-list">
              @for (promo of promos(); track promo.id) {
                <article class="order-card ui-enhanced">
                  <div class="order-card-head">
                    <div>
                      <strong>{{ promo.code }}</strong>
                      <p class="order-meta">{{ promo.discountType }} · {{ promo.discountValue }} · used {{ promo.usedCount }}</p>
                    </div>
                    <span class="status-pill">{{ promo.active ? 'ACTIVE' : 'INACTIVE' }}</span>
                  </div>
                  <button class="btn btn-outline btn-sm" type="button" (click)="editPromo(promo)">Edit</button>
                </article>
              }
            </div>
          }
        </section>
      </div>
    </div>
  `
})
export class AdminComponent {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  readonly activeTab = signal<'dashboard' | 'products' | 'dispatch' | 'returns' | 'completed' | 'promos'>('dashboard');
  readonly products = signal<AdminProduct[]>([]);
  readonly variants = signal<AdminVariant[]>([]);
  readonly selectedProductId = signal<number | null>(null);
  readonly adminOrders = signal<AdminOrderFeedItem[]>([]);
  readonly promos = signal<AdminPromo[]>([]);
  readonly dashboardStats = signal<AdminDashboardStats | null>(null);
  readonly topProducts = signal<AdminTopProduct[]>([]);
  readonly statusDraft: Record<number, string> = {};
  readonly tabs = [
    { id: 'dashboard' as const, label: 'Dashboard' },
    { id: 'products' as const, label: 'Products' },
    { id: 'dispatch' as const, label: 'Dispatch' },
    { id: 'returns' as const, label: 'Returns' },
    { id: 'completed' as const, label: 'Completed' },
    { id: 'promos' as const, label: 'Promos' }
  ];

  productForm: Partial<AdminProduct> = { active: true, category: 'Suits' };
  variantForm: Partial<AdminVariant> = { active: true };
  promoForm: Partial<AdminPromo> = { active: true, discountType: 'PERCENT', minSubtotal: 0 };
  completedFrom: string | null = null;
  completedTo: string | null = null;

  constructor() {
    this.refreshTab();
  }

  refreshTab() {
    const tab = this.activeTab();
    if (tab === 'dashboard') this.loadDashboard();
    else if (tab === 'products') this.loadProducts();
    else if (tab === 'promos') this.loadPromos();
    else this.loadOrders(tab);
  }

  loadDashboard() {
    this.api.adminAnalytics().subscribe({
      next: data => {
        this.dashboardStats.set(data);
        this.topProducts.set(data.topProducts);
      },
      error: err => {
        console.error('Dashboard load error', err);
        if (err?.status === 401 || err?.status === 403) {
          this.toast.show('Not authorized — please sign in with an admin account', 'error', 'Admin');
        } else {
          const msg = err?.error?.message ? err.error.message : `Unable to load dashboard (${err?.status ?? 'network'})`;
          this.toast.show(msg, 'error', 'Admin');
        }
      }
    });
  }

  loadProducts() {
    this.api.adminProducts().subscribe({ next: data => this.products.set(data) });
  }

  saveProduct() {
    this.api.saveAdminProduct(this.productForm).subscribe({
      next: () => {
        this.resetProduct();
        this.loadProducts();
        this.toast.show('Product saved', 'success', 'Admin');
      },
      error: err => this.toast.show(err.error?.message || 'Product save failed', 'error', 'Admin')
    });
  }

  editProduct(product: AdminProduct) {
    this.productForm = { ...product };
  }

  resetProduct() {
    this.productForm = { active: true, category: 'Suits' };
  }

  loadVariants(productId: number) {
    this.selectedProductId.set(productId);
    this.api.adminVariants(productId).subscribe({ next: data => this.variants.set(data) });
  }

  saveVariant(productId: number) {
    this.api.saveVariant(productId, this.variantForm).subscribe({
      next: () => {
        this.variantForm = { active: true };
        this.loadVariants(productId);
        this.toast.show('Variant saved', 'success', 'Admin');
      },
      error: err => this.toast.show(err.error?.message || 'Variant save failed', 'error', 'Admin')
    });
  }

  editVariant(variant: AdminVariant) {
    this.variantForm = { ...variant };
  }

  saveStock(variant: AdminVariant) {
    this.api.updateStock(variant.id, Number(variant.stock)).subscribe({
      next: () => this.toast.show('Stock updated', 'success', 'Admin'),
      error: err => this.toast.show(err.error?.message || 'Stock update failed', 'error', 'Admin')
    });
  }

  loadOrders(kind: 'dispatch' | 'returns' | 'completed') {
    if (kind === 'completed') {
      this.api.adminOrders(kind, this.completedFrom, this.completedTo).subscribe({
        next: data => {
          this.adminOrders.set(data);
          data.forEach(order => (this.statusDraft[order.id] = order.status));
        }
      });
      return;
    }
    this.api.adminOrders(kind).subscribe({
      next: data => {
        this.adminOrders.set(data);
        data.forEach(order => (this.statusDraft[order.id] = order.status));
      }
    });
  }

  clearCompletedFilter() {
    this.completedFrom = null;
    this.completedTo = null;
    this.loadOrders('completed');
  }

  updateStatus(order: AdminOrderFeedItem) {
    this.api.updateOrderStatus(order.id, this.statusDraft[order.id]).subscribe({
      next: () => {
        this.refreshTab();
        this.toast.show('Order updated', 'success', 'Admin');
      },
      error: err => this.toast.show(err.error?.message || 'Order update failed', 'error', 'Admin')
    });
  }

  approveReturn(id: number) {
    this.api.approveReturn(id).subscribe({
      next: () => {
        this.refreshTab();
        this.toast.show('Return approved', 'success', 'Admin');
      },
      error: err => this.toast.show(err.error?.message || 'Return approval failed', 'error', 'Admin')
    });
  }

  loadPromos() {
    this.api.promos().subscribe({ next: data => this.promos.set(data) });
  }

  savePromo() {
    this.api.savePromo(this.promoForm).subscribe({
      next: () => {
        this.resetPromo();
        this.loadPromos();
        this.toast.show('Promo saved', 'success', 'Admin');
      },
      error: err => this.toast.show(err.error?.message || 'Promo save failed', 'error', 'Admin')
    });
  }

  editPromo(promo: AdminPromo) {
    this.promoForm = { ...promo };
  }

  resetPromo() {
    this.promoForm = { active: true, discountType: 'PERCENT', minSubtotal: 0 };
  }

  money = formatPrice;
}
