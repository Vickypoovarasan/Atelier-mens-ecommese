import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../shared/toast.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="auth-wrap">
      <section class="auth-card ui-enhanced">
        <h1 class="page-title">Create Account</h1>
        <input [(ngModel)]="username" placeholder="Username" />
        <input [(ngModel)]="email" placeholder="Email" type="email" />
        <input [(ngModel)]="password" placeholder="Password" type="password" />
        <input [(ngModel)]="phone" placeholder="Phone" />
        <input [(ngModel)]="dob" placeholder="Date of birth" type="date" />
        <textarea [(ngModel)]="address" placeholder="Address" rows="3"></textarea>
        <button class="btn btn-primary" type="button" (click)="register()">Register</button>

        <div class="auth-footer">
          <a routerLink="/login" class="link">Already have an account?</a>
        </div>

        @if (message) {
          <p class="card-msg" [class.card-msg--success]="ok" [class.card-msg--error]="!ok">{{ message }}</p>
        }
      </section>
    </div>
  `
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  username = '';
  email = '';
  password = '';
  phone = '';
  dob = '';
  address = '';
  message = '';
  ok = true;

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
        this.toast.show('Registration complete. Verify your email with OTP.', 'success', 'Account');
        this.router.navigate(['/verify'], { queryParams: { email: this.email } });
      },
      error: err => this.setMessage(err.error?.message || 'Registration failed.', false)
    });
  }

  private setMessage(message: string, ok: boolean) {
    this.message = message;
    this.ok = ok;
  }
}
