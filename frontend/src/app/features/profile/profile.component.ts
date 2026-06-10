import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { trigger, transition, style, animate } from '@angular/animations';

import { ApiService } from '../../core/api.service';
import { UserProfile } from '../../core/models';
import { ToastService } from '../../shared/toast.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  animations: [
    trigger('cardAnim', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-8px) scale(.995)' }),
        animate('220ms cubic-bezier(.2,.8,.2,1)', style({ opacity: 1, transform: 'translateY(0) scale(1)' }))
      ])
    ])
  ],
  template: `
    <div class="container page-content">
      <h1 class="page-title">Profile</h1>
      <section class="max-w-3xl mx-auto p-6 rounded-xl shadow-lg bg-[var(--surface)] border border-[var(--border)]" @cardAnim>
        <div class="field-group">
          <label class="field-label">Email</label>
          <p class="text-[var(--text)]">{{ me()?.email || 'Unknown' }}</p>
        </div>

        <div class="field-group">
          <label class="field-label">Role</label>
          <p>{{ me()?.role || 'User' }}</p>
        </div>

        <div class="mb-4">
          <label class="block text-sm font-semibold text-[var(--muted)] mb-1">Username</label>
          <input class="w-full px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--surface2)] text-[var(--text)] focus:border-[var(--gold)] focus:ring-4 focus:ring-[rgba(201,169,98,0.12)]" type="text" [(ngModel)]="username" placeholder="Enter a display name" />
        </div>

        <div class="mb-4">
          <label class="block text-sm font-semibold text-[var(--muted)] mb-1">Shipping address</label>
          <textarea class="w-full px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--surface2)] text-[var(--text)] focus:border-[var(--gold)] focus:ring-4 focus:ring-[rgba(201,169,98,0.12)]" rows="4" [(ngModel)]="address" placeholder="Street, city, postal code, country"></textarea>
        </div>

        <div class="flex items-center gap-3 mt-3">
          <button class="inline-flex items-center px-4 py-2 rounded-md bg-gold text-bg font-semibold hover:brightness-95 disabled:opacity-60" type="button" [disabled]="saving()" (click)="save()">
            {{ saving() ? 'Saving...' : 'Save changes' }}
          </button>
          <p *ngIf="statusMessage()" class="text-sm text-[var(--muted)]">{{ statusMessage() }}</p>
        </div>
      </section>
    </div>
  `
})
export class ProfileComponent {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);

  readonly me = signal<UserProfile | null>(null);
  username = '';
  address = '';
  readonly saving = signal(false);
  readonly statusMessage = signal('');

  constructor() {
    this.load();
  }

  load() {
    this.api.me().subscribe({
      next: user => {
        this.me.set(user);
        this.username = user.username;
        this.address = user.address || '';
      },
      error: () => {
        this.statusMessage.set('Unable to load profile.');
      }
    });
  }

  save() {
    this.saving.set(true);
    this.statusMessage.set('');

    this.api.updateProfile({ username: this.username.trim(), address: this.address.trim() }).subscribe({
      next: user => {
        this.me.set(user);
        this.username = user.username;
        this.address = user.address || '';
        this.saving.set(false);
        this.toast.show('Profile updated successfully', 'success', 'Profile');
      },
      error: err => {
        this.saving.set(false);
        this.statusMessage.set(err.error?.message || 'Unable to update profile.');
      }
    });
  }
}
