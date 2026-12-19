import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { API_URL } from './config';
import { AuthResult } from './models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  readonly user = signal<AuthResult | null>(JSON.parse(localStorage.getItem('user') ?? 'null'));
  readonly isLoggedIn = computed(() => !!this.user());
  readonly isAdmin = computed(() => this.user()?.role === 'Admin');
  get token() { return this.user()?.token ?? null; }

  login(email: string, password: string) {
    return this.http.post<AuthResult>(`${API_URL}/auth/login`, { email, password }).pipe(tap(r => this.save(r)));
  }
  register(name: string, email: string, password: string, flatId: number, phone: string, residentType: string) {
    return this.http.post<{ message: string }>(`${API_URL}/auth/register`, { name, email, password, flatId, phone, residentType });
  }
  logout() { localStorage.removeItem('user'); this.user.set(null); this.router.navigate(['/login']); }
  private save(r: AuthResult) { localStorage.setItem('user', JSON.stringify(r)); this.user.set(r); }
}
