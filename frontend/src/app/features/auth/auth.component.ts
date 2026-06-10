import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../shared/toast.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="auth-wrap">
      <section class="auth-card ui-enhanced">
        <h1 class="page-title">{{ modeTitle }}</h1>
        <div class="filters auth-tabs">
          <button class="filter-btn" [class.active]="mode === 'login'" (click)="mode = 'login'">Login</button>
          <button class="filter-btn" [class.active]="mode === 'register'" (click)="mode = 'register'">Register</button>
          <button class="filter-btn" [class.active]="mode === 'verify'" (click)="mode = 'verify'">OTP</button>
          <button class="filter-btn" [class.active]="mode === 'reset'" (click)="mode = 'reset'">Reset</button>
        </div>

        @if (mode === 'login') {
          <input [(ngModel)]="email" placeholder="Email" type="email">
          <input [(ngModel)]="password" placeholder="Password" type="password">
          <button class="btn btn-primary" type="button" (click)="login()">Login</button>
        }

        @if (mode === 'register') {
          <input [(ngModel)]="username" placeholder="Username">
          <input [(ngModel)]="email" placeholder="Email" type="email">
          <input [(ngModel)]="password" placeholder="Password" type="password">
          <input [(ngModel)]="phone" placeholder="Phone">
          <input [(ngModel)]="dob" placeholder="Date of birth" type="date">
          <textarea [(ngModel)]="address" placeholder="Address" rows="3"></textarea>
          <button class="btn btn-primary" type="button" (click)="register()">Register</button>
        }

        @if (mode === 'verify') {
          <input [(ngModel)]="email" placeholder="Email" type="email">
          <input [(ngModel)]="otp" placeholder="6 digit OTP" maxlength="6">
          <button class="btn btn-primary" type="button" (click)="verify()">Verify OTP</button>
          <button class="btn btn-outline" type="button" (click)="resend()">Resend OTP</button>
        }

        @if (mode === 'reset') {
          <input [(ngModel)]="email" placeholder="Email" type="email">
          <input [(ngModel)]="otp" placeholder="OTP" maxlength="6">
          <input [(ngModel)]="newPassword" placeholder="New password" type="password">
          <button class="btn btn-outline" type="button" (click)="forgot()">Send OTP</button>
          <button class="btn btn-primary" type="button" (click)="reset()">Reset Password</button>
        }

        @if (message) {
          <p class="card-msg" [class.card-msg--success]="ok" [class.card-msg--error]="!ok">{{ message }}</p>
        }
      </section>
    </div>
  `
})
export class AuthComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  mode: 'login' | 'register' | 'verify' | 'reset' = 'login';
  email = '';
  password = '';
  username = '';
  phone = '';
  dob = '';
  address = '';
  otp = '';
  newPassword = '';
  message = '';
  ok = true;

  get modeTitle() {
    return this.mode === 'login' ? 'Account Login' : this.mode === 'register' ? 'Create Account' : this.mode === 'verify' ? 'Verify OTP' : 'Reset Password';
  }

  login() {
    this.auth.login(this.email, this.password).subscribe({
      next: () => {
        this.toast.show('Signed in successfully', 'success', 'Account');
        this.router.navigateByUrl('/');
      },
      error: err => this.setMessage(err.error?.message || 'Login failed.', false)
    });
  }

  register() {
    this.auth.register({
      username: this.username,
      email: this.email,
      password: this.password,
      phone: this.phone,
      address: this.address,
      dob: this.dob
    }).subscribe({
      next: res => {
        this.mode = 'verify';
        this.setMessage(res.message, true);
      },
      error: err => this.setMessage(err.error?.message || 'Registration failed.', false)
    });
  }

  verify() {
    this.auth.verifyOtp(this.email, this.otp).subscribe({
      next: res => {
        this.mode = 'login';
        this.setMessage(res.message, true);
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

  forgot() {
    this.auth.forgotPassword(this.email).subscribe({
      next: res => this.setMessage(res.message, true),
      error: err => this.setMessage(err.error?.message || 'Could not send reset OTP.', false)
    });
  }

  reset() {
    this.auth.resetPassword(this.email, this.otp, this.newPassword).subscribe({
      next: res => {
        this.mode = 'login';
        this.setMessage(res.message, true);
      },
      error: err => this.setMessage(err.error?.message || 'Password reset failed.', false)
    });
  }

  private setMessage(message: string, ok: boolean) {
    this.message = message;
    this.ok = ok;
  }
}
