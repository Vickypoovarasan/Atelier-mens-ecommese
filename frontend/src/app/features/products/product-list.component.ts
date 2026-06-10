import { Component, inject, signal, OnDestroy } from '@angular/core';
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
    <section class="hero relative overflow-hidden" style="padding: 4rem 2rem; text-align: center; background: rgba(255,255,255,0.02); border-bottom: 1px solid rgba(255,255,255,0.05);">
      <div class="hero-glow"></div>
      <div class="relative z-10">
        <h1 style="font-size: 2.5rem; font-weight: 300; letter-spacing: 0.15rem; margin-bottom: 0.5rem;">
          Premium Menswear
        </h1>
        <p style="color: var(--muted, #8a99ad); font-size: 1.1rem; max-width: 600px; margin: 0 auto;">
          Handpicked suits and formal shirts for the modern gentleman.
        </p>
      </div>
    </section>

    <div class="container" style="padding-top: 2.5rem; padding-bottom: 4rem;">
      
      <div class="search-bar" style="position: relative; display: flex; gap: 0.75rem; align-items: center; max-width: 600px; margin: 0 auto 2rem auto;">
          <div style="position: relative; display: flex; align-items: center; flex-grow: 1;">
          <i class="fas fa-search" aria-hidden="true" style="position: absolute; left: 1rem; color: var(--muted, #8a99ad); opacity: 0.6; pointer-events: none; z-index: 2;"></i>
          <input 
            id="search-input"
            type="search" 
            [value]="query()" 
            (input)="setQuery($event)" 
            (keydown.enter)="load()" 
            placeholder="Search suits, shirts, navy..." 
            autocomplete="off"
            aria-label="Search products"
            style="margin-bottom: 0 !important; width: 100% !important; padding-left: 2.75rem !important; height: 3rem;"
          >
        </div>
          <button type="button" aria-label="Search" class="btn btn-primary" (click)="load()" style="display: inline-flex; align-items: center; gap: 0.5rem; height: 3rem; padding: 0 1.5rem;">
          Search
        </button>
      </div>

      <div style="display:flex; justify-content:center; gap:1rem; margin-bottom:1.25rem; align-items:center;">
        <label style="color:var(--muted); font-size:0.95rem;">Sort:</label>
        <select (change)="setSort($event)" style="height:36px; padding:0 0.5rem;">
          <option value="">Default</option>
          <option value="priceAsc">Price: Low → High</option>
          <option value="priceDesc">Price: High → Low</option>
          <option value="nameAsc">Name: A → Z</option>
        </select>
      </div>

      <div class="filters" style="display: flex; justify-content: center; gap: 0.75rem; margin-bottom: 2.5rem;">
        @for (cat of categories; track cat.label) {
          <button 
            type="button" 
            class="filter-btn" 
            [class.active]="category() === cat.value" 
            (click)="selectCategory(cat.value)"
            [attr.aria-pressed]="category() === cat.value"
            style="display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.5rem 1.25rem; font-size: 0.9rem; transition: all 0.2s;"
          >
            @if (cat.value === '') { <i class="fas fa-th-large" style="font-size: 0.85rem;"></i> }
            @if (cat.value === 'Suits') { <i class="fas fa-user-tie" style="font-size: 0.85rem;"></i> }
            @if (cat.value === 'Shirts') { <i class="fas fa-tshirt" style="font-size: 0.85rem;"></i> }
            @if (cat.value === 'Watch') { <i class="fas fa-clock" style="font-size: 0.85rem;"></i> }
            @if (cat.value === 'Traditional wear') { <i class="fas fa-flag" style="font-size: 0.85rem;"></i> }
            {{ cat.label }}
          </button>
        }
      </div>

      <div class="product-grid">
        @if (loading()) {
          <div style="text-align: center; padding: 5rem 0; width: 100%; grid-column: 1 / -1;">
            <i class="fas fa-spinner fa-spin" style="font-size: 2.5rem; color: var(--gold, #d4af37); margin-bottom: 1rem;"></i>
            <p class="loading ui-shimmer" style="margin: 0; color: var(--muted, #8a99ad);">Loading collection...</p>
          </div>
        } @else if (error()) {
          <div style="text-align: center; padding: 4rem 2rem; border: 1px dashed rgba(255,107,107,0.2); border-radius: 8px; width: 100%; grid-column: 1 / -1;">
            <i class="fas fa-exclamation-triangle" style="font-size: 2rem; color: #ff6b6b; margin-bottom: 1rem;"></i>
            <p class="error-msg" style="margin: 0;">{{ error() }}</p>
          </div>
        } @else if (!products().length) {
          <div style="text-align: center; padding: 5rem 2rem; border: 1px dashed rgba(255,255,255,0.08); border-radius: 8px; width: 100%; grid-column: 1 / -1;">
            <i class="fas fa-folder-open" style="font-size: 3rem; color: var(--muted, #8a99ad); opacity: 0.3; margin-bottom: 1rem; display: block;"></i>
            <p class="loading" style="margin: 0; color: var(--muted, #8a99ad);">No apparel items matching your selection were found.</p>
          </div>
        } @else {
          @for (p of productsView(); track p.id; let i = $index) {
            <a class="product-card ui-enhanced stagger-in" [style.animation-delay.ms]="i * 45" [routerLink]="['/products', p.id]">
              <div class="img-wrap" [class.suit]="!p.imageUrl && p.imageKey === 'suit'" [class.shirt]="!p.imageUrl && p.imageKey === 'shirt'">
                @if (p.imageUrl) {
                  <img [src]="p.imageUrl" [alt]="p.name">
                } @else {
                  <div style="display: flex; width: 100%; height: 100%; align-items: center; justify-content: center; background: rgba(255,255,255,0.01);">
                    <i class="fas" [class.fa-user-tie]="p.imageKey === 'suit'" [class.fa-tshirt]="p.imageKey === 'shirt'" style="font-size: 3rem; opacity: 0.15; color: var(--muted, #8a99ad);"></i>
                  </div>
                }
              </div>
              <div class="info">
                <span class="category" style="display: flex; align-items: center; gap: 0.35rem;">
                  <i class="far fa-bookmark" style="font-size: 0.75rem;"></i> {{ p.category }}
                </span>
                <h3>{{ p.name }}</h3>
                <p class="price" style="color: var(--gold, #d4af37); font-weight: 600;">{{ money(p.basePrice) }}</p>
              </div>
            </a>
          }
        }
      </div>
    </div>
  `
})
export class ProductListComponent {
  private searchShortcutHandler: (e: KeyboardEvent) => void;
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);

  readonly products = signal<ProductSummary[]>([]);
  readonly category = signal('');
  readonly query = signal('');
  readonly loading = signal(false);
  readonly error = signal('');
  readonly sortBy = signal('');
  readonly categories = [
    { label: 'All', value: '' },
    { label: 'Suits', value: 'Suits' },
    { label: 'Shirts', value: 'Shirts' },
    {label: 'Watches', value: 'Watch' },
    {label: 'Traditional wear', value: 'Traditional wear' }
  ];

  constructor() {
    this.load();
    // focus search when user presses '/'
    this.searchShortcutHandler = (e: KeyboardEvent) => {
      const tag = (document.activeElement && (document.activeElement as HTMLElement).tagName) || '';
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        const el = document.getElementById('search-input') as HTMLInputElement | null;
        el?.focus();
      }
    };
    document.addEventListener('keydown', this.searchShortcutHandler);
  }

  ngOnDestroy(): void {
    document.removeEventListener('keydown', this.searchShortcutHandler);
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

  setSort(event: Event) {
    const v = (event.target as HTMLSelectElement).value || '';
    this.sortBy.set(v);
  }

  // return a non-destructive sorted view of products
  productsView() {
    const list = [...this.products()];
    const s = this.sortBy();
    if (!s) return list;
    if (s === 'priceAsc') {
      return list.sort((a, b) => (a.basePrice || 0) - (b.basePrice || 0));
    }
    if (s === 'priceDesc') {
      return list.sort((a, b) => (b.basePrice || 0) - (a.basePrice || 0));
    }
    if (s === 'nameAsc') {
      return list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }
    return list;
  }

  money = formatPrice;
}