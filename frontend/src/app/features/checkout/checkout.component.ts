import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ApiService } from '../../core/api.service';
import { CartService } from '../../core/cart.service';
import { formatPrice } from '../../shared/format';
import { ToastService } from '../../shared/toast.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="container">
      <h1 class="page-title">Checkout</h1>
      @if (!cart.items().length) {
        <div class="cart-empty">
          <p>Nothing to checkout.</p>
          <a routerLink="/" class="btn btn-primary">Shop now</a>
        </div>
      } @else {
        <div class="cart-layout">
          <div class="cart-items">
            <table class="cart-table">
              <thead><tr><th>Item</th><th>Variant</th><th>Qty</th><th>Line</th></tr></thead>
              <tbody>
                @for (item of cart.items(); track item.variantId) {
                  <tr>
                    <td><strong>{{ item.name }}</strong></td>
                    <td>{{ item.size }} / {{ item.color }}</td>
                    <td>{{ item.quantity }}</td>
                    <td>{{ money(item.price * item.quantity) }}</td>
                  </tr>
                }
              </tbody>
            </table>

            <label class="field-label">Promo code</label>
            <div class="promo-row">
              <input type="text" [(ngModel)]="promoCode" placeholder="e.g. WELCOME10" maxlength="40" autocomplete="off">
              <button type="button" class="btn btn-outline btn-sm" (click)="applyPromo()">Apply</button>
              @if (appliedCode()) {
                <button type="button" class="btn btn-outline btn-sm" (click)="removePromo()">Remove</button>
              }
            </div>
            @if (promoMessage()) {
              <p class="card-msg" [class.card-msg--success]="promoValid()" [class.card-msg--error]="!promoValid()">{{ promoMessage() }}</p>
            }

            <label class="field-label">Ship to address</label>
            <textarea rows="3" [(ngModel)]="shippingAddress" placeholder="Street, city, postal code, country"></textarea>
            <label class="chk"><input type="checkbox" [(ngModel)]="saveToProfile"> Save address to my account</label>

            <label class="field-label">Payment method</label>
            <select [(ngModel)]="paymentMethod">
              <option value="CARD">Card (sandbox gateway)</option>
              <option value="COD">Cash on delivery</option>
            </select>
          </div>

          <aside class="cart-summary ui-enhanced">
            <h2>Order Summary</h2>
            <div class="summary-row"><span>Subtotal</span><span>{{ money(totals().subtotal) }}</span></div>
            @if (discount() > 0) {
              <div class="summary-row summary-discount"><span>Promo ({{ appliedCode() }})</span><span>-{{ money(discount()) }}</span></div>
            }
            <div class="summary-row"><span>Tax (12%)</span><span>{{ money(totals().tax) }}</span></div>
            <div class="summary-row"><span>Shipping</span><span>{{ totals().shipping === 0 ? 'FREE' : money(totals().shipping) }}</span></div>
            <div class="summary-row summary-total"><span>Total</span><span>{{ money(totals().total) }}</span></div>
            <button class="btn btn-primary checkout-link" type="button" [disabled]="placing()" (click)="placeOrder()">
              {{ placing() ? 'Placing order...' : 'Place Order' }}
            </button>
            @if (checkoutMessage()) {
              <p class="card-msg card-msg--info">{{ checkoutMessage() }}</p>
            }
          </aside>
        </div>
      }
    </div>
  `
})
export class CheckoutComponent {
  readonly cart = inject(CartService);
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  promoCode = '';
  shippingAddress = '';
  saveToProfile = true;
  paymentMethod = 'CARD';
  readonly discount = signal(0);
  readonly appliedCode = signal('');
  readonly promoValid = signal(false);
  readonly promoMessage = signal('');
  readonly placing = signal(false);
  readonly checkoutMessage = signal('');

  constructor() {
    this.api.me().subscribe({ next: me => (this.shippingAddress = me.address || '') });
  }

  totals() {
    return this.cart.totals(this.discount());
  }

  applyPromo() {
    const code = this.promoCode.trim();
    if (!code) {
      this.discount.set(0);
      this.appliedCode.set('');
      this.promoValid.set(false);
      this.promoMessage.set('Enter a promo code.');
      return;
    }
    this.api.validatePromo(code, this.cart.totals().subtotal).subscribe({
      next: result => {
        this.promoValid.set(result.valid);
        if (result.valid) {
          this.discount.set(Number(result.discountAmount || 0));
          this.appliedCode.set(result.code);
          this.promoMessage.set(`Promo ${result.code} applied.`);
          this.toast.show(`Promo ${result.code} applied`, 'success', 'Promo');
        } else {
          this.discount.set(0);
          this.appliedCode.set('');
          this.promoMessage.set(result.message || 'Invalid promo code.');
        }
      },
      error: err => this.promoMessage.set(err.error?.message || 'Unable to validate promo.')
    });
  }

  removePromo() {
    this.promoCode = '';
    this.discount.set(0);
    this.appliedCode.set('');
    this.promoValid.set(false);
    this.promoMessage.set('Promo removed.');
  }

  placeOrder() {
    if (this.promoCode.trim() && this.appliedCode().toUpperCase() !== this.promoCode.trim().toUpperCase()) {
      this.checkoutMessage.set('Click Apply to validate your promo code before placing the order.');
      return;
    }
    this.placing.set(true);
    this.checkoutMessage.set('Placing order...');
    const body: Record<string, unknown> = {
      paymentMethod: this.paymentMethod,
      items: this.cart.items().map(i => ({ variantId: i.variantId, quantity: i.quantity })),
      shippingAddress: this.shippingAddress.trim(),
      saveToProfile: this.saveToProfile
    };
    if (this.appliedCode()) body['promoCode'] = this.appliedCode();

    this.api.checkout(body, this.idempotencyKey()).subscribe({
      next: data => {
        if (data.paymentPending && data.paymentSessionId) {
          this.checkoutMessage.set('Confirming card payment (sandbox)...');
          this.api.confirmPayment(data.paymentSessionId).subscribe({
            next: () => this.finish(),
            error: err => this.fail(err)
          });
        } else {
          this.finish();
        }
      },
      error: err => this.fail(err)
    });
  }

  private finish() {
    this.cart.clear();
    this.toast.show('Order placed successfully!', 'success', 'Checkout complete');
    this.router.navigateByUrl('/orders');
  }

  private fail(err: { error?: { message?: string }; message?: string }) {
    this.placing.set(false);
    this.checkoutMessage.set(err.error?.message || err.message || 'Checkout failed.');
  }

  private idempotencyKey() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      return 'idk-' + Array.from(crypto.getRandomValues(new Uint8Array(16)))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
    }
    return 'idk-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }

  money = formatPrice;
}
