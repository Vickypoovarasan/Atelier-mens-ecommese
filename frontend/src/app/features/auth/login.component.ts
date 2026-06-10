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
      <input [(ngModel)]="email" placeholder="Email" type="email" style="margin-bottom: 0;" />
      <input [(ngModel)]="password" placeholder="Password" type="password" style="margin-bottom: 0;" />
    </div>

    <button class="btn btn-primary" type="button" (click)="login()">Login</button>

    <div class="auth-footer" style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-top: 0.25rem;">
      <a routerLink="/register" class="link" style="color: var(--muted);">Create an account</a>
      <a routerLink="/reset" class="link" style="color: var(--muted);">Forgot password?</a>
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

  login() {
    this.auth.login(this.email, this.password).subscribe({
      next: () => {
        this.toast.show('Signed in successfully', 'success', 'Account');
        this.router.navigateByUrl('/');
      },
      error: err => this.setMessage(err.error?.message || 'Login failed.', false)
    });
  }

  private setMessage(message: string, ok: boolean) {
    this.message = message;
    this.ok = ok;
  }
}
