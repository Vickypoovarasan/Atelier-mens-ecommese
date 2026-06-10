import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ApiService } from '../../core/api.service';
import { ProductSummary } from '../../core/models';
import { ToastService } from '../../shared/toast.service';
import { formatPrice } from '../../shared/format';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="hero relative overflow-hidden">
      <div class="hero-glow"></div>
      <div class="relative z-10">
        <h1>Premium Menswear</h1>
        <p>Handpicked suits and formal shirts for the modern gentleman.</p>
      </div>
    </section>

    <div class="container">
      <div class="search-bar">
        <input type="search" [value]="query()" (input)="setQuery($event)" (keydown.enter)="load()" placeholder="Search suits, shirts, navy..." autocomplete="off">
        <button type="button" class="btn btn-primary btn-sm" (click)="load()">Search</button>
      </div>

      <div class="filters">
        @for (cat of categories; track cat.label) {
          <button type="button" class="filter-btn" [class.active]="category() === cat.value" (click)="selectCategory(cat.value)">
            {{ cat.label }}
          </button>
        }
      </div>

      <div class="product-grid">
        @if (loading()) {
          <p class="loading ui-shimmer">Loading collection...</p>
        } @else if (error()) {
          <p class="error-msg">{{ error() }}</p>
        } @else if (!products().length) {
          <p class="loading">No products found.</p>
        } @else {
          @for (p of products(); track p.id; let i = $index) {
            <a class="product-card ui-enhanced stagger-in" [style.animation-delay.ms]="i * 45" [routerLink]="['/products', p.id]">
              <div class="img-wrap" [class.suit]="!p.imageUrl && p.imageKey === 'suit'" [class.shirt]="!p.imageUrl && p.imageKey === 'shirt'">
                @if (p.imageUrl) {
                  <img [src]="p.imageUrl" [alt]="p.name">
                }
              </div>
              <div class="info">
                <span class="category">{{ p.category }}</span>
                <h3>{{ p.name }}</h3>
                <p class="price">{{ money(p.basePrice) }}</p>
              </div>
            </a>
          }
        }
      </div>
    </div>
  `
})
export class ProductListComponent {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);

  readonly products = signal<ProductSummary[]>([]);
  readonly category = signal('');
  readonly query = signal('');
  readonly loading = signal(false);
  readonly error = signal('');
  readonly categories = [
    { label: 'All', value: '' },
    { label: 'Suits', value: 'Suits' },
    { label: 'Shirts', value: 'Shirts' }
  ];

  constructor() {
    this.load();
  }

  setQuery(event: Event) {
    this.query.set((event.target as HTMLInputElement).value.trim());
  }

  selectCategory(value: string) {
    this.category.set(value);
    this.load();
  }

  load() {
    this.loading.set(true);
    this.error.set('');
    this.api.products(this.category(), this.query()).subscribe({
      next: data => {
        this.products.set(data.items || []);
        this.loading.set(false);
      },
      error: err => {
        const msg = err.error?.message || err.message || 'Unable to load products.';
        this.error.set(msg);
        this.loading.set(false);
        this.toast.show(msg, 'error', 'Catalog');
      }
    });
  }

  money = formatPrice;
}
