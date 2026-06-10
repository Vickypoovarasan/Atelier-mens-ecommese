import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly state = signal({
    token: sessionStorage.getItem('accessToken') || '',
    email: sessionStorage.getItem('userEmail') || ''
  });

  readonly session = computed(() => {
    const token = this.state().token;
    return { token, email: this.state().email, loggedIn: !!token };
  });

  login(email: string, password: string) {
    return this.http.post<{ accessToken: string; expiresInSeconds: number }>('/api/auth/login', { email, password }).pipe(
      tap(res => this.setSession(res.accessToken, email))
    );
  }

  register(body: unknown) {
    return this.http.post<{ message: string }>('/api/auth/register', body);
  }

  verifyOtp(email: string, otp: string) {
    return this.http.post<{ message: string }>('/api/auth/verify-otp', { email, otp });
  }

  resendOtp(email: string) {
    return this.http.post<{ message: string }>('/api/auth/resend-otp', { email });
  }

  forgotPassword(email: string) {
    return this.http.post<{ message: string }>('/api/auth/forgot-password', { email });
  }

  resetPassword(email: string, otp: string, newPassword: string) {
    return this.http.post<{ message: string }>('/api/auth/reset-password', { email, otp, newPassword });
  }

  logout() {
    this.http.post('/api/auth/logout', {}).subscribe({ complete: () => this.clearAndGo(), error: () => this.clearAndGo() });
  }

  isAdmin() {
    return this.role() === 'ADMIN';
  }

  role() {
    const payload = this.parseJwt(this.session().token);
    return payload?.role || '';
  }

  private setSession(accessToken: string, email: string) {
    sessionStorage.setItem('accessToken', accessToken);
    sessionStorage.setItem('userEmail', email);
    this.state.set({ token: accessToken, email });
  }

  private clearAndGo() {
    sessionStorage.removeItem('accessToken');
    sessionStorage.removeItem('userEmail');
    this.state.set({ token: '', email: '' });
    this.router.navigateByUrl('/login');
  }

  private parseJwt(token: string): { role?: string } | null {
    try {
      const payload = token.split('.')[1];
      return payload ? JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))) : null;
    } catch {
      return null;
    }
  }
}
