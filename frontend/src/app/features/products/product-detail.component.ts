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
    <div class="container" style="padding-top: 2rem; padding-bottom: 5rem;">
      
      <a routerLink="/" class="back-link" style="display: inline-flex; align-items: center; gap: 0.5rem; margin-bottom: 2rem; text-decoration: none; color: var(--muted, #8a99ad); font-size: 0.95rem;">
        <i class="fas fa-arrow-left" style="font-size: 0.85rem;"></i> Back to collection
      </a>

      @if (loading()) {
        <div style="text-align: center; padding: 6rem 0; width: 100%;">
          <i class="fas fa-spinner fa-spin" style="font-size: 2.5rem; color: var(--gold, #d4af37); margin-bottom: 1rem;"></i>
          <p class="loading ui-shimmer" style="margin: 0; color: var(--muted, #8a99ad);">Loading product details...</p>
        </div>
      } @else if (product()) {
        <section class="detail-layout">
          
          <div class="detail-image" [class.suit]="!product()!.imageUrl && product()!.imageKey === 'suit'" [class.shirt]="!product()!.imageUrl && product()!.imageKey === 'shirt'">
            @if (product()!.imageUrl) {
              <img [src]="product()!.imageUrl" [alt]="product()!.name">
            } @else {
              <div style="display: flex; width: 100%; height: 100%; min-height: 400px; align-items: center; justify-content: center; background: rgba(255,255,255,0.01);">
                <i class="fas" [class.fa-user-tie]="product()!.imageKey === 'suit'" [class.fa-tshirt]="product()!.imageKey === 'shirt'" style="font-size: 5rem; opacity: 0.12; color: var(--muted, #8a99ad);"></i>
              </div>
            }
          </div>

          <div>
            <span class="category" style="display: inline-flex; align-items: center; gap: 0.35rem; margin-bottom: 0.75rem;">
              <i class="far fa-bookmark" style="font-size: 0.75rem;"></i> {{ product()!.category }}
            </span>
            <h1 class="page-title" style="margin-top: 0; margin-bottom: 0.75rem; font-size: 2.25rem; font-weight: 300;">{{ product()!.name }}</h1>
            
            <div class="rating" style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1.5rem; color: var(--gold, #d4af37); font-weight: 500;">
              <i class="fas fa-star"></i> {{ product()!.averageRating | number:'1.1-1' }} 
              <span style="color: var(--muted, #8a99ad); font-weight: normal; font-size: 0.9rem;">({{ product()!.reviewCount }} customer reviews)</span>
            </div>
            
            <p class="detail-copy" style="line-height: 1.6; color: rgba(255,255,255,0.75); margin-bottom: 2rem;">{{ product()!.description }}</p>
            <p class="detail-price" style="font-size: 1.75rem; font-weight: 500; color: var(--gold, #d4af37); margin-bottom: 2rem;">{{ money(selected()?.price || product()!.basePrice) }}</p>

            <div class="variant-section" style="border-top: 1px solid rgba(255,255,255,0.08); padding-top: 1.5rem; margin-bottom: 2rem; display: flex; flex-direction: column; gap: 1rem;">
              <div>
                <label style="display: block; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.05rem; color: var(--muted, #8a99ad); margin-bottom: 0.5rem;">Size</label>
                <div class="size-row" style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                  @for (size of sizes(); track size) {
                    <button class="size-btn" [class.selected]="selectedSize() === size" type="button" (click)="selectedSize.set(size); syncSelected()">{{ size }}</button>
                  }
                </div>
              </div>
              
              <div>
                <label style="display: block; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.05rem; color: var(--muted, #8a99ad); margin-bottom: 0.5rem;">Color</label>
                <div class="size-row" style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                  @for (color of colors(); track color) {
                    <button class="size-btn" [class.selected]="selectedColor() === color" type="button" (click)="selectedColor.set(color); syncSelected()">{{ color }}</button>
                  }
                </div>
              </div>
              
              <p class="stock-msg" [class.low]="selected() && selected()!.stock <= 5" style="margin: 0.5rem 0 0 0; font-size: 0.9rem; display: flex; align-items: center; gap: 0.4rem;">
                @if (selected()) {
                  @if (selected()!.stock > 0) {
                    <i class="fas" [class.fa-exclamation-circle]="selected()!.stock <= 5" [class.fa-check-circle]="selected()!.stock > 5" [style.color]="selected()!.stock <= 5 ? '#ff6b6b' : '#2ecc71'"></i>
                    {{ selected()!.stock }} units available
                  } @else {
                    <i class="fas fa-times-circle" style="color: #ff6b6b;"></i> Out of stock
                  }
                } @else {
                  <i class="fas fa-info-circle" style="color: var(--muted, #8a99ad);"></i> Choose a size and color configuration.
                }
              </p>
            </div>

            <div class="actions" style="display: flex; gap: 1rem; margin-bottom: 3.5rem;">
              <button class="btn btn-primary ui-enhanced" type="button" [disabled]="!selected()?.inStock" (click)="addToCart()" style="flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; height: 3.25rem;">
                <i class="fas fa-shopping-bag"></i> Add to Cart
              </button>
              <button class="btn btn-outline ui-enhanced" type="button" [disabled]="!selected()?.inStock" (click)="buyNow()" style="flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; height: 3.25rem;">
                <i class="fas fa-bolt"></i> Buy Now
              </button>
            </div>

            <section class="reviews-box" style="border-top: 1px solid rgba(255,255,255,0.08); padding-top: 2rem;">
              <h2 class="detail-section-title" style="font-size: 1.35rem; font-weight: 400; margin-bottom: 1.5rem; display: flex; align-items: center; gap: 0.5rem;">
                <i class="fas fa-comments" style="color: var(--gold, #d4af37); font-size: 1.15rem;"></i> Customer Feedback
              </h2>
              
              @if (auth.session().loggedIn && product()!.canReview) {
                <div class="admin-product-form review-form" style="background: rgba(255,255,255,0.01); border: 1px solid rgba(255,255,255,0.05); padding: 1.5rem; border-radius: 6px; margin-bottom: 2rem; display: flex; flex-direction: column; gap: 1rem;">
                  <strong style="font-size: 0.95rem; color: #fff; display: flex; align-items: center; gap: 0.4rem;">
                    <i class="fas fa-pen-nib" style="color: var(--gold, #d4af37);"></i> Write a Review
                  </strong>
                  
                  <div style="position: relative; display: flex; align-items: center; width: 100%;">
                    <i class="fas fa-star" style="position: absolute; left: 1rem; color: var(--gold, #d4af37); opacity: 0.7; pointer-events: none; z-index: 2; font-size: 0.85rem;"></i>
                    <select [(ngModel)]="reviewStars" style="margin-bottom: 0 !important; width: 100% !important; padding-left: 2.75rem !important; height: 3rem; appearance: none; -webkit-appearance: none; background-position: right 1rem center;">
                      <option [ngValue]="5">5 Stars — Excellent</option>
                      <option [ngValue]="4">4 Stars — Very Good</option>
                      <option [ngValue]="3">3 Stars — Average fit</option>
                      <option [ngValue]="2">2 Stars — Unsatisfactory</option>
                      <option [ngValue]="1">1 Star — Poor finish</option>
                    </select>
                    <i class="fas fa-chevron-down" style="position: absolute; right: 1rem; color: var(--muted, #8a99ad); opacity: 0.5; pointer-events: none; font-size: 0.8rem;"></i>
                  </div>

                  <textarea rows="3" [(ngModel)]="reviewComment" placeholder="Share your tailored fit, premium fabric quality, and finish details..."></textarea>
                  <button class="btn btn-primary btn-sm" type="button" (click)="submitReview()" style="align-self: flex-start; padding: 0.5rem 1.5rem; height: auto;">
                    Submit Review
                  </button>
                </div>
              }

              <div style="display: flex; flex-direction: column; gap: 1.25rem;">
                @for (review of product()!.reviews; track review.id) {
                  <article class="review-item" style="border-bottom: 1px solid rgba(255,255,255,0.03); padding-bottom: 1.25rem;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem;">
                      <strong style="font-size: 0.95rem; color: #fff; display: inline-flex; align-items: center; gap: 0.4rem;">
                        <i class="far fa-user-circle" style="color: var(--muted, #8a99ad); font-size: 1rem;"></i> {{ review.username }}
                      </strong>
                      <div class="rating" style="color: var(--gold, #d4af37); font-size: 0.85rem; letter-spacing: 0.1rem;">
                        {{ stars(review.stars) }}
                      </div>
                    </div>
                    <p style="margin: 0; color: rgba(255,255,255,0.7); font-size: 0.95rem; line-height: 1.5;">{{ review.comment }}</p>
                  </article>
                } @empty {
                  <div style="padding: 2rem; background: rgba(255,255,255,0.01); border-radius: 4px; border: 1px dashed rgba(255,255,255,0.05); text-align: center;">
                    <i class="far fa-comment-dots" style="font-size: 1.75rem; color: var(--muted, #8a99ad); opacity: 0.3; margin-bottom: 0.5rem; display: block;"></i>
                    <p class="order-meta" style="margin: 0; color: var(--muted, #8a99ad);">Be the first to share your thoughts on this garment.</p>
                  </div>
                }
              </div>
            </section>
          </div>
        </section>
      } @else {
        <div style="text-align: center; padding: 5rem 2rem; border: 1px dashed rgba(255,107,107,0.2); border-radius: 8px;">
          <i class="fas fa-exclamation-circle" style="font-size: 2.5rem; color: #ff6b6b; margin-bottom: 1rem;"></i>
          <p class="error-msg" style="margin: 0;">Garment specifications could not be loaded.</p>
        </div>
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