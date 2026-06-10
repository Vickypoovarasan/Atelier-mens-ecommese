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
    <div class="container" style="padding-top: 2rem; padding-bottom: 4rem;">
      <h1 class="page-title" style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 2rem;">
        <i class="fas fa-credit-card" style="color: var(--gold, #d4af37); font-size: 1.75rem;"></i> Checkout
      </h1>

      @if (!cart.items().length) {
        <div class="cart-empty" style="text-align: center; padding: 5rem 2rem; border: 1px dashed rgba(255,255,255,0.1); border-radius: 8px;">
          <i class="fas fa-shopping-bag" style="font-size: 3.5rem; color: var(--muted, #8a99ad); opacity: 0.3; margin-bottom: 1.5rem; display: block;"></i>
          <p style="color: var(--muted, #8a99ad); font-size: 1.1rem; margin-bottom: 1.5rem;">Nothing to checkout.</p>
          <a routerLink="/" class="btn btn-primary" style="display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.75rem 2rem; height: auto;">
            <i class="fas fa-arrow-left"></i> Shop Now
          </a>
        </div>
      } @else {
        <div class="cart-layout">
          
          <div class="cart-items" style="display: flex; flex-direction: column; gap: 1.5rem;">
            
            <table class="cart-table" style="width: 100%; border-collapse: collapse; margin-bottom: 0.5rem;">
              <thead>
                <tr style="border-bottom: 1px solid rgba(255,255,255,0.08);">
                  <th style="text-align: left; padding-bottom: 1rem;"><i class="fas fa-box" style="margin-right: 0.35rem; font-size: 0.85rem;"></i>Item</th>
                  <th style="text-align: left; padding-bottom: 1rem;"><i class="fas fa-sliders-h" style="margin-right: 0.35rem; font-size: 0.85rem;"></i>Variant</th>
                  <th style="text-align: center; padding-bottom: 1rem;"><i class="fas fa-layer-group" style="margin-right: 0.35rem; font-size: 0.85rem;"></i>Qty</th>
                  <th style="text-align: right; padding-bottom: 1rem;"><i class="fas fa-tag" style="margin-right: 0.35rem; font-size: 0.85rem;"></i>Line</th>
                </tr>
              </thead>
              <tbody>
                @for (item of cart.items(); track item.variantId) {
                  <tr style="border-bottom: 1px solid rgba(255,255,255,0.04);">
                    <td style="padding: 1rem 0;"><strong>{{ item.name }}</strong></td>
                    <td style="padding: 1rem 0; color: var(--muted, #8a99ad);">{{ item.size }} / {{ item.color }}</td>
                    <td style="padding: 1rem 0; text-align: center;">{{ item.quantity }}</td>
                    <td style="padding: 1rem 0; text-align: right; font-weight: 600; color: var(--gold, #d4af37);">{{ money(item.price * item.quantity) }}</td>
                  </tr>
                }
              </tbody>
            </table>

            <div>
              <label class="field-label" style="display: flex; align-items: center; gap: 0.4rem; font-weight: 500; margin-bottom: 0.5rem;">
                <i class="fas fa-ticket-alt" style="color: var(--gold, #d4af37); font-size: 0.9rem;"></i> Promo code
              </label>
              <div class="promo-row" style="display: flex; gap: 0.75rem; align-items: center;">
                <div style="position: relative; display: flex; align-items: center; flex-grow: 1;">
                  <i class="fas fa-percentage" style="position: absolute; left: 1rem; color: var(--muted, #8a99ad); opacity: 0.6; pointer-events: none; z-index: 2;"></i>
                  <input 
                    type="text" 
                    [(ngModel)]="promoCode" 
                    placeholder="e.g. WELCOME10" 
                    maxlength="40" 
                    autocomplete="off"
                    style="margin-bottom: 0 !important; width: 100% !important; padding-left: 2.75rem !important; height: 3rem;"
                  >
                </div>
                <button type="button" class="btn btn-outline btn-sm" (click)="applyPromo()" style="display: inline-flex; align-items: center; gap: 0.35rem; height: 3rem; padding: 0 1.25rem;">
                  <i class="fas fa-check"></i> Apply
                </button>
                @if (appliedCode()) {
                  <button type="button" class="btn btn-outline btn-sm" (click)="removePromo()" style="display: inline-flex; align-items: center; gap: 0.35rem; height: 3rem; padding: 0 1.25rem; color: #ff6b6b; border-color: rgba(255,107,107,0.3)">
                    <i class="fas fa-times"></i> Remove
                  </button>
                }
              </div>
              @if (promoMessage()) {
                <p class="card-msg" [class.card-msg--success]="promoValid()" [class.card-msg--error]="!promoValid()" style="margin-top: 0.5rem; display: flex; align-items: center; gap: 0.4rem;">
                  <i class="fas" [class.fa-check-circle]="promoValid()" [class.fa-exclamation-circle]="!promoValid()"></i>
                  {{ promoMessage() }}
                </p>
              }
            </div>

            <div>
              <label class="field-label" style="display: flex; align-items: center; gap: 0.4rem; font-weight: 500; margin-bottom: 0.5rem;">
                <i class="fas fa-map-marker-alt" style="color: var(--gold, #d4af37); font-size: 0.9rem;"></i> Ship to address
              </label>
              <div style="position: relative; display: flex; align-items: flex-start; width: 100%;">
                <i class="fas fa-map-signs" style="position: absolute; left: 1rem; top: 0.85rem; color: var(--muted, #8a99ad); opacity: 0.6; pointer-events: none; z-index: 2;"></i>
                <textarea 
                  rows="3" 
                  [(ngModel)]="shippingAddress" 
                  placeholder="Street, city, postal code, country"
                  style="margin-bottom: 0 !important; width: 100% !important; padding-left: 2.75rem !important; padding-top: 0.75rem !important; line-height: 1.5; min-height: 5rem;"
                ></textarea>
              </div>
              <label class="chk" style="display: inline-flex; align-items: center; gap: 0.5rem; margin-top: 0.75rem; cursor: pointer; font-size: 0.9rem; color: var(--muted, #8a99ad);">
                <input type="checkbox" [(ngModel)]="saveToProfile" style="cursor: pointer; margin: 0;"> Save address to my account
              </label>
            </div>

            <div>
              <label class="field-label" style="display: flex; align-items: center; gap: 0.4rem; font-weight: 500; margin-bottom: 0.5rem;">
                <i class="fas fa-wallet" style="color: var(--gold, #d4af37); font-size: 0.9rem;"></i> Payment method
              </label>
              <div style="position: relative; display: flex; align-items: center; width: 100%;">
                <i class="fas" [class.fa-credit-card]="paymentMethod === 'CARD'" [class.fa-money-bill-wave]="paymentMethod === 'COD'" style="position: absolute; left: 1rem; color: var(--muted, #8a99ad); opacity: 0.6; pointer-events: none; z-index: 2;"></i>
                <select [(ngModel)]="paymentMethod" style="margin-bottom: 0 !important; width: 100% !important; padding-left: 2.75rem !important; height: 3rem; appearance: none; -webkit-appearance: none; background-position: right 1rem center;">
                  <option value="CARD">Card (sandbox gateway)</option>
                  <option value="COD">Cash on delivery</option>
                </select>
                <i class="fas fa-chevron-down" style="position: absolute; right: 1rem; color: var(--muted, #8a99ad); opacity: 0.5; pointer-events: none; font-size: 0.8rem;"></i>
              </div>
            </div>

          </div>

          <aside class="cart-summary ui-enhanced" style="padding: 2rem !important; display: flex; flex-direction: column; gap: 1.25rem; min-width: 320px; height: fit-content;">
            <h2 style="margin: 0 0 0.5rem 0; font-size: 1.3rem; display: flex; align-items: center; gap: 0.5rem; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 0.75rem;">
              <i class="fas fa-file-invoice-dollar" style="color: var(--gold, #d4af37); font-size: 1.15rem;"></i> Order Summary
            </h2>
            
            <div class="summary-row" style="display: flex; justify-content: space-between; font-size: 0.95rem; color: var(--muted, #8a99ad);">
              <span style="display: flex; align-items: center; gap: 0.4rem;"><i class="fas fa-calculator" style="font-size: 0.8rem;"></i> Subtotal</span>
              <span>{{ money(totals().subtotal) }}</span>
            </div>
            
            @if (discount() > 0) {
              <div class="summary-row summary-discount" style="display: flex; justify-content: space-between; font-size: 0.95rem; color: #2ecc71; font-weight: 500;">
                <span style="display: flex; align-items: center; gap: 0.4rem;"><i class="fas fa-tags" style="font-size: 0.8rem;"></i> Promo ({{ appliedCode() }})</span>
                <span>-{{ money(discount()) }}</span>
              </div>
            }
            
            <div class="summary-row" style="display: flex; justify-content: space-between; font-size: 0.95rem; color: var(--muted, #8a99ad);">
              <span style="display: flex; align-items: center; gap: 0.4rem;"><i class="fas fa-percent" style="font-size: 0.8rem;"></i> Tax (12%)</span>
              <span>{{ money(totals().tax) }}</span>
            </div>
            
            <div class="summary-row" style="display: flex; justify-content: space-between; font-size: 0.95rem; color: var(--muted, #8a99ad);">
              <span style="display: flex; align-items: center; gap: 0.4rem;"><i class="fas fa-shipping-fast" style="font-size: 0.8rem;"></i> Shipping</span>
              <span [style.color]="totals().shipping === 0 ? '#2ecc71' : 'inherit'" [style.font-weight]="totals().shipping === 0 ? '600' : 'normal'">
                {{ totals().shipping === 0 ? 'FREE' : money(totals().shipping) }}
              </span>
            </div>
            
            <div class="summary-row summary-total" style="display: flex; justify-content: space-between; font-size: 1.2rem; font-weight: 600; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 1rem; margin-top: 0.5rem; color: #fff;">
              <span>Total</span>
              <span style="color: var(--gold, #d4af37);">{{ money(totals().total) }}</span>
            </div>
            
            <button 
              class="btn btn-primary checkout-link" 
              type="button" 
              [disabled]="placing()" 
              (click)="placeOrder()"
              style="display: flex; align-items: center; justify-content: center; gap: 0.5rem; height: 3rem; margin-top: 0.5rem;"
            >
              @if (placing()) {
                <i class="fas fa-spinner fa-spin"></i> Placing order...
              } @else {
                <i class="fas fa-lock"></i> Place Order
              }
            </button>
            
            @if (checkoutMessage()) {
              <p class="card-msg card-msg--info" style="margin-top: 0.5rem; display: flex; align-items: center; gap: 0.4rem; font-size: 0.85rem;">
                <i class="fas fa-info-circle"></i>
                {{ checkoutMessage() }}
              </p>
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