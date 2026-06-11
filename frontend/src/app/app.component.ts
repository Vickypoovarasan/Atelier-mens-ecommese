import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from './core/auth.service';
import { ToastComponent } from './shared/toast.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, ToastComponent],
  template: `
    <nav class="navbar ui-enhanced" style="display: flex; align-items: center; justify-content: space-between; padding: 1rem 2rem; border-bottom: 1px solid rgba(255,255,255,0.05); background: rgba(10, 15, 26, 0.85); backdrop-filter: blur(12px); sticky: top; z-index: 1000;">
      
      <a routerLink="/landing" class="brand" style="font-size: 1.5rem; font-weight: 300; letter-spacing: 0.25rem; text-decoration: none; color: #fff; display: flex; align-items: center; gap: 0.5rem;">
        <span style="color: var(--gold, #d4af37); font-weight: 400;">ATELIER</span>
      </a>
      
      <div class="nav-links" style="display: flex; align-items: center; gap: 1.5rem;">
        <a routerLink="/landing" routerLinkActive="active-link" style="display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.9rem; text-decoration: none; color: var(--muted, #8a99ad);">
          <i class="fas fa-home" style="font-size: 0.85rem;"></i> Landing
        </a>
        <a routerLink="/shop" routerLinkActive="active-link" style="display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.9rem; text-decoration: none; color: var(--muted, #8a99ad);">
          <i class="fas fa-tshirt" style="font-size: 0.85rem;"></i> Shop
        </a>
        <a routerLink="/cart" routerLinkActive="active-link" style="display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.9rem; text-decoration: none; color: var(--muted, #8a99ad);">
          <i class="fas fa-shopping-bag" style="font-size: 0.85rem;"></i> Cart
        </a>
        <a routerLink="/orders" routerLinkActive="active-link" style="display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.9rem; text-decoration: none; color: var(--muted, #8a99ad);">
          <i class="fas fa-history" style="font-size: 0.85rem;"></i> Orders
        </a>
        
        @if (auth.isAdmin()) {
          <a routerLink="/admin" routerLinkActive="active-link" style="display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.9rem; text-decoration: none; color: var(--gold, #d4af37); font-weight: 500;">
            <i class="fas fa-sliders-h" style="font-size: 0.85rem;"></i> Control Portal
          </a>
        }
        
        <button type="button" class="theme-toggle btn btn-outline btn-sm" (click)="toggleTheme()" style="display: inline-flex; align-items: center; gap: 0.4rem; height: 2.25rem; padding: 0 0.75rem; border-radius: 4px; font-size: 0.85rem;">
          <i class="fas" [class.fa-sun]="theme() === 'dark'" [class.fa-moon]="theme() === 'light'" style="color: var(--gold, #d4af37);"></i>
          {{ theme() === 'dark' ? 'Light Design' : 'Dark Matte' }}
        </button>
        
        @if (auth.session().loggedIn) {
          <button type="button" class="btn btn-register btn-sm" (click)="auth.logout()" style="display: inline-flex; align-items: center; gap: 0.35rem; height: 2.25rem; padding: 0 0.85rem; font-size: 0.85rem;">
            <i class="fas fa-sign-out-alt"></i> Logout
          </button>
        } @else {
          <a routerLink="/login" routerLinkActive="active-link" style="display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.9rem; text-decoration: none; color: var(--muted, #8a99ad);">
            <i class="far fa-user-circle" style="font-size: 0.95rem;"></i> Identity Vault
          </a>
        }
        
        <span 
          class="session-badge" 
          [class.active]="auth.session().loggedIn"
          [style.background]="auth.session().loggedIn ? 'rgba(212,175,55,0.08)' : 'rgba(255,255,255,0.02)'"
          [style.border]="auth.session().loggedIn ? '1px solid rgba(212,175,55,0.2)' : '1px solid rgba(255,255,255,0.05)'"
          [style.color]="auth.session().loggedIn ? 'var(--gold, #d4af37)' : 'var(--muted, #8a99ad)'"
          style="display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.3rem 0.75rem; border-radius: 20px; font-size: 0.8rem; font-weight: 500; max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;"
        >
          <i class="fas" [class.fa-user-shim]="auth.session().loggedIn" [class.fa-user-secret]="!auth.session().loggedIn" style="font-size: 0.75rem;"></i>
          {{ auth.session().loggedIn ? (auth.session().email || 'Authenticated') : 'Guest Client' }}
        </span>
      </div>
    </nav>

    <main class="page-content" style="min-height: calc(100vh - 70px); background: transparent;">
      <router-outlet />
    </main>
    
    <app-toast />
  `
})
export class AppComponent {
  readonly auth = inject(AuthService);
  readonly theme = signal<'dark' | 'light'>(localStorage.getItem('atelier-theme') === 'light' ? 'light' : 'dark');

  constructor() {
    this.applyTheme();
  }

  toggleTheme() {
    const next = this.theme() === 'dark' ? 'light' : 'dark';
    this.theme.set(next);
    localStorage.setItem('atelier-theme', next);
    this.applyTheme();
  }

  private applyTheme() {
    document.documentElement.classList.toggle('theme-light', this.theme() === 'light');
  }
}