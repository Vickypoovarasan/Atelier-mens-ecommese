import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../shared/toast.service';

@Component({
  selector: 'app-reset',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="auth-wrap">
      <section class="auth-card ui-enhanced" style="display: flex; flex-direction: column; gap: 1.25rem; padding: 2.5rem !important;">
        <h1 class="page-title" style="margin-bottom: 0.5rem;">Reset Password</h1>
        
        <div style="display: flex; flex-direction: column; gap: 0.85rem;">
          
          <div class="input-group" style="position: relative; display: flex; align-items: center;">
            <i class="fas fa-envelope" style="position: absolute; left: 1rem; color: var(--muted, #8a99ad); opacity: 0.7; pointer-events: none; z-index: 2;"></i>
            <input 
              [(ngModel)]="email" 
              placeholder="Email" 
              type="email" 
              style="margin-bottom: 0 !important; width: 100% !important; padding-left: 2.75rem !important; height: 3rem;" 
            />
          </div>
          
          <div class="input-group" style="position: relative; display: flex; align-items: center;">
            <i class="fas fa-key" style="position: absolute; left: 1rem; color: var(--muted, #8a99ad); opacity: 0.7; pointer-events: none; z-index: 2;"></i>
            <input 
              [(ngModel)]="otp" 
              placeholder="OTP Code" 
              maxlength="6" 
              style="margin-bottom: 0 !important; width: 100% !important; padding-left: 2.75rem !important; height: 3rem; letter-spacing: 0.1rem;" 
            />
          </div>

          <div class="input-group" style="position: relative; display: flex; align-items: center;">
            <i class="fas fa-lock" style="position: absolute; left: 1rem; color: var(--muted, #8a99ad); opacity: 0.7; pointer-events: none; z-index: 2;"></i>
            <input 
              [(ngModel)]="newPassword" 
              placeholder="New password" 
              [type]="isPasswordVisible ? 'text' : 'password'" 
              style="margin-bottom: 0 !important; width: 100% !important; padding-left: 2.75rem !important; padding-right: 2.75rem !important; height: 3rem;" 
            />
            <button 
              type="button" 
              (click)="isPasswordVisible = !isPasswordVisible" 
              style="position: absolute; right: 1rem; background: none !important; border: none !important; padding: 0 !important; color: var(--muted, #8a99ad); cursor: pointer; z-index: 2; opacity: 0.8;"
            >
              <i class="fas" [class.fa-eye]="!isPasswordVisible" [class.fa-eye-slash]="isPasswordVisible"></i>
            </button>
          </div>

        </div>

        <div style="display: flex; flex-direction: column; gap: 0.75rem; margin-top: 0.25rem;">
          <button class="btn btn-outline" type="button" (click)="forgot()" style="display: flex; align-items: center; justify-content: center; gap: 0.5rem; height: 3rem;">
            <i class="fas fa-paper-plane"></i> Send OTP
          </button>
          
          <button class="btn btn-primary" type="button" (click)="reset()" style="display: flex; align-items: center; justify-content: center; gap: 0.5rem; height: 3rem;">
            <i class="fas fa-check-circle"></i> Reset Password
          </button>
        </div>

        <div class="auth-footer" style="display: flex; justify-content: center; font-size: 0.85rem; margin-top: 0.25rem;">
          <a routerLink="/login" class="link" style="color: var(--muted, #8a99ad); display: inline-flex; align-items: center; gap: 0.35rem;">
            <i class="fas fa-arrow-left" style="font-size: 0.75rem;"></i> Back to login
          </a>
        </div>

        @if (message) {
          <p class="card-msg" [class.card-msg--success]="ok" [class.card-msg--error]="!ok" style="margin-top: 0.5rem;">{{ message }}</p>
        }
      </section>
    </div>
  `
})
export class ResetComponent {
  private readonly auth = inject(AuthService);

  email = '';
  otp = '';
  newPassword = '';
  message = '';
  ok = true;

  // Toggle state for password visibility
  isPasswordVisible = false;

  forgot() {
    this.auth.forgotPassword(this.email).subscribe({
      next: res => this.setMessage(res.message, true),
      error: err => this.setMessage(err.error?.message || 'Could not send reset OTP.', false)
    });
  }

  reset() {
    this.auth.resetPassword(this.email, this.otp, this.newPassword).subscribe({
      next: res => this.setMessage(res.message, true),
      error: err => this.setMessage(err.error?.message || 'Password reset failed.', false)
    });
  }

  private setMessage(message: string, ok: boolean) {
    this.message = message;
    this.ok = ok;
  }
}