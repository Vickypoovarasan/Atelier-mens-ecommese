import { Injectable, signal } from '@angular/core';

import { CartItem } from './models';

const TAX_RATE = 0.12;
const SHIPPING_FLAT = 15;
const FREE_SHIPPING_MIN = 150;

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly items = signal<CartItem[]>(this.readCart());

  add(item: CartItem) {
    const current = [...this.items()];
    const existing = current.find(i => i.variantId === item.variantId);
    if (existing) {
      existing.quantity += item.quantity;
    } else {
      current.push(item);
    }
    this.save(current);
  }

  update(variantId: number, quantity: number) {
    const next = this.items()
      .map(i => (i.variantId === variantId ? { ...i, quantity } : i))
      .filter(i => i.quantity > 0);
    this.save(next);
  }

  remove(variantId: number) {
    this.save(this.items().filter(i => i.variantId !== variantId));
  }

  clear() {
    this.save([]);
  }

  totals(discountAmount = 0) {
    const subtotal = this.items().reduce((sum, i) => sum + Number(i.price) * Number(i.quantity), 0);
    const discount = Math.max(0, Number(discountAmount) || 0);
    const discounted = Math.max(0, subtotal - discount);
    const tax = Math.round(discounted * TAX_RATE * 100) / 100;
    const shipping = discounted === 0 || discounted >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FLAT;
    const total = Math.round((discounted + tax + shipping) * 100) / 100;
    return { subtotal, discount, discounted, tax, shipping, total };
  }

  private readCart(): CartItem[] {
    try {
      const parsed = JSON.parse(localStorage.getItem('cart') || '[]') as CartItem[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private save(items: CartItem[]) {
    localStorage.setItem('cart', JSON.stringify(items));
    this.items.set(items);
  }
}
