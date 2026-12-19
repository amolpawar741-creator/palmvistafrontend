import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { Notice } from '../core/models';

@Component({
  selector: 'app-notices', imports: [FormsModule, DatePipe],
  template: `
    @if (auth.isAdmin()) {
      <div class="card"><h3>Post notice (notifies all residents)</h3>
        <input placeholder="Title" [(ngModel)]="title" />
        <textarea rows="3" placeholder="Message" [(ngModel)]="message"></textarea>
        <button (click)="post()">Publish</button></div>
    }
    <h2>Notice board</h2>
    @for (n of items(); track n.id) {
      <div class="card"><b>{{ n.title }}</b><div>{{ n.message }}</div><div class="muted">{{ n.createdAt + 'Z' | date:'dd MMM yyyy, HH:mm' }}</div></div>
    } @empty { <p class="muted">No notices yet.</p> }`
})
export class NoticesComponent {
  private api = inject(ApiService); auth = inject(AuthService);
  items = signal<Notice[]>([]); title = ''; message = '';
  constructor() { this.load(); }
  load() { this.api.notices().subscribe(r => this.items.set(r)); }
  post() { if (!this.title) return; this.api.postNotice(this.title, this.message).subscribe(() => { this.title = this.message = ''; this.load(); }); }
}
