import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ApiService } from '../core/api.service';
import { NotificationService } from '../core/notification.service';
import { AppNotification } from '../core/models';

@Component({
  selector: 'app-notifications', imports: [DatePipe],
  template: `
    <h2>Notifications</h2>
    @for (n of notif.items(); track n.id) {
      <div class="card" [style.opacity]="n.isRead ? .7 : 1" (click)="notif.markRead(n)">
        <b>{{ n.title }}</b>@if (!n.isRead) { <span class="muted"> • new</span> }
        <div>{{ n.message }}</div>
        <div class="muted">{{ n.createdAt + 'Z' | date:'dd MMM, HH:mm' }}</div>
        @if (n.type === 'Visitor' && n.refId) {
          @if (handled()[n.id]) { <p><b>{{ handled()[n.id] }}</b></p> }
          @else {
            <button (click)="respond(n, true, $event)">✅ Allow</button>
            <button class="danger" (click)="respond(n, false, $event)">❌ Deny</button>
          }
        }
      </div>
    } @empty { <p class="muted">You're all caught up.</p> }`
})
export class NotificationsComponent {
  notif = inject(NotificationService); private api = inject(ApiService);
  handled = signal<Record<number, string>>({});
  respond(n: AppNotification, approve: boolean, ev: Event) {
    ev.stopPropagation();
    this.api.respondVisitor(n.refId!, approve).subscribe({
      next: () => { this.handled.update(h => ({ ...h, [n.id]: approve ? '✅ You allowed this visitor' : '❌ You denied this visitor' })); this.notif.markRead(n); },
      error: e => this.handled.update(h => ({ ...h, [n.id]: e.error?.error ?? 'Failed' }))
    });
  }
}
