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
      <section class="auth-card ui-enhanced" style="display: flex; flex-direction: column; gap: 1.5rem; padding: 2.5rem !important; max-width: 650px; width: 100%;">
        <h1 class="page-title" style="margin-bottom: 0.25rem;">Create Account</h1>
        
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.25rem;">
          
          <div class="input-group" style="position: relative; display: flex; align-items: center;">
            <i class="fas fa-user" style="position: absolute; left: 1rem; color: var(--muted, #8a99ad); opacity: 0.7; pointer-events: none; z-index: 2;"></i>
            <input [(ngModel)]="username" placeholder="Username" style="margin-bottom: 0 !important; width: 100% !important; padding-left: 2.8rem !important; height: 3rem;" />
          </div>

          <div class="input-group" style="position: relative; display: flex; align-items: center;">
            <i class="fas fa-envelope" style="position: absolute; left: 1rem; color: var(--muted, #8a99ad); opacity: 0.7; pointer-events: none; z-index: 2;"></i>
            <input [(ngModel)]="email" placeholder="Email" type="email" style="margin-bottom: 0 !important; width: 100% !important; padding-left: 2.8rem !important; height: 3rem;" />
          </div>

          <div class="input-group" style="position: relative; display: flex; align-items: center;">
            <i class="fas fa-lock" style="position: absolute; left: 1rem; color: var(--muted, #8a99ad); opacity: 0.7; pointer-events: none; z-index: 2;"></i>
            <input 
              [(ngModel)]="password" 
              placeholder="Password" 
              [type]="isPasswordVisible ? 'text' : 'password'" 
              style="margin-bottom: 0 !important; width: 100% !important; padding-left: 2.8rem !important; padding-right: 2.8rem !important; height: 3rem;" 
            />
            <button type="button" (click)="isPasswordVisible = !isPasswordVisible" style="position: absolute; right: 1rem; background: none !important; border: none !important; padding: 0 !important; color: var(--muted, #8a99ad); cursor: pointer; z-index: 2; opacity: 0.8;">
              <i class="fas" [class.fa-eye]="!isPasswordVisible" [class.fa-eye-slash]="isPasswordVisible"></i>
            </button>
          </div>

          <div class="input-group" style="position: relative; display: flex; align-items: center;">
            <i class="fas fa-shield-alt" style="position: absolute; left: 1rem; color: var(--muted, #8a99ad); opacity: 0.7; pointer-events: none; z-index: 2;"></i>
            <input 
              [(ngModel)]="confirmPassword" 
              placeholder="Confirm Password" 
              [type]="isPasswordVisible ? 'text' : 'password'" 
              style="margin-bottom: 0 !important; width: 100% !important; padding-left: 2.8rem !important; padding-right: 2.8rem !important; height: 3rem;" 
            />
          </div>

          <div class="input-group" style="position: relative; display: flex; align-items: center;">
            <i class="fas fa-phone" style="position: absolute; left: 1rem; color: var(--muted, #8a99ad); opacity: 0.7; pointer-events: none; z-index: 2;"></i>
            <input [(ngModel)]="phone" placeholder="Phone" style="margin-bottom: 0 !important; width: 100% !important; padding-left: 2.8rem !important; height: 3rem;" />
          </div>

          <div class="input-group" style="position: relative; display: flex; align-items: center;">
            <i class="fas fa-calendar-alt" style="position: absolute; left: 1rem; color: var(--muted, #8a99ad); opacity: 0.7; pointer-events: none; z-index: 2;"></i>
            <input [(ngModel)]="dob" placeholder="Date of birth" type="date" style="margin-bottom: 0 !important; width: 100% !important; padding-left: 2.8rem !important; height: 3rem;" />
          </div>

          <div class="input-group" style="position: relative; display: flex; align-items: flex-start; grid-column: 1 / -1;">
            <i class="fas fa-map-marker-alt" style="position: absolute; left: 1rem; top: 0.85rem; color: var(--muted, #8a99ad); opacity: 0.7; pointer-events: none; z-index: 2;"></i>
            <textarea [(ngModel)]="address" placeholder="Address" rows="3" style="margin-bottom: 0 !important; width: 100% !important; padding-left: 2.8rem !important; padding-top: 0.65rem; resize: vertical; min-height: 4.5rem;"></textarea>
          </div>

        </div>

        <button class="btn btn-primary" type="button" (click)="register()" style="display: flex; align-items: center; justify-content: center; gap: 0.5rem; height: 3rem; margin-top: 0.5rem;">
          <i class="fas fa-user-plus"></i>
          Register
        </button>

        <div class="auth-footer" style="display: flex; justify-content: center; font-size: 0.85rem; margin-top: 0.25rem;">
          <a routerLink="/login" class="link" style="color: var(--muted, #8a99ad); display: inline-flex; align-items: center; gap: 0.35rem;">
            <i class="fas fa-arrow-left" style="font-size: 0.75rem;"></i> Already have an account?
          </a>
        </div>

        @if (message) {
          <p class="card-msg" [class.card-msg--success]="ok" [class.card-msg--error]="!ok" style="margin-top: 0.5rem;">{{ message }}</p>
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
  confirmPassword = ''; // Track confirmation field
  phone = '';
  dob = '';
  address = '';
  message = '';
  ok = true;

  // Toggle state visibility
  isPasswordVisible = false;

  register() {
    // 1. Basic empty field guard check
    if (!this.username || !this.email || !this.password) {
      this.setMessage('Please fill in all mandatory fields.', false);
      return;
    }

    // 2. Client-side Validation: Match Check
    if (this.password !== this.confirmPassword) {
      this.setMessage('Passwords do not match.', false);
      return;
    }

    // Proceeding to API call if validation passes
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