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
    <div class="container">
      <h1 class="page-title">Orders</h1>
      <div class="order-list">
        @for (order of orders(); track order.id) {
          <article class="order-card ui-enhanced">
            <div class="order-card-head">
              <div>
                <strong>Order #{{ order.id }}</strong>
                <p class="order-meta">{{ order.itemCount }} items · {{ order.orderDate | date:'medium' }}</p>
              </div>
              <span class="status-pill">{{ order.status }}</span>
            </div>
            <p class="order-meta">Payment: {{ order.paymentStatus }} · Expected: {{ order.expectedDeliveryDate }}</p>
            <p class="price">{{ money(order.total) }}</p>
            <button type="button" class="btn btn-outline btn-sm" (click)="open(order.id)">View Details</button>
          </article>
        } @empty {
          <p class="loading">No orders yet.</p>
        }
      </div>

      @if (selected()) {
        <section class="order-card detail-modal">
          <div class="order-card-head">
            <h2 class="detail-section-title">Order #{{ selected()!.id }}</h2>
            <button type="button" class="link-btn" (click)="selected.set(null)">Close</button>
          </div>
          <ol class="tracking-stepper">
            @for (step of selected()!.trackingSteps; track step.code) {
              <li class="tracking-step" [class.done]="step.completed" [class.active]="step.active">
                <span class="dot"></span><span class="label">{{ step.label }}</span>
              </li>
            }
          </ol>
          <table class="cart-table">
            <thead><tr><th>Item</th><th>Variant</th><th>Qty</th><th>Line</th></tr></thead>
            <tbody>
              @for (item of selected()!.items; track item.id) {
                <tr><td>{{ item.productName }}</td><td>{{ item.size }} / {{ item.color }}</td><td>{{ item.quantity }}</td><td>{{ money(item.lineTotal) }}</td></tr>
              }
            </tbody>
          </table>
          <p class="rule-hint">{{ selected()!.cancelMessage }}</p>
          <p class="rule-hint">{{ selected()!.returnMessage }}</p>
          <div class="order-actions">
            <button class="btn btn-outline" type="button" [disabled]="!selected()!.canCancel" (click)="cancel()">Cancel Order</button>
            <textarea rows="2" [(ngModel)]="returnReason" placeholder="Return reason"></textarea>
            <button class="btn btn-outline" type="button" [disabled]="!selected()!.canReturn" (click)="requestReturn()">Request Return</button>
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
