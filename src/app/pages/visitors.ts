import { Component, effect, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { NotificationService } from '../core/notification.service';
import { FlatLite, Visitor } from '../core/models';

@Component({
  selector: 'app-visitors', imports: [FormsModule, DatePipe],
  template: `
    @if (role() !== 'Resident') {
      <div class="card"><h3>New visitor entry</h3>
        <input placeholder="Visitor name" [(ngModel)]="f.name" />
        <input placeholder="Phone" [(ngModel)]="f.phone" />
        <input placeholder="Purpose (guest, delivery, cab...)" [(ngModel)]="f.purpose" />
        <input list="flatlist" placeholder="Flat to visit (type e.g. A-101)" [(ngModel)]="flatNumber" />
        <datalist id="flatlist">@for (x of flats(); track x.id) { <option [value]="x.number"></option> }</datalist>
        <input placeholder="Vehicle no (optional)" [(ngModel)]="f.vehicleNo" />
        @if (error()) { <p class="error">{{ error() }}</p> }
        @if (info()) { <p class="ok">{{ info() }}</p> }
        <button (click)="submit()">Send to flat owner</button>
      </div>
    }
    <h2>{{ role() === 'Resident' ? 'Visitors to my flat' : 'Visitor log' }}</h2>
    @for (v of items(); track v.id) {
      <div class="card">
        <div class="row"><b>{{ v.name }}</b> <span class="pill" [class]="'pill ' + v.status">{{ v.status }}</span></div>
        <div class="muted">Flat {{ v.flatNo }} · {{ v.purpose || 'Visit' }} · {{ v.phone }}</div>
        @if (v.vehicleNo) { <div class="muted">🚗 {{ v.vehicleNo }}</div> }
        <div class="muted">{{ v.createdAt + 'Z' | date:'dd MMM, HH:mm' }}</div>
        @if (role() === 'Resident' && v.status === 'Pending') {
          <button (click)="respond(v, true)">✅ Allow</button> <button class="danger" (click)="respond(v, false)">❌ Deny</button>
        }
        @if (role() !== 'Resident') {
          @if (v.status === 'Approved') { <button (click)="enter(v)">Mark entered</button> }
          @if (v.status === 'Inside') { <button class="ghost" (click)="exit(v)">Mark exit</button> }
        }
      </div>
    } @empty { <p class="muted">No visitors yet.</p> }

    @if (auth.isAdmin()) {
      <div class="card"><h3>Add watchman login</h3>
        <input placeholder="Name" [(ngModel)]="w.name" /><input placeholder="Email" [(ngModel)]="w.email" />
        <input type="password" placeholder="Password" [(ngModel)]="w.password" />
        @if (wMsg()) { <p class="muted">{{ wMsg() }}</p> }
        <button (click)="addWatchman()">Create watchman</button></div>
    }`
})
export class VisitorsComponent {
  private api = inject(ApiService); auth = inject(AuthService); private notif = inject(NotificationService);
  items = signal<Visitor[]>([]); error = signal(''); info = signal(''); wMsg = signal('');
  role = () => this.auth.user()?.role;
  f: any = {}; flatNumber = ""; flats = signal<FlatLite[]>([]); w = { name: '', email: '', password: '' };
  constructor() {
    this.api.flatsLookup().subscribe(r => this.flats.set(r));
    // reload whenever a new live notification arrives (e.g. owner approved)
    effect(() => { this.notif.items(); this.load(); });
  }
  load() { this.api.visitors().subscribe(r => this.items.set(r)); }
  submit() {
    this.error.set(''); this.info.set('');
    const flat = this.flats().find(x => x.number === this.flatNumber.trim().toUpperCase());
    if (!flat) { this.error.set('Flat not found. Pick a flat number from the list.'); return; }
    this.api.addVisitor({ ...this.f, flatId: flat.id }).subscribe({
      next: () => { this.f = {}; this.flatNumber = ''; this.info.set('Flat owner notified. Waiting for approval...'); this.load(); },
      error: e => this.error.set(e.error?.error ?? 'Failed')
    });
  }
  respond(v: Visitor, ok: boolean) { this.api.respondVisitor(v.id, ok).subscribe({ next: () => this.load(), error: e => alert(e.error?.error ?? 'Failed') }); }
  enter(v: Visitor) { this.api.visitorEnter(v.id).subscribe({ next: () => this.load(), error: e => alert(e.error?.error ?? 'Failed') }); }
  exit(v: Visitor) { this.api.visitorExit(v.id).subscribe({ next: () => this.load(), error: e => alert(e.error?.error ?? 'Failed') }); }
  addWatchman() {
    this.api.addWatchman(this.w.name, this.w.email, this.w.password).subscribe({
      next: () => { this.wMsg.set('Watchman created'); this.w = { name: '', email: '', password: '' }; },
      error: e => this.wMsg.set(e.error?.error ?? 'Failed')
    });
  }
}
