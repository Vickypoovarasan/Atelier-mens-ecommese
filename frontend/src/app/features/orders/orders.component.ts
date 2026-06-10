import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ApiService } from '../../core/api.service';
import { OrderDetail, OrderSummary } from '../../core/models';
import { formatPrice } from '../../shared/format';
import { ToastService } from '../../shared/toast.service';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [DatePipe, FormsModule],
  template: `
    <div class="container" style="padding-top: 2rem; padding-bottom: 4rem;">
      <h1 class="page-title" style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 2rem;">
        <i class="fas fa-boxes" style="color: var(--gold, #d4af37); font-size: 1.75rem;"></i> Orders
      </h1>
      
      <div class="order-list" style="display: flex; flex-direction: column; gap: 1.5rem;">
        @for (order of orders(); track order.id) {
          <article class="order-card ui-enhanced" style="padding: 1.5rem !important;">
            <div class="order-card-head" style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
              <div>
                <strong style="font-size: 1.1rem; display: inline-flex; align-items: center; gap: 0.5rem;">
                  <i class="fas fa-hashtag" style="font-size: 0.85rem; color: var(--muted, #8a99ad);"></i>{{ order.id }}
                </strong>
                <p class="order-meta" style="margin: 0.25rem 0 0 0; color: var(--muted, #8a99ad); font-size: 0.9rem; display: flex; align-items: center; gap: 0.5rem;">
                  <i class="far fa-calendar-alt"></i> {{ order.orderDate | date:'medium' }} 
                  <span>•</span> 
                  <i class="fas fa-cubes"></i> {{ order.itemCount }} items
                </p>
              </div>
              <span class="status-pill" style="display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.35rem 0.75rem; border-radius: 4px; font-size: 0.8rem; font-weight: 600;">
                <i class="fas fa-circle" style="font-size: 0.5rem;"></i> {{ order.status }}
              </span>
            </div>
            
            <div style="margin-bottom: 1rem; display: flex; flex-direction: column; gap: 0.25rem;">
              <p class="order-meta" style="margin: 0; color: var(--muted, #8a99ad); font-size: 0.9rem; display: flex; align-items: center; gap: 0.5rem;">
                <i class="fas fa-credit-card"></i> Payment: <strong>{{ order.paymentStatus }}</strong>
              </p>
              <p class="order-meta" style="margin: 0; color: var(--muted, #8a99ad); font-size: 0.9rem; display: flex; align-items: center; gap: 0.5rem;">
                <i class="fas fa-truck"></i> Expected: <strong>{{ order.expectedDeliveryDate }}</strong>
              </p>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 1rem;">
              <p class="price" style="margin: 0; font-size: 1.25rem; font-weight: 600; color: var(--gold, #d4af37);">{{ money(order.total) }}</p>
              <button type="button" class="btn btn-outline btn-sm" (click)="open(order.id)" style="display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.4rem 0.85rem; font-size: 0.85rem; height: auto;">
                <i class="fas fa-eye"></i> View Details
              </button>
            </div>
          </article>
        } @empty {
          <div style="text-align: center; padding: 4rem 2rem; border: 1px dashed rgba(255,255,255,0.1); border-radius: 8px;">
            <i class="fas fa-folder-open" style="font-size: 2.5rem; color: var(--muted, #8a99ad); opacity: 0.4; margin-bottom: 1rem; display: block;"></i>
            <p class="loading" style="margin: 0; color: var(--muted, #8a99ad);">No orders placed yet.</p>
          </div>
        }
      </div>

      @if (selected()) {
        <section class="order-card detail-modal" style="margin-top: 2.5rem; padding: 2rem !important; border-top: 2px solid var(--gold, #d4af37);">
          <div class="order-card-head" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 1rem;">
            <h2 class="detail-section-title" style="margin: 0; display: inline-flex; align-items: center; gap: 0.5rem; font-size: 1.35rem;">
              <i class="fas fa-receipt" style="color: var(--gold, #d4af37);"></i> Order Details #{{ selected()!.id }}
            </h2>
            <button type="button" class="link-btn" (click)="selected.set(null)" style="display: inline-flex; align-items: center; gap: 0.35rem; color: var(--muted, #8a99ad); background: none; border: none; cursor: pointer;">
              <i class="fas fa-times"></i> Close
            </button>
          </div>
          
          <ol class="tracking-stepper" style="margin-bottom: 2.5rem; padding: 0; list-style: none;">
            @for (step of selected()!.trackingSteps; track step.code) {
              <li class="tracking-step" [class.done]="step.completed" [class.active]="step.active">
                <span class="dot">
                  @if (step.completed) { <i class="fas fa-check" style="font-size: 0.65rem; color: #fff;"></i> }
                </span>
                <span class="label">{{ step.label }}</span>
              </li>
            }
          </ol>
          
          <div style="overflow-x: auto; margin-bottom: 2rem;">
            <table class="cart-table" style="width: 100%; border-collapse: collapse;">
              <thead>
                <tr style="border-bottom: 1px solid rgba(255,255,255,0.08);">
                  <th style="text-align: left; padding-bottom: 0.75rem;"><i class="fas fa-shopping-bag" style="margin-right: 0.35rem;"></i>Item</th>
                  <th style="text-align: left; padding-bottom: 0.75rem;"><i class="fas fa-sliders-h" style="margin-right: 0.35rem;"></i>Variant</th>
                  <th style="text-align: center; padding-bottom: 0.75rem;"><i class="fas fa-calculator" style="margin-right: 0.35rem;"></i>Qty</th>
                  <th style="text-align: right; padding-bottom: 0.75rem;"><i class="fas fa-tags" style="margin-right: 0.35rem;"></i>Line Total</th>
                </tr>
              </thead>
              <tbody>
                @for (item of selected()!.items; track item.id) {
                  <tr style="border-bottom: 1px solid rgba(255,255,255,0.04);">
                    <td style="padding: 1rem 0; font-weight: 500;">{{ item.productName }}</td>
                    <td style="padding: 1rem 0; color: var(--muted, #8a99ad);">{{ item.size }} / {{ item.color }}</td>
                    <td style="padding: 1rem 0; text-align: center;">{{ item.quantity }}</td>
                    <td style="padding: 1rem 0; text-align: right; font-weight: 600; color: var(--gold, #d4af37);">{{ money(item.lineTotal) }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          
          <div style="display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 2rem; background: rgba(255,255,255,0.02); padding: 1rem; border-radius: 4px;">
            <p class="rule-hint" style="margin: 0; font-size: 0.85rem; color: var(--muted, #8a99ad); display: flex; align-items: center; gap: 0.4rem;">
              <i class="fas fa-info-circle" style="color: #4a90e2;"></i> {{ selected()!.cancelMessage }}
            </p>
            <p class="rule-hint" style="margin: 0; font-size: 0.85rem; color: var(--muted, #8a99ad); display: flex; align-items: center; gap: 0.4rem;">
              <i class="fas fa-info-circle" style="color: #4a90e2;"></i> {{ selected()!.returnMessage }}
            </p>
          </div>
          
          <div class="order-actions" style="display: flex; flex-direction: column; gap: 1rem; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 1.5rem;">
            <div style="display: flex; gap: 1rem; align-items: center; width: 100%;">
              <button class="btn btn-outline" type="button" [disabled]="!selected()!.canCancel" (click)="cancel()" style="display: inline-flex; align-items: center; gap: 0.5rem; white-space: nowrap; height: 3rem;">
                <i class="fas fa-ban"></i> Cancel Order
              </button>
              
              <span style="color: var(--muted, #8a99ad); opacity: 0.3;">|</span>
              
              <div style="position: relative; display: flex; align-items: center; flex-grow: 1;">
                <i class="fas fa-comment-alt" style="position: absolute; left: 1rem; color: var(--muted, #8a99ad); opacity: 0.6; pointer-events: none; z-index: 2;"></i>
                <textarea 
                  rows="1" 
                  [(ngModel)]="returnReason" 
                  placeholder="Reason for item return..." 
                  style="margin-bottom: 0 !important; width: 100% !important; padding-left: 2.75rem !important; padding-top: 0.8rem; height: 3rem; resize: none; overflow: hidden;"
                ></textarea>
              </div>
              
              <button class="btn btn-outline" type="button" [disabled]="!selected()!.canReturn" (click)="requestReturn()" style="display: inline-flex; align-items: center; gap: 0.5rem; white-space: nowrap; height: 3rem;">
                <i class="fas fa-undo-alt"></i> Request Return
              </button>
            </div>
          </div>
        </section>
      }
    </div>
  `
})
export class OrdersComponent {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  readonly orders = signal<OrderSummary[]>([]);
  readonly selected = signal<OrderDetail | null>(null);
  returnReason = '';

  constructor() {
    this.load();
  }

  load() {
    this.api.orders().subscribe({ next: data => this.orders.set(data) });
  }

  open(id: number) {
    this.api.order(id).subscribe({ next: data => this.selected.set(data) });
  }

  cancel() {
    const order = this.selected();
    if (!order) return;
    this.api.cancelOrder(order.id).subscribe({
      next: data => {
        this.selected.set(data);
        this.load();
        this.toast.show('Order cancelled', 'success', 'Orders');
      },
      error: err => this.toast.show(err.error?.message || 'Cancel failed', 'error', 'Orders')
    });
  }

  requestReturn() {
    const order = this.selected();
    if (!order || !this.returnReason.trim()) return;
    this.api.returnOrder(order.id, this.returnReason.trim()).subscribe({
      next: data => {
        this.selected.set(data);
        this.load();
        this.toast.show('Return requested', 'success', 'Orders');
      },
      error: err => this.toast.show(err.error?.message || 'Return failed', 'error', 'Orders')
    });
  }

  money = formatPrice;
}