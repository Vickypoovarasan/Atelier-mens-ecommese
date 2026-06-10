import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CartService } from '../../core/cart.service';
import { formatPrice } from '../../shared/format';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="container">
      <h1 class="page-title">Shopping Cart</h1>
      @if (!cart.items().length) {
        <div class="cart-empty">
          <p>Your cart is empty.</p>
          <a routerLink="/" class="btn btn-primary">Shop now</a>
        </div>
      } @else {
        <div class="cart-layout">
          <div class="cart-items">
            <table class="cart-table">
              <thead>
                <tr><th>Item</th><th>Variant</th><th>Qty</th><th>Line</th><th></th></tr>
              </thead>
              <tbody>
                @for (item of cart.items(); track item.variantId) {
                  <tr>
                    <td><strong>{{ item.name }}</strong></td>
                    <td>{{ item.size }} / {{ item.color }}</td>
                    <td>
                      <span class="qty-control">
                        <button class="qty-btn" type="button" (click)="cart.update(item.variantId, item.quantity - 1)">−</button>
                        <span class="qty-val">{{ item.quantity }}</span>
                        <button class="qty-btn" type="button" (click)="cart.update(item.variantId, item.quantity + 1)">+</button>
                      </span>
                    </td>
                    <td>{{ money(item.price * item.quantity) }}</td>
                    <td><button type="button" class="link-btn" (click)="cart.remove(item.variantId)">Remove</button></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <aside class="cart-summary ui-enhanced">
            <h2>Order Summary</h2>
            <div class="summary-row"><span>Subtotal</span><span>{{ money(cart.totals().subtotal) }}</span></div>
            <div class="summary-row"><span>Tax (12%)</span><span>{{ money(cart.totals().tax) }}</span></div>
            <div class="summary-row"><span>Shipping</span><span>{{ cart.totals().shipping === 0 ? 'FREE' : money(cart.totals().shipping) }}</span></div>
            <div class="summary-row summary-total"><span>Total</span><span>{{ money(cart.totals().total) }}</span></div>
            <a routerLink="/checkout" class="btn btn-primary checkout-link">Checkout</a>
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
