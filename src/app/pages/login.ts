import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { FlatLite } from '../core/models';

@Component({
  selector: 'app-login', imports: [FormsModule],
  template: `
    <div class="card">
      <h2>{{ mode() === 'login' ? 'Login' : 'Resident registration' }}</h2>
      @if (mode() === 'register') {
        <input placeholder="Full name" [(ngModel)]="name" />
        <input placeholder="Mobile number" [(ngModel)]="phone" />
        <select [(ngModel)]="flatId">
          <option [ngValue]="0">Select your flat</option>
          @for (f of flats(); track f.id) { <option [ngValue]="f.id">{{ f.number }}</option> }
        </select>
        <select [(ngModel)]="residentType"><option>Owner</option><option>Tenant</option></select>
      }
      <input type="email" placeholder="Email" [(ngModel)]="email" />
      <input type="password" placeholder="Password" [(ngModel)]="password" />
      @if (error()) { <p class="error">{{ error() }}</p> }
      @if (msg()) { <p class="ok">{{ msg() }}</p> }
      <button (click)="submit()">{{ mode() === 'login' ? 'Login' : 'Request access' }}</button>
      <button class="ghost" (click)="toggle()">{{ mode() === 'login' ? 'New resident? Register' : 'Back to login' }}</button>
    </div>`
})
export class LoginComponent {
  private auth = inject(AuthService); private api = inject(ApiService); private router = inject(Router);
  mode = signal<'login' | 'register'>('login'); error = signal(''); msg = signal('');
  flats = signal<FlatLite[]>([]);
  name = ''; phone = ''; flatId = 0; residentType = 'Owner'; email = ''; password = '';

  toggle() {
    this.error.set(''); this.msg.set('');
    this.mode.set(this.mode() === 'login' ? 'register' : 'login');
    if (this.mode() === 'register' && this.flats().length === 0) this.api.flatsLookup().subscribe(r => this.flats.set(r));
  }

  submit() {
    this.error.set(''); this.msg.set('');
    if (this.mode() === 'login') {
      this.auth.login(this.email, this.password).subscribe({
        next: r => this.router.navigate([r.role === 'Watchman' ? '/visitors' : '/facilities']),
        error: e => this.error.set(e.error?.error ?? 'Login failed')
      });
    } else {
      if (!this.flatId) { this.error.set('Please select your flat'); return; }
      this.auth.register(this.name, this.email, this.password, this.flatId, this.phone, this.residentType).subscribe({
        next: r => { this.msg.set(r.message); this.mode.set('login'); this.password = ''; },
        error: e => this.error.set(e.error?.error ?? 'Registration failed')
      });
    }
  }
}
