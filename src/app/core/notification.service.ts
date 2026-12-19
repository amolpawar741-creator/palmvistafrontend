import { Injectable, computed, inject, signal } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';
import { HUB_URL } from './config';
import { AppNotification } from './models';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private hub?: signalR.HubConnection;
  readonly items = signal<AppNotification[]>([]);
  readonly unread = computed(() => this.items().filter(n => !n.isRead).length);

  async start() {
    if (this.hub) return;
    this.api.notifications().subscribe(n => this.items.set(n));
    this.hub = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL, { accessTokenFactory: () => this.auth.token ?? '' })
      .withAutomaticReconnect().build();
    this.hub.on('notification', (n: AppNotification) => { this.items.update(l => [n, ...l]); this.showLocal(n); });
    try { await this.hub.start(); } catch (e) { console.warn('SignalR failed', e); }
    if (Capacitor.isNativePlatform()) { try { await LocalNotifications.requestPermissions(); } catch { } }
  }

  async stop() { await this.hub?.stop(); this.hub = undefined; this.items.set([]); }

  markRead(n: AppNotification) {
    if (n.isRead) return;
    this.api.markRead(n.id).subscribe(() => this.items.update(l => l.map(x => x.id === n.id ? { ...x, isRead: true } : x)));
  }

  private async showLocal(n: AppNotification) {
    if (!Capacitor.isNativePlatform()) return;
    try { await LocalNotifications.schedule({ notifications: [{ id: n.id, title: n.title, body: n.message }] }); } catch { }
  }
}
