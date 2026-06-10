import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from './core/auth.service';
import { ToastComponent } from './shared/toast.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, ToastComponent],
  template: `
    <nav class="navbar ui-enhanced">
      <a routerLink="/landing" class="brand">ATELIER</a>
      <div class="nav-links">
        <a routerLink="/landing" routerLinkActive="active-link">Landing</a>
        <a routerLink="/shop" routerLinkActive="active-link">Shop</a>
        <a routerLink="/cart" routerLinkActive="active-link">Cart</a>
        <a routerLink="/orders" routerLinkActive="active-link">Orders</a>
        @if (auth.isAdmin()) {
          <a routerLink="/admin" routerLinkActive="active-link">Admin</a>
        }
        <button type="button" class="theme-toggle btn btn-outline btn-sm" (click)="toggleTheme()">
          {{ theme() === 'dark' ? 'Light mode' : 'Dark mode' }}
        </button>
        @if (auth.session().loggedIn) {
          <button type="button" class="btn btn-register btn-sm" (click)="auth.logout()">Logout</button>
        } @else {
          <a routerLink="/login" routerLinkActive="active-link">Account</a>
        }
        <span class="session-badge" [class.active]="auth.session().loggedIn">
          {{ auth.session().loggedIn ? (auth.session().email || 'Signed in') : 'Guest' }}
        </span>
      </div>
    </nav>

    <main class="page-content">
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
