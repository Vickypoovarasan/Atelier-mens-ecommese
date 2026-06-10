import { Component, inject } from '@angular/core';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../shared/toast.service';

@Component({
  selector: 'app-verify',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="auth-wrap">
      <section class="auth-card ui-enhanced" style="display: flex; flex-direction: column; gap: 1.25rem; padding: 2.5rem !important;">
        <h1 class="page-title" style="margin-bottom: 0.5rem;">Verify OTP</h1>
        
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
              placeholder="6 digit OTP" 
              maxlength="6" 
              style="margin-bottom: 0 !important; width: 100% !important; padding-left: 2.75rem !important; height: 3rem; letter-spacing: 0.1rem;" 
            />
          </div>

        </div>

        <div style="display: flex; flex-direction: column; gap: 0.75rem; margin-top: 0.25rem;">
          <button class="btn btn-primary" type="button" (click)="verify()" style="display: flex; align-items: center; justify-content: center; gap: 0.5rem; height: 3rem;">
            <i class="fas fa-user-check"></i> Verify OTP
          </button>
          
          <button class="btn btn-outline" type="button" (click)="resend()" style="display: flex; align-items: center; justify-content: center; gap: 0.5rem; height: 3rem;">
            <i class="fas fa-redo-alt"></i> Resend OTP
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
export class VerifyComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);

  email = this.route.snapshot.queryParamMap.get('email') || '';
  otp = '';
  message = '';
  ok = true;

  verify() {
    this.auth.verifyOtp(this.email, this.otp).subscribe({
      next: res => {
        this.toast.show('Account verified successfully. Please login.', 'success', 'Account');
        this.router.navigateByUrl('/login');
      },
      error: err => this.setMessage(err.error?.message || 'OTP verification failed.', false)
    });
  }

  resend() {
    this.auth.resendOtp(this.email).subscribe({
      next: res => this.setMessage(res.message, true),
      error: err => this.setMessage(err.error?.message || 'Could not resend OTP.', false)
    });
  }

  private setMessage(message: string, ok: boolean) {
    this.message = message;
    this.ok = ok;
  }
}