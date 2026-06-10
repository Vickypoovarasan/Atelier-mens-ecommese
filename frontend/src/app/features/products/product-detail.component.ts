import { DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { CartService } from '../../core/cart.service';
import { ProductDetail, Variant } from '../../core/models';
import { formatPrice } from '../../shared/format';
import { ToastService } from '../../shared/toast.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [DecimalPipe, FormsModule, RouterLink],
  template: `
    <div class="container">
      <a routerLink="/" class="back-link">Back to collection</a>
      @if (loading()) {
        <p class="loading ui-shimmer">Loading product...</p>
      } @else if (product()) {
        <section class="detail-layout">
          <div class="detail-image" [class.suit]="!product()!.imageUrl && product()!.imageKey === 'suit'" [class.shirt]="!product()!.imageUrl && product()!.imageKey === 'shirt'">
            @if (product()!.imageUrl) {
              <img [src]="product()!.imageUrl" [alt]="product()!.name">
            }
          </div>
          <div>
            <span class="category">{{ product()!.category }}</span>
            <h1 class="page-title">{{ product()!.name }}</h1>
            <div class="rating">★ {{ product()!.averageRating | number:'1.1-1' }} <span>({{ product()!.reviewCount }} reviews)</span></div>
            <p class="detail-copy">{{ product()!.description }}</p>
            <p class="detail-price">{{ money(selected()?.price || product()!.basePrice) }}</p>

            <div class="variant-section">
              <label>Size</label>
              <div class="size-row">
                @for (size of sizes(); track size) {
                  <button class="size-btn" [class.selected]="selectedSize() === size" type="button" (click)="selectedSize.set(size); syncSelected()">{{ size }}</button>
                }
              </div>
              <label>Color</label>
              <div class="size-row">
                @for (color of colors(); track color) {
                  <button class="size-btn" [class.selected]="selectedColor() === color" type="button" (click)="selectedColor.set(color); syncSelected()">{{ color }}</button>
                }
              </div>
              <p class="stock-msg" [class.low]="selected() && selected()!.stock <= 5">
                {{ selected() ? (selected()!.stock > 0 ? selected()!.stock + ' in stock' : 'Out of stock') : 'Choose a size and color' }}
              </p>
            </div>

            <div class="actions">
              <button class="btn btn-primary ui-enhanced" type="button" [disabled]="!selected()?.inStock" (click)="addToCart()">Add to Cart</button>
              <button class="btn btn-outline ui-enhanced" type="button" [disabled]="!selected()?.inStock" (click)="buyNow()">Buy Now</button>
            </div>

            <section class="reviews-box">
              <h2 class="detail-section-title">Reviews</h2>
              @if (auth.session().loggedIn && product()!.canReview) {
                <div class="admin-product-form review-form">
                  <select [(ngModel)]="reviewStars">
                    <option [ngValue]="5">5 stars</option>
                    <option [ngValue]="4">4 stars</option>
                    <option [ngValue]="3">3 stars</option>
                    <option [ngValue]="2">2 stars</option>
                    <option [ngValue]="1">1 star</option>
                  </select>
                  <textarea rows="3" [(ngModel)]="reviewComment" placeholder="Share your fit, fabric, and finish notes"></textarea>
                  <button class="btn btn-primary btn-sm" type="button" (click)="submitReview()">Submit Review</button>
                </div>
              }
              @for (review of product()!.reviews; track review.id) {
                <article class="review-item">
                  <strong>{{ review.username }}</strong>
                  <div class="rating">{{ stars(review.stars) }}</div>
                  <p>{{ review.comment }}</p>
                </article>
              } @empty {
                <p class="order-meta">No reviews yet.</p>
              }
            </section>
          </div>
        </section>
      } @else {
        <p class="error-msg">Product not found.</p>
      }
    </div>
  `
})
export class ProductDetailComponent {
  private readonly api = inject(ApiService);
  private readonly cart = inject(CartService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  readonly auth = inject(AuthService);

  readonly product = signal<ProductDetail | null>(null);
  readonly selectedSize = signal('');
  readonly selectedColor = signal('');
  readonly selected = signal<Variant | null>(null);
  readonly loading = signal(true);
  reviewStars = 5;
  reviewComment = '';

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.api.product(id).subscribe({
      next: product => {
        this.product.set(product);
        const first = product.variants.find(v => v.inStock) || product.variants[0];
        if (first) {
          this.selectedSize.set(first.size);
          this.selectedColor.set(first.color);
          this.selected.set(first);
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  sizes() {
    return [...new Set(this.product()?.variants.map(v => v.size) || [])];
  }

  colors() {
    return [...new Set((this.product()?.variants || []).filter(v => v.size === this.selectedSize()).map(v => v.color))];
  }

  syncSelected() {
    const found = this.product()?.variants.find(v => v.size === this.selectedSize() && v.color === this.selectedColor()) || null;
    this.selected.set(found);
  }

  addToCart() {
    const product = this.product();
    const variant = this.selected();
    if (!product || !variant) return;
    this.cart.add({
      productId: product.id,
      variantId: variant.id,
      name: product.name,
      size: variant.size,
      color: variant.color,
      price: Number(variant.price),
      quantity: 1,
      imageUrl: product.imageUrl,
      imageKey: product.imageKey
    });
    this.toast.show('Added to cart', 'success', 'Cart');
  }

  buyNow() {
    this.addToCart();
    this.router.navigateByUrl('/checkout');
  }

  submitReview() {
    const product = this.product();
    if (!product || !this.reviewComment.trim()) return;
    this.api.submitReview(product.id, { stars: this.reviewStars, comment: this.reviewComment.trim() }).subscribe({
      next: () => {
        this.toast.show('Review submitted', 'success', 'Reviews');
        this.router.navigateByUrl('/').then(() => this.router.navigate(['/products', product.id]));
      },
      error: err => this.toast.show(err.error?.message || 'Review failed', 'error', 'Reviews')
    });
  }

  stars(count: number) {
    return '★'.repeat(count) + '☆'.repeat(5 - count);
  }

  money = formatPrice;
}
