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
      <section class="auth-card ui-enhanced">
        <h1 class="page-title">Verify OTP</h1>
        <input [(ngModel)]="email" placeholder="Email" type="email" />
        <input [(ngModel)]="otp" placeholder="6 digit OTP" maxlength="6" />
        <button class="btn btn-primary" type="button" (click)="verify()">Verify OTP</button>
        <button class="btn btn-outline" type="button" (click)="resend()">Resend OTP</button>

        <div class="auth-footer">
          <a routerLink="/login" class="link">Back to login</a>
        </div>

        @if (message) {
          <p class="card-msg" [class.card-msg--success]="ok" [class.card-msg--error]="!ok">{{ message }}</p>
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
