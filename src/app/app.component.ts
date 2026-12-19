import { Component, computed, effect, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';
import { NotificationService } from './core/notification.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    @if (auth.isLoggedIn()) {
      <header class="bar row">
        <b>🏢 My Building</b>
        <span class="muted">{{ auth.user()?.name }} ({{ auth.user()?.role }}) <a href="#" (click)="$event.preventDefault(); logout()">Logout</a></span>
      </header>
    }
    <main><router-outlet /></main>
    @if (auth.isLoggedIn()) {
      <nav class="tabs">
        @if (!isWatchman()) {
          <a routerLink="/facilities" routerLinkActive="on">🏊<span>Facilities</span></a>
          <a routerLink="/bookings" routerLinkActive="on">📅<span>Bookings</span></a>
        }
        <a routerLink="/visitors" routerLinkActive="on">🚪<span>Visitors</span></a>
        <a routerLink="/vehicles" routerLinkActive="on">🚗<span>Vehicles</span></a>
        @if (auth.isAdmin()) { <a routerLink="/flats" routerLinkActive="on">🏠<span>Flats</span></a> }
        <a routerLink="/notices" routerLinkActive="on">📢<span>Notices</span></a>
        <a routerLink="/notifications" routerLinkActive="on">🔔<span>Alerts @if (notif.unread() > 0) { <i class="badge">{{ notif.unread() }}</i> }</span></a>
      </nav>
    }`,
  styles: [`
    .bar { background:#1e3a8a; color:#fff; padding:12px 16px; } .bar a { color:#bfdbfe; margin-left:8px; }
    .tabs { position:fixed; bottom:0; left:0; right:0; display:flex; background:#fff; border-top:1px solid #e2e8f0; }
    .tabs a { flex:1; display:flex; flex-direction:column; align-items:center; padding:8px 2px; text-decoration:none; color:#475569; font-size:1.2rem; }
    .tabs a span { font-size:.65rem; } .tabs a.on { color:#2563eb; font-weight:600; }
    .badge { background:#dc2626; color:#fff; border-radius:10px; padding:0 5px; font-style:normal; }`]
})
export class AppComponent {
  auth = inject(AuthService);
  notif = inject(NotificationService);
  isWatchman = computed(() => this.auth.user()?.role === 'Watchman');
  constructor() { effect(() => { this.auth.isLoggedIn() ? this.notif.start() : this.notif.stop(); }); }
  logout() { this.auth.logout(); }
}
