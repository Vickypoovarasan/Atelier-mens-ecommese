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
      <section class="auth-card ui-enhanced">
        <h1 class="page-title">Reset Password</h1>
        <input [(ngModel)]="email" placeholder="Email" type="email" />
        <input [(ngModel)]="otp" placeholder="OTP" maxlength="6" />
        <input [(ngModel)]="newPassword" placeholder="New password" type="password" />
        <button class="btn btn-outline" type="button" (click)="forgot()">Send OTP</button>
        <button class="btn btn-primary" type="button" (click)="reset()">Reset Password</button>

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
export class ResetComponent {
  private readonly auth = inject(AuthService);

  email = '';
  otp = '';
  newPassword = '';
  message = '';
  ok = true;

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
