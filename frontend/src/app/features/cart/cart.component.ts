import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CartService } from '../../core/cart.service';
import { formatPrice } from '../../shared/format';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="container" style="padding-top: 2rem; padding-bottom: 4rem;">
      <h1 class="page-title" style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 2rem;">
        <i class="fas fa-shopping-cart" style="color: var(--gold, #d4af37); font-size: 1.75rem;"></i> Shopping Cart
      </h1>

      @if (!cart.items().length) {
        <div class="cart-empty" style="text-align: center; padding: 5rem 2rem; border: 1px dashed rgba(255,255,255,0.1); border-radius: 8px;">
          <i class="fas fa-shopping-bag" style="font-size: 3.5rem; color: var(--muted, #8a99ad); opacity: 0.3; margin-bottom: 1.5rem; display: block;"></i>
          <p style="color: var(--muted, #8a99ad); font-size: 1.1rem; margin-bottom: 1.5rem;">Your shopping cart is feeling a bit light.</p>
          <a routerLink="/" class="btn btn-primary" style="display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.75rem 2rem; height: auto;">
            <i class="fas fa-arrow-left"></i> Shop Now
          </a>
        </div>
      } @else {
        <div class="cart-layout">
          
          <div class="cart-items">
            <table class="cart-table" style="width: 100%; border-collapse: collapse;">
              <thead>
                <tr style="border-bottom: 1px solid rgba(255,255,255,0.08);">
                  <th style="text-align: left; padding-bottom: 1rem;"><i class="fas fa-box" style="margin-right: 0.35rem; font-size: 0.85rem;"></i>Item</th>
                  <th style="text-align: left; padding-bottom: 1rem;"><i class="fas fa-sliders-h" style="margin-right: 0.35rem; font-size: 0.85rem;"></i>Variant</th>
                  <th style="text-align: center; padding-bottom: 1rem;"><i class="fas fa-layer-group" style="margin-right: 0.35rem; font-size: 0.85rem;"></i>Qty</th>
                  <th style="text-align: left; padding-bottom: 1rem;"><i class="fas fa-tag" style="margin-right: 0.35rem; font-size: 0.85rem;"></i>Subtotal</th>
                  <th style="padding-bottom: 1rem;"></th>
                </tr>
              </thead>
              <tbody>
                @for (item of cart.items(); track item.variantId) {
                  <tr style="border-bottom: 1px solid rgba(255,255,255,0.04); vertical-align: middle;">
                    <td style="padding: 1.25rem 0;">
                      <strong style="font-size: 1.05rem;">{{ item.name }}</strong>
                    </td>
                    <td style="padding: 1.25rem 0; color: var(--muted, #8a99ad);">{{ item.size }} / {{ item.color }}</td>
                    <td style="padding: 1.25rem 0; text-align: center;">
                      <span class="qty-control" style="display: inline-flex; align-items: center; border: 1px solid rgba(255,255,255,0.12); border-radius: 4px; padding: 0.25rem;">
                        <button class="qty-btn" type="button" (click)="cart.update(item.variantId, item.quantity - 1)" style="background: none; border: none; color: var(--muted, #8a99ad); cursor: pointer; width: 1.5rem; height: 1.5rem; display: flex; align-items: center; justify-content: center; font-weight: bold;">
                          <i class="fas fa-minus" style="font-size: 0.7rem;"></i>
                        </button>
                        <span class="qty-val" style="min-width: 2rem; text-align: center; font-weight: 600;">{{ item.quantity }}</span>
                        <button class="qty-btn" type="button" (click)="cart.update(item.variantId, item.quantity + 1)" style="background: none; border: none; color: var(--muted, #8a99ad); cursor: pointer; width: 1.5rem; height: 1.5rem; display: flex; align-items: center; justify-content: center; font-weight: bold;">
                          <i class="fas fa-plus" style="font-size: 0.7rem;"></i>
                        </button>
                      </span>
                    </td>
                    <td style="padding: 1.25rem 0; font-weight: 600; color: var(--gold, #d4af37);">{{ money(item.price * item.quantity) }}</td>
                    <td style="padding: 1.25rem 0; text-align: right;">
                      <button type="button" class="link-btn" (click)="cart.remove(item.variantId)" style="display: inline-flex; align-items: center; gap: 0.35rem; color: #ff6b6b; background: none; border: none; cursor: pointer; font-size: 0.85rem; opacity: 0.85;">
                        <i class="fas fa-trash-alt" style="font-size: 0.8rem;"></i> Remove
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <aside class="cart-summary ui-enhanced" style="padding: 2rem !important; display: flex; flex-direction: column; gap: 1.25rem; min-width: 320px;">
            <h2 style="margin: 0 0 0.5rem 0; font-size: 1.3rem; display: flex; align-items: center; gap: 0.5rem; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 0.75rem;">
              <i class="fas fa-receipt" style="color: var(--gold, #d4af37); font-size: 1.15rem;"></i> Order Summary
            </h2>
            
            <div class="summary-row" style="display: flex; justify-content: space-between; font-size: 0.95rem; color: var(--muted, #8a99ad);">
              <span style="display: flex; align-items: center; gap: 0.4rem;"><i class="fas fa-calculator" style="font-size: 0.8rem;"></i> Subtotal</span>
              <span>{{ money(cart.totals().subtotal) }}</span>
            </div>
            
            <div class="summary-row" style="display: flex; justify-content: space-between; font-size: 0.95rem; color: var(--muted, #8a99ad);">
              <span style="display: flex; align-items: center; gap: 0.4rem;"><i class="fas fa-percent" style="font-size: 0.8rem;"></i> Tax (12%)</span>
              <span>{{ money(cart.totals().tax) }}</span>
            </div>
            
            <div class="summary-row" style="display: flex; justify-content: space-between; font-size: 0.95rem; color: var(--muted, #8a99ad);">
              <span style="display: flex; align-items: center; gap: 0.4rem;"><i class="fas fa-shipping-fast" style="font-size: 0.8rem;"></i> Shipping</span>
              <span [style.color]="cart.totals().shipping === 0 ? '#2ecc71' : 'inherit'" [style.font-weight]="cart.totals().shipping === 0 ? '600' : 'normal'">
                {{ cart.totals().shipping === 0 ? 'FREE' : money(cart.totals().shipping) }}
              </span>
            </div>
            
            <div class="summary-row summary-total" style="display: flex; justify-content: space-between; font-size: 1.2rem; font-weight: 600; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 1rem; margin-top: 0.5rem; color: #fff;">
              <span>Total</span>
              <span style="color: var(--gold, #d4af37);">{{ money(cart.totals().total) }}</span>
            </div>
            
            <a routerLink="/checkout" class="btn btn-primary checkout-link" style="display: flex; align-items: center; justify-content: center; gap: 0.5rem; height: 3rem; margin-top: 0.5rem; text-decoration: none;">
              <i class="fas fa-credit-card"></i> Proceed to Checkout
            </a>
          </aside>

        </div>
      }
    </div>
  `
})
export class CartComponent {
  readonly cart = inject(CartService);
  money = formatPrice;
}