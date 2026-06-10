import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../shared/toast.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [FormsModule, CommonModule],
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
          <input [(ngModel)]="email" placeholder="Email" type="email" (keydown.enter)="onEnter()">
          <div class="input-with-icon">
            <input [(ngModel)]="password" [type]="showPassword ? 'text' : 'password'" placeholder="Password" (keydown.enter)="onEnter()">
            <button type="button" class="icon-btn" (click)="togglePassword('password')" aria-label="Toggle password visibility">
              <svg *ngIf="!showPassword" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"></path><circle cx="12" cy="12" r="3"></circle></svg>
              <svg *ngIf="showPassword" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a20.8 20.8 0 0 1 5.06-6.06"></path><path d="M1 1l22 22"></path></svg>
            </button>
          </div>
          <button class="btn btn-primary" type="button" (click)="login()">Login</button>
        }

        @if (mode === 'register') {
          <input [(ngModel)]="username" placeholder="Username" (keydown.enter)="onEnter()">
          <input [(ngModel)]="email" placeholder="Email" type="email" (keydown.enter)="onEnter()">
          <div class="input-with-icon">
            <input [(ngModel)]="password" [type]="showPassword ? 'text' : 'password'" placeholder="Password" (keydown.enter)="onEnter()">
            <button type="button" class="icon-btn" (click)="togglePassword('password')" aria-label="Toggle password visibility">
              <svg *ngIf="!showPassword" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"></path><circle cx="12" cy="12" r="3"></circle></svg>
              <svg *ngIf="showPassword" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a20.8 20.8 0 0 1 5.06-6.06"></path><path d="M1 1l22 22"></path></svg>
            </button>
          </div>
          <input [(ngModel)]="phone" placeholder="Phone">
          <input [(ngModel)]="dob" placeholder="Date of birth" type="date">
          <textarea [(ngModel)]="address" placeholder="Address" rows="3"></textarea>
          <button class="btn btn-primary" type="button" (click)="register()">Register</button>
        }

        @if (mode === 'verify') {
          <input [(ngModel)]="email" placeholder="Email" type="email" (keydown.enter)="onEnter()">
          <input [(ngModel)]="otp" placeholder="6 digit OTP" maxlength="6" (keydown.enter)="onEnter()">
          <button class="btn btn-primary" type="button" (click)="verify()">Verify OTP</button>
          <button class="btn btn-outline" type="button" (click)="resend()">Resend OTP</button>
        }

        @if (mode === 'reset') {
          <input [(ngModel)]="email" placeholder="Email" type="email" (keydown.enter)="onEnter()">
          <input [(ngModel)]="otp" placeholder="OTP" maxlength="6" (keydown.enter)="onEnter()">
          <div class="input-with-icon">
            <input [(ngModel)]="newPassword" [type]="showNewPassword ? 'text' : 'password'" placeholder="New password" (keydown.enter)="onEnter()">
            <button type="button" class="icon-btn" (click)="togglePassword('new')" aria-label="Toggle new password visibility">
              <svg *ngIf="!showNewPassword" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"></path><circle cx="12" cy="12" r="3"></circle></svg>
              <svg *ngIf="showNewPassword" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a20.8 20.8 0 0 1 5.06-6.06"></path><path d="M1 1l22 22"></path></svg>
            </button>
          </div>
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
  // password visibility toggles
  showPassword = false;
  showNewPassword = false;

  togglePassword(field: 'password' | 'new') {
    if (field === 'password') this.showPassword = !this.showPassword;
    else this.showNewPassword = !this.showNewPassword;
  }

  onEnter() {
    // trigger action appropriate to current mode
    if (this.mode === 'login') this.login();
    else if (this.mode === 'register') this.register();
    else if (this.mode === 'verify') this.verify();
    else if (this.mode === 'reset') this.reset();
  }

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
