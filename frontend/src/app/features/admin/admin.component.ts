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
    <div class="container admin-wrap" style="padding-top: 2.5rem; padding-bottom: 5rem;">
      <div class="admin-layout">
        
        <aside class="admin-sidebar" style="border-right: 1px solid rgba(255,255,255,0.05); padding-right: 1.5rem;">
          <div class="admin-sidebar-header" style="margin-bottom: 2rem;">
            <h1 class="page-title" style="margin: 0 0 0.5rem 0; font-size: 1.75rem; font-weight: 300; display: inline-flex; align-items: center; gap: 0.6rem;">
              <i class="fas fa-sliders-h" style="color: var(--gold, #d4af37); font-size: 1.4rem;"></i> Control Portal
            </h1>
            <p class="admin-hint" style="margin: 0; font-size: 0.9rem; color: var(--muted, #8a99ad); line-height: 1.4;">Manage luxury catalog, live dispatch streams, customer returns, and promotional modules.</p>
          </div>
          
          <div class="admin-tabs" style="display: flex; flex-direction: column; gap: 0.4rem;">
            @for (tab of tabs; track tab.id) {
              <button 
                type="button" 
                class="filter-btn" 
                [class.active]="activeTab() === tab.id" 
                (click)="activeTab.set(tab.id); refreshTab()"
                style="display: inline-flex; align-items: center; gap: 0.75rem; text-align: left; padding: 0.75rem 1rem; border-radius: 4px; font-size: 0.95rem;"
              >
                <i class="fas" [class]="getTabIcon(tab.id)" style="width: 1.25rem; font-size: 0.95rem;"></i>
                {{ tab.label }}
              </button>
            }
          </div>
        </aside>

        <section class="admin-main" style="padding-left: 1rem;">
          
          @if (activeTab() === 'dashboard') {
            <section class="dashboard-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.25rem; margin-bottom: 2.5rem;">
              <article class="dashboard-card ui-enhanced" style="position: relative; overflow: hidden; padding: 1.75rem; background: rgba(255,255,255,0.01); border: 1px solid rgba(255,255,255,0.05); border-radius: 6px;">
                <div style="position: absolute; right: 1.25rem; top: 1.25rem; color: var(--gold, #d4af37); opacity: 0.15; font-size: 2.5rem;"><i class="fas fa-shopping-cart"></i></div>
                <h3 style="margin: 0 0 0.5rem 0; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.05rem; color: var(--muted, #8a99ad); font-weight: normal;">Total orders</h3>
                <strong style="display: block; font-size: 2rem; font-weight: 300; margin-bottom: 0.5rem; color: #fff;">{{ dashboardStats()?.totalOrders ?? 0 }}</strong>
                <p class="dashboard-help" style="margin: 0; font-size: 0.8rem; color: rgba(255,255,255,0.4);">Delivered orders analyzed in real time.</p>
              </article>
              
              <article class="dashboard-card ui-enhanced" style="position: relative; overflow: hidden; padding: 1.75rem; background: rgba(255,255,255,0.01); border: 1px solid rgba(255,255,255,0.05); border-radius: 6px;">
                <div style="position: absolute; right: 1.25rem; top: 1.25rem; color: var(--gold, #d4af37); opacity: 0.15; font-size: 2.5rem;"><i class="fas fa-coins"></i></div>
                <h3 style="margin: 0 0 0.5rem 0; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.05rem; color: var(--muted, #8a99ad); font-weight: normal;">Total revenue</h3>
                <strong style="display: block; font-size: 2rem; font-weight: 300; margin-bottom: 0.5rem; color: var(--gold, #d4af37);">{{ money(dashboardStats()?.totalRevenue ?? 0) }}</strong>
                <p class="dashboard-help" style="margin: 0; font-size: 0.8rem; color: rgba(255,255,255,0.4);">Gross earnings from completed orders.</p>
              </article>
              
              <article class="dashboard-card ui-enhanced" style="position: relative; overflow: hidden; padding: 1.75rem; background: rgba(255,255,255,0.01); border: 1px solid rgba(255,255,255,0.05); border-radius: 6px;">
                <div style="position: absolute; right: 1.25rem; top: 1.25rem; color: var(--gold, #d4af37); opacity: 0.15; font-size: 2.5rem;"><i class="fas fa-chart-line"></i></div>
                <h3 style="margin: 0 0 0.5rem 0; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.05rem; color: var(--muted, #8a99ad); font-weight: normal;">Average order value</h3>
                <strong style="display: block; font-size: 2rem; font-weight: 300; margin-bottom: 0.5rem; color: #fff;">{{ money(dashboardStats()?.averageOrderValue ?? 0) }}</strong>
                <p class="dashboard-help" style="margin: 0; font-size: 0.8rem; color: rgba(255,255,255,0.4);">Average weight across completions.</p>
              </article>
            </section>
            
            <section class="top-products-panel ui-enhanced" style="background: rgba(255,255,255,0.01); border: 1px solid rgba(255,255,255,0.04); padding: 1.75rem; border-radius: 6px;">
              <h2 class="detail-section-title" style="font-size: 1.2rem; font-weight: 400; margin: 0 0 1.25rem 0; display: flex; align-items: center; gap: 0.5rem;">
                <i class="fas fa-trophy" style="color: var(--gold, #d4af37); font-size: 1rem;"></i> Top Selling Garments
              </h2>
              @if (topProducts().length > 0) {
                <div class="top-product-list" style="display: flex; flex-direction: column; gap: 1rem;">
                  @for (product of topProducts(); track product.productId) {
                    <article class="top-product-item" style="display: flex; justify-content: space-between; align-items: center; padding-bottom: 0.75rem; border-bottom: 1px solid rgba(255,255,255,0.03);">
                      <div>
                        <strong style="font-size: 0.95rem; color: #fff; font-weight: 400;">{{ product.productName }}</strong>
                        <p style="margin: 0.2rem 0 0 0; font-size: 0.85rem; color: var(--muted, #8a99ad);"><i class="fas fa-xs fa-tag"></i> {{ product.totalQuantity }} allocations closed</p>
                      </div>
                      <span style="font-size: 1.05rem; font-weight: 500; color: var(--gold, #d4af37);">{{ money(product.totalRevenue) }}</span>
                    </article>
                  }
                </div>
              } @else {
                <div style="text-align: center; padding: 2rem; border: 1px dashed rgba(255,255,255,0.05);">
                  <p class="loading" style="margin: 0; color: var(--muted, #8a99ad); font-size: 0.95rem;"><i class="far fa-chart-bar" style="margin-right: 0.4rem;"></i> No sales recorded yet. Data populates upon order completion.</p>
                </div>
              }
            </section>
          }

          @if (activeTab() === 'products') {
            <section class="admin-product-form" style="background: rgba(255,255,255,0.01); border: 1px solid rgba(255,255,255,0.05); padding: 1.5rem; border-radius: 6px; margin-bottom: 2rem;">
              <h2 class="detail-section-title" style="font-size: 1.2rem; font-weight: 400; margin-top: 0; margin-bottom: 1.25rem; display: flex; align-items: center; gap: 0.5rem;">
                <i class="fas" [class.fa-plus-circle]="!productForm.id" [class.fa-edit]="productForm.id" style="color: var(--gold, #d4af37);"></i>
                {{ productForm.id ? 'Modify Garment Specifications' : 'Register New Garment Profile' }}
              </h2>
              <div class="form-grid" style="margin-bottom: 1rem;">
                <div style="position: relative; display: flex; align-items: center;">
                  <i class="fas fa-font" style="position: absolute; left: 1rem; color: var(--muted); opacity: 0.5; font-size: 0.85rem;"></i>
                  <input [(ngModel)]="productForm.name" placeholder="Garment Name" style="padding-left: 2.5rem !important;">
                </div>
                <div style="position: relative; display: flex; align-items: center;">
                  <i class="fas fa-folder" style="position: absolute; left: 1rem; color: var(--muted); opacity: 0.5; font-size: 0.85rem;"></i>
                  <input [(ngModel)]="productForm.category" placeholder="Collection Category" style="padding-left: 2.5rem !important;">
                </div>
                <div style="position: relative; display: flex; align-items: center;">
                  <i class="fas fa-coins" style="position: absolute; left: 1rem; color: var(--muted); opacity: 0.5; font-size: 0.85rem;"></i>
                  <input [(ngModel)]="productForm.basePrice" type="number" min="0.01" placeholder="Base Price (INR)" style="padding-left: 2.5rem !important;">
                </div>
                <div style="position: relative; display: flex; align-items: center;">
                  <i class="fas fa-link" style="position: absolute; left: 1rem; color: var(--muted); opacity: 0.5; font-size: 0.85rem;"></i>
                  <input [(ngModel)]="productForm.imageUrl" placeholder="Secure Image Asset URL" style="padding-left: 2.5rem !important;">
                </div>
              </div>
              <textarea [(ngModel)]="productForm.description" rows="3" placeholder="Enter fine tailoring descriptions, fabric metrics, and cut specifics..." style="margin-bottom: 1rem;"></textarea>
              
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
                <label class="chk" style="display: inline-flex; align-items: center; gap: 0.5rem; cursor: pointer; color: #fff; font-size: 0.95rem;">
                  <input type="checkbox" [(ngModel)]="productForm.active" style="margin: 0;"> Publish visibility to storefront
                </label>
              </div>
              <div style="display: flex; gap: 0.75rem;">
                <button class="btn btn-primary btn-sm" type="button" (click)="saveProduct()" style="display: inline-flex; align-items: center; gap: 0.4rem; height: 2.5rem; padding: 0 1.25rem;">
                  <i class="fas fa-check"></i> Commit Changes
                </button>
                <button class="btn btn-outline btn-sm" type="button" (click)="resetProduct()" style="display: inline-flex; align-items: center; gap: 0.4rem; height: 2.5rem; padding: 0 1rem;">
                  <i class="fas fa-ban"></i> Reset
                </button>
              </div>
            </section>

            <div class="order-list admin-list" style="display: flex; flex-direction: column; gap: 1rem;">
              @for (product of products(); track product.id) {
                <article class="order-card ui-enhanced" style="padding: 1.5rem; background: rgba(255,255,255,0.01); border: 1px solid rgba(255,255,255,0.04); border-radius: 6px;">
                  <div class="order-card-head" style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.25rem;">
                    <div>
                      <strong style="font-size: 1.1rem; color: #fff; font-weight: 400;">{{ product.name }}</strong>
                      <p class="order-meta" style="margin: 0.3rem 0 0 0; font-size: 0.85rem; color: var(--muted, #8a99ad);">
                        <i class="far fa-folder" style="margin-right: 0.2rem;"></i> {{ product.category }} &middot; <span style="color: var(--gold, #d4af37);">{{ money(product.basePrice) }}</span>
                      </p>
                    </div>
                    <span 
                      class="status-pill"
                      [style.background]="product.active ? 'rgba(46,204,113,0.1)' : 'rgba(255,107,107,0.1)'"
                      [style.color]="product.active ? '#2ecc71' : '#ff6b6b'"
                      style="font-size: 0.75rem; letter-spacing: 0.05rem; padding: 0.25rem 0.6rem; border-radius: 4px; font-weight: 600;"
                    >
                      {{ product.active ? 'LIVE IN CATALOG' : 'HIDDEN' }}
                    </span>
                  </div>
                  <div class="admin-order-actions" style="display: flex; gap: 0.5rem; border-bottom: 1px solid rgba(255,255,255,0.02); padding-bottom: 1rem; margin-bottom: 1rem;">
                    <button class="btn btn-outline btn-sm" type="button" (click)="editProduct(product)" style="display: inline-flex; align-items: center; gap: 0.35rem; height: 2.25rem;">
                      <i class="fas fa-edit"></i> Edit Spec
                    </button>
                    <button class="btn btn-outline btn-sm" type="button" (click)="loadVariants(product.id)" style="display: inline-flex; align-items: center; gap: 0.35rem; height: 2.25rem;">
                      <i class="fas fa-cubes"></i> Inventory Sub-variants Matrix
                    </button>
                  </div>
                  
                  @if (selectedProductId() === product.id) {
                    <div class="variant-panel" style="background: rgba(0,0,0,0.15); border: 1px solid rgba(255,255,255,0.03); padding: 1.25rem; border-radius: 4px; margin-top: 1rem;">
                      <h3 class="detail-section-title" style="font-size: 1rem; font-weight: 400; margin-top: 0; margin-bottom: 1rem; color: #fff; display: flex; align-items: center; gap: 0.4rem;">
                        <i class="fas fa-sliders-h" style="color: var(--gold, #d4af37); font-size: 0.9rem;"></i> Size / Color Dynamic Attributes
                      </h3>
                      <div class="form-grid" style="margin-bottom: 1rem; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));">
                        <input [(ngModel)]="variantForm.size" placeholder="Size Tag">
                        <input [(ngModel)]="variantForm.color" placeholder="Colorway Name">
                        <input [(ngModel)]="variantForm.sku" placeholder="Unique SKU Code">
                        <input [(ngModel)]="variantForm.price" type="number" placeholder="Variant Price Override">
                        <input [(ngModel)]="variantForm.stock" type="number" placeholder="Stock Units Asset">
                        <label class="chk" style="display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.85rem; color: var(--muted); cursor: pointer;">
                          <input type="checkbox" [(ngModel)]="variantForm.active"> Variant Live
                        </label>
                      </div>
                      <button class="btn btn-primary btn-sm" type="button" (click)="saveVariant(product.id)" style="display: inline-flex; align-items: center; gap: 0.35rem; height: 2.25rem; margin-bottom: 1.25rem; font-size: 0.85rem;">
                        <i class="fas fa-plus"></i> Append Stock Variant
                      </button>
                      
                      <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                        @for (variant of variants(); track variant.id) {
                          <div class="variant-stock-row" style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; background: rgba(255,255,255,0.01); padding: 0.6rem 1rem; border-radius: 4px; border: 1px solid rgba(255,255,255,0.02); gap: 1rem;">
                            <span style="font-family: monospace; font-size: 0.85rem; color: var(--gold, #d4af37); font-weight: bold;"><i class="fas fa-barcode"></i> {{ variant.sku }}</span>
                            <span style="font-size: 0.9rem; color: #fff;">{{ variant.size }} / {{ variant.color }}</span>
                            <span style="font-size: 0.9rem; color: var(--muted);">{{ money(variant.price) }}</span>
                            
                            <div style="display: flex; align-items: center; gap: 0.5rem; margin-left: auto;">
                              <div style="position: relative; display: flex; align-items: center; width: 80px;">
                                <input class="stock-input" type="number" [ngModel]="variant.stock" (ngModelChange)="variant.stock = $event" style="margin: 0 !important; height: 2rem; text-align: center; padding: 0 0.5rem !important;">
                              </div>
                              <button class="btn btn-outline btn-sm" type="button" (click)="saveStock(variant)" style="height: 2rem; padding: 0 0.75rem; font-size: 0.8rem; display: inline-flex; align-items: center; gap: 0.3rem;">
                                <i class="fas fa-save"></i> Sync Units
                              </button>
                              <button class="link-btn" type="button" (click)="editVariant(variant)" style="color: var(--muted); background: none; border: none; cursor: pointer; font-size: 0.85rem; padding: 0 0.5rem;"><i class="fas fa-pencil-alt"></i></button>
                            </div>
                          </div>
                        }
                      </div>
                    </div>
                  }
                </article>
              }
            </div>
          }

          @if (activeTab() === 'dispatch' || activeTab() === 'returns' || activeTab() === 'completed') {
            @if (activeTab() === 'completed') {
              <div class="admin-filter-row" style="display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; background: rgba(255,255,255,0.01); border: 1px solid rgba(255,255,255,0.04); padding: 1rem; border-radius: 4px; margin-bottom: 1.5rem;">
                <label style="color: var(--muted, #8a99ad); font-size: 0.85rem; display: inline-flex; align-items: center; gap: 0.4rem;">
                  <i class="far fa-calendar-alt"></i> From 
                  <input type="date" [(ngModel)]="completedFrom" style="margin: 0 !important; height: 2.25rem; background: #060911;">
                </label>
                <label style="color: var(--muted, #8a99ad); font-size: 0.85rem; display: inline-flex; align-items: center; gap: 0.4rem;">
                  <i class="far fa-calendar-check"></i> To 
                  <input type="date" [(ngModel)]="completedTo" style="margin: 0 !important; height: 2.25rem; background: #060911;">
                </label>
                <button class="btn btn-outline btn-sm" type="button" (click)="loadOrders('completed')" style="display: inline-flex; align-items: center; gap: 0.3rem; height: 2.25rem;">
                  <i class="fas fa-filter"></i> Apply Filter
                </button>
                <button class="btn btn-outline btn-sm" type="button" (click)="clearCompletedFilter()" style="display: inline-flex; align-items: center; gap: 0.3rem; height: 2.25rem;">
                  <i class="fas fa-eraser"></i> Clear
                </button>
              </div>
            }
            
            <div class="order-list" style="display: flex; flex-direction: column; gap: 1rem;">
              @for (order of adminOrders(); track order.id) {
                <article class="order-card ui-enhanced" style="padding: 1.5rem; background: rgba(255,255,255,0.01); border: 1px solid rgba(255,255,255,0.04); border-radius: 6px;">
                  <div class="order-card-head" style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
                    <div>
                      <strong style="font-size: 1.05rem; color: #fff; font-weight: 500;">Invoice Tracking #{{ order.id }}</strong>
                      <p class="order-meta" style="margin: 0.3rem 0 0 0; font-size: 0.85rem; color: var(--muted, #8a99ad); display: flex; align-items: center; flex-wrap: wrap; gap: 0.6rem;">
                        <span><i class="far fa-envelope"></i> {{ order.customerEmail }}</span> &bull; 
                        <span><i class="fas fa-layer-group"></i> {{ order.itemCount }} items</span> &bull; 
                        <span style="color: var(--gold, #d4af37); font-weight: 500;"><i class="fas fa-receipt"></i> {{ money(order.total) }}</span>
                      </p>
                    </div>
                    <span 
                      class="status-pill"
                      [style.background]="getPipelineBadgeStyle(order.status).bg"
                      [style.color]="getPipelineBadgeStyle(order.status).color"
                      style="font-size: 0.75rem; letter-spacing: 0.05rem; padding: 0.25rem 0.6rem; border-radius: 4px; font-weight: 600;"
                    >
                      {{ order.status }}
                    </span>
                  </div>
                  
                  @if (order.returnReason) {
                    <p class="rule-hint" style="margin: 0 0 1rem 0; padding: 0.75rem; background: rgba(255,107,107,0.05); border-left: 2px solid #ff6b6b; font-size: 0.85rem; color: rgba(255,255,255,0.85); display: flex; align-items: center; gap: 0.4rem;">
                      <i class="fas fa-exclamation-triangle" style="color: #ff6b6b;"></i> <strong>Return reason statement:</strong> {{ order.returnReason }}
                    </p>
                  }
                  
                  <div class="admin-order-actions" style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem;">
                    <div style="position: relative; display: flex; align-items: center; min-width: 160px;">
                      <i class="fas fa-truck-loading" style="position: absolute; left: 1rem; color: var(--gold, #d4af37); pointer-events: none; opacity: 0.7; font-size: 0.85rem; z-index: 2;"></i>
                      <select [(ngModel)]="statusDraft[order.id]" style="margin: 0 !important; height: 2.5rem; padding-left: 2.5rem !important; appearance: none; -webkit-appearance: none; background-position: right 1rem center; width: 100%;">
                        <option value="CONFIRMED">Confirmed Placement</option>
                        <option value="PACKED">Garment Packed</option>
                        <option value="SHIPPED">Handed to Courier</option>
                        <option value="DELIVERED">Delivered to Client</option>
                        <option value="RETURNED">Return Log Closed</option>
                      </select>
                      <i class="fas fa-chevron-down" style="position: absolute; right: 1rem; color: var(--muted, #8a99ad); opacity: 0.5; pointer-events: none; font-size: 0.8rem;"></i>
                    </div>
                    <button class="btn btn-primary btn-sm" type="button" (click)="updateStatus(order)" style="display: inline-flex; align-items: center; gap: 0.35rem; height: 2.5rem; padding: 0 1.25rem;">
                      <i class="fas fa-sync-alt"></i> Update Step
                    </button>
                    @if (activeTab() === 'returns') {
                      <button class="btn btn-outline btn-sm" type="button" (click)="approveReturn(order.id)" style="display: inline-flex; align-items: center; gap: 0.35rem; height: 2.5rem; color: #ff6b6b; border-color: rgba(255,107,107,0.3); background: rgba(255,107,107,0.02);">
                        <i class="fas fa-check-double"></i> Authorize Ledger Refund
                      </button>
                    }
                  </div>
                </article>
              } @empty {
                <div style="text-align: center; padding: 4rem 2rem; border: 1px dashed rgba(255,255,255,0.05); border-radius: 6px;">
                  <i class="fas fa-inbox" style="font-size: 2rem; color: var(--muted); opacity: 0.3; margin-bottom: 0.75rem; display: block;"></i>
                  <p class="loading" style="margin: 0; color: var(--muted, #8a99ad); font-size: 0.95rem;">Queue is empty. No actionable invoices match this layout category.</p>
                </div>
              }
            </div>
          }

          @if (activeTab() === 'promos') {
            <section class="admin-product-form" style="background: rgba(255,255,255,0.01); border: 1px solid rgba(255,255,255,0.05); padding: 1.5rem; border-radius: 6px; margin-bottom: 2rem;">
              <h2 class="detail-section-title" style="font-size: 1.2rem; font-weight: 400; margin-top: 0; margin-bottom: 1.25rem; display: flex; align-items: center; gap: 0.5rem;">
                <i class="fas" [class.fa-plus-circle]="!promoForm.id" [class.fa-edit]="promoForm.id" style="color: var(--gold, #d4af37);"></i>
                {{ promoForm.id ? 'Modify Campaign Framework' : 'Forge Campaign Promotional Code' }}
              </h2>
              <div class="form-grid" style="margin-bottom: 1.25rem;">
                <div style="position: relative; display: flex; align-items: center;">
                  <i class="fas fa-ticket-alt" style="position: absolute; left: 1rem; color: var(--muted); opacity: 0.5; font-size: 0.85rem;"></i>
                  <input [(ngModel)]="promoForm.code" placeholder="PROMOCODE" style="padding-left: 2.5rem !important; text-transform: uppercase;">
                </div>
                <div style="position: relative; display: flex; align-items: center;">
                  <i class="fas fa-percent" style="position: absolute; left: 1rem; color: var(--muted); opacity: 0.5; font-size: 0.85rem; z-index: 2;"></i>
                  <select [(ngModel)]="promoForm.discountType" style="margin: 0 !important; height: 3rem; padding-left: 2.5rem !important; appearance: none; -webkit-appearance: none; background-position: right 1rem center; width: 100%;">
                    <option value="PERCENT">PERCENT RATE (%)</option>
                    <option value="FIXED">FIXED AMOUNT (INR)</option>
                  </select>
                  <i class="fas fa-chevron-down" style="position: absolute; right: 1rem; color: var(--muted, #8a99ad); opacity: 0.5; pointer-events: none; font-size: 0.8rem;"></i>
                </div>
                <div style="position: relative; display: flex; align-items: center;">
                  <i class="fas fa-cut" style="position: absolute; left: 1rem; color: var(--muted); opacity: 0.5; font-size: 0.85rem;"></i>
                  <input [(ngModel)]="promoForm.discountValue" type="number" placeholder="Discount Value" style="padding-left: 2.5rem !important;">
                </div>
                <div style="position: relative; display: flex; align-items: center;">
                  <i class="fas fa-shopping-basket" style="position: absolute; left: 1rem; color: var(--muted); opacity: 0.5; font-size: 0.85rem;"></i>
                  <input [(ngModel)]="promoForm.minSubtotal" type="number" placeholder="Min Basket Value" style="padding-left: 2.5rem !important;">
                </div>
                <div style="position: relative; display: flex; align-items: center;">
                  <i class="fas fa-users" style="position: absolute; left: 1rem; color: var(--muted); opacity: 0.5; font-size: 0.85rem;"></i>
                  <input [(ngModel)]="promoForm.maxUses" type="number" placeholder="Maximum Uses Cap" style="padding-left: 2.5rem !important;">
                </div>
                <label class="chk" style="display: inline-flex; align-items: center; gap: 0.4rem; cursor: pointer; color: #fff; font-size: 0.9rem;">
                  <input type="checkbox" [(ngModel)]="promoForm.active"> Voucher Active
                </label>
              </div>
              <div style="display: flex; gap: 0.75rem;">
                <button class="btn btn-primary btn-sm" type="button" (click)="savePromo()" style="display: inline-flex; align-items: center; gap: 0.4rem; height: 2.5rem; padding: 0 1.25rem;">
                  <i class="fas fa-check"></i> Commit Voucher Rule
                </button>
                <button class="btn btn-outline btn-sm" type="button" (click)="resetPromo()" style="display: inline-flex; align-items: center; gap: 0.4rem; height: 2.5rem; padding: 0 1rem;">
                  <i class="fas fa-ban"></i> Reset
                </button>
              </div>
            </section>

            <div class="order-list admin-list" style="display: flex; flex-direction: column; gap: 1rem;">
              @for (promo of promos(); track promo.id) {
                <article class="order-card ui-enhanced" style="padding: 1.5rem; background: rgba(255,255,255,0.01); border: 1px solid rgba(255,255,255,0.04); border-radius: 6px;">
                  <div class="order-card-head" style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
                    <div>
                      <strong style="font-size: 1.1rem; color: #fff; font-family: monospace; letter-spacing: 0.05rem;"><i class="fas fa-ticket-alt" style="color: var(--gold, #d4af37); font-size: 0.9rem; margin-right: 0.3rem;"></i> {{ promo.code }}</strong>
                      <p class="order-meta" style="margin: 0.3rem 0 0 0; font-size: 0.85rem; color: var(--muted, #8a99ad); display: flex; align-items: center; gap: 0.6rem;">
                        <span>Type: <strong>{{ promo.discountType }}</strong></span> &bull; 
                        <span>Deduction: <strong>{{ promo.discountValue }}</strong></span> &bull; 
                        <span>Redemptions: <strong style="color: #fff;">{{ promo.usedCount }}</strong> used</span>
                      </p>
                    </div>
                    <span 
                      class="status-pill"
                      [style.background]="promo.active ? 'rgba(46,204,113,0.1)' : 'rgba(255,107,107,0.1)'"
                      [style.color]="promo.active ? '#2ecc71' : '#ff6b6b'"
                      style="font-size: 0.75rem; letter-spacing: 0.05rem; padding: 0.25rem 0.6rem; border-radius: 4px; font-weight: 600;"
                    >
                      {{ promo.active ? 'CAMPAIGN OPEN' : 'PAUSED' }}
                    </span>
                  </div>
                  <button class="btn btn-outline btn-sm" type="button" (click)="editPromo(promo)" style="display: inline-flex; align-items: center; gap: 0.35rem; height: 2.25rem;">
                    <i class="fas fa-edit"></i> Edit Campaign parameters
                  </button>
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

  // Dynamic Class Resolver for Sidebar Component Tabs
  getTabIcon(id: string): string {
    switch (id) {
      case 'dashboard': return 'fa-chart-pie';
      case 'products': return 'fa-tshirt';
      case 'dispatch': return 'fa-shipping-fast';
      case 'returns': return 'fa-exchange-alt';
      case 'completed': return 'fa-check-double';
      case 'promos': return 'fa-ticket-alt';
      default: return 'fa-folder';
    }
  }

  // Dynamic Color Palette Evaluator for Pipeline Status Pills
  getPipelineBadgeStyle(status: string): { bg: string; color: string } {
    switch (status?.toUpperCase()) {
      case 'DELIVERED':
      case 'CONFIRMED': 
        return { bg: 'rgba(46,204,113,0.1)', color: '#2ecc71' };
      case 'PACKED':
      case 'SHIPPED': 
        return { bg: 'rgba(212,175,55,0.1)', color: 'var(--gold, #d4af37)' };
      case 'RETURNED': 
        return { bg: 'rgba(255,107,107,0.1)', color: '#ff6b6b' };
      default: 
        return { bg: 'rgba(255,255,255,0.04)', color: 'var(--muted, #8a99ad)' };
    }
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