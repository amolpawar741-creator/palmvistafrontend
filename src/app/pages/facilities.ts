import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { Facility } from '../core/models';

@Component({
  selector: 'app-facilities', imports: [FormsModule, RouterLink],
  template: `
    <h2>Facilities</h2>
    @for (f of items(); track f.id) {
      @if (f.isActive) {
        <div class="card row">
          <div><b>{{ f.name }}</b><div class="muted">{{ f.description }}</div>
            <div class="muted">🕒 {{ f.openTime }} - {{ f.closeTime }} · Capacity {{ f.capacity }}</div></div>
          <div>
            <a routerLink="/bookings" [queryParams]="{ f: f.id }"><button>Book</button></a>
            @if (auth.isAdmin()) { <button class="danger" (click)="remove(f)">✕</button> }
          </div>
        </div>
      }
    }
    @if (auth.isAdmin()) {
      <div class="card"><h3>Add facility</h3>
        <input placeholder="Name" [(ngModel)]="form.name" />
        <input placeholder="Description" [(ngModel)]="form.description" />
        <input type="number" placeholder="Capacity per slot" [(ngModel)]="form.capacity" />
        <input type="time" [(ngModel)]="form.openTime" /> <input type="time" [(ngModel)]="form.closeTime" />
        <button (click)="add()">Add</button>
      </div>
    }`
})
export class FacilitiesComponent {
  private api = inject(ApiService); auth = inject(AuthService);
  items = signal<Facility[]>([]);
  form: Partial<Facility> = { capacity: 1, openTime: '06:00', closeTime: '22:00', isActive: true, description: '' };
  constructor() { this.load(); }
  load() { this.api.facilities().subscribe(r => this.items.set(r)); }
  add() { this.api.saveFacility(this.form).subscribe(() => { this.form = { capacity: 1, openTime: '06:00', closeTime: '22:00', isActive: true, description: '' }; this.load(); }); }
  remove(f: Facility) { if (confirm(`Remove ${f.name}?`)) this.api.deleteFacility(f.id).subscribe(() => this.load()); }
}
