import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../shared/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="auth-wrap">
      <section class="auth-card ui-enhanced" style="display: flex; flex-direction: column; gap: 1.25rem; padding: 2.5rem;">
        <h1 class="page-title" style="margin-bottom: 0.5rem;">Account Login</h1>
        
        <div style="display: flex; flex-direction: column; gap: 0.85rem;">
          
          <div class="input-group" style="position: relative; display: flex; align-items: center;">
            <i class="fas fa-envelope" style="position: absolute; left: 1rem; color: var(--muted); opacity: 0.7; pointer-events: none;"></i>
            <input [(ngModel)]="email" placeholder="Email" type="email" style="margin-bottom: 0; width: 100%; padding-left: 2.75rem;" />
          </div>
          
          <div class="input-group" style="position: relative; display: flex; align-items: center;">
            <i class="fas fa-lock" style="position: absolute; left: 1rem; color: var(--muted); opacity: 0.7; pointer-events: none;"></i>
            
            <input 
              [(ngModel)]="password" 
              placeholder="Password" 
              [type]="isPasswordVisible ? 'text' : 'password'" 
              style="margin-bottom: 0; width: 100%; padding-left: 2.75rem; padding-right: 2.75rem;" 
            />
            
            <button 
              type="button" 
              (click)="togglePasswordVisibility()" 
              style="position: absolute; right: 1rem; background: none; border: none; padding: 0; color: var(--muted); cursor: pointer; display: flex; align-items: center; justify-content: center; opacity: 0.8;"
              [title]="isPasswordVisible ? 'Hide password' : 'Show password'"
            >
              <i class="fas" [class.fa-eye]="!isPasswordVisible" [class.fa-eye-slash]="isPasswordVisible"></i>
            </button>
          </div>

        </div>

        <button class="btn btn-primary" type="button" (click)="login()" style="display: flex; align-items: center; justify-content: center; gap: 0.5rem;">
          <i class="fas fa-sign-in-alt"></i>
          Login
        </button>

        <div class="auth-footer" style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-top: 0.25rem;">
          <a routerLink="/register" class="link" style="color: var(--muted); display: inline-flex; align-items: center; gap: 0.35rem;">
            <i class="fas fa-user-plus" style="font-size: 0.75rem;"></i> Create an account
          </a>
          <a routerLink="/reset" class="link" style="color: var(--muted); display: inline-flex; align-items: center; gap: 0.35rem;">
            <i class="fas fa-key" style="font-size: 0.75rem;"></i> Forgot password?
          </a>
        </div>

        @if (message) {
          <p class="card-msg" [class.card-msg--success]="ok" [class.card-msg--error]="!ok">{{ message }}</p>
        }
      </section>
    </div>
  `
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  email = '';
  password = '';
  message = '';
  ok = true;
  
  // Track visibility state
  isPasswordVisible = false;

  login() {
    this.auth.login(this.email, this.password).subscribe({
      next: () => {
        this.toast.show('Signed in successfully', 'success', 'Account');
        this.router.navigateByUrl('/');
      },
      error: err => this.setMessage(err.error?.message || 'Login failed.', false)
    });
  }

  togglePasswordVisibility() {
    this.isPasswordVisible = !this.isPasswordVisible;
  }

  private setMessage(message: string, ok: boolean) {
    this.message = message;
    this.ok = ok;
  }
}