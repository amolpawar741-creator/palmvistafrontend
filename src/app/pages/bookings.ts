import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { Booking, Facility } from '../core/models';

@Component({
  selector: 'app-bookings', imports: [FormsModule, DatePipe],
  template: `
    <div class="card"><h3>New booking</h3>
      <select [(ngModel)]="facilityId">
        <option [ngValue]="0">Select facility</option>
        @for (f of facilities(); track f.id) { @if (f.isActive) { <option [ngValue]="f.id">{{ f.name }}</option> } }
      </select>
      <label class="muted">Start</label><input type="datetime-local" [(ngModel)]="start" />
      <label class="muted">End</label><input type="datetime-local" [(ngModel)]="end" />
      @if (error()) { <p class="error">{{ error() }}</p> }
      <button (click)="book()">Confirm booking</button>
    </div>
    <h2>{{ auth.isAdmin() ? 'All bookings' : 'My bookings' }}</h2>
    @for (b of bookings(); track b.id) {
      <div class="card row">
        <div><b>{{ b.facilityName }}</b> <span class="muted">({{ b.status }})</span>
          <div class="muted">{{ b.startTime + 'Z' | date:'dd MMM, HH:mm' }} → {{ b.endTime + 'Z' | date:'HH:mm' }}</div>
          @if (auth.isAdmin()) { <div class="muted">{{ b.userName }} · {{ b.flatNo }}</div> }</div>
        @if (b.status === 'Confirmed') { <button class="danger" (click)="cancel(b)">Cancel</button> }
      </div>
    }`
})
export class BookingsComponent {
  private api = inject(ApiService); auth = inject(AuthService); private route = inject(ActivatedRoute);
  facilities = signal<Facility[]>([]); bookings = signal<Booking[]>([]); error = signal('');
  facilityId = Number(this.route.snapshot.queryParamMap.get('f') ?? 0); start = ''; end = '';
  constructor() { this.api.facilities().subscribe(r => this.facilities.set(r)); this.load(); }
  load() { this.api.bookings().subscribe(r => this.bookings.set(r)); }
  book() {
    this.error.set('');
    if (!this.facilityId || !this.start || !this.end) return this.error.set('Select facility, start and end');
    this.api.book(this.facilityId, new Date(this.start).toISOString(), new Date(this.end).toISOString())
      .subscribe({ next: () => this.load(), error: e => this.error.set(e.error?.error ?? 'Failed') });
  }
  cancel(b: Booking) { this.api.cancelBooking(b.id).subscribe(() => this.load()); }
}
