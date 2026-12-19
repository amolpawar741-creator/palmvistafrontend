import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { Vehicle } from '../core/models';

@Component({
  selector: 'app-vehicles', imports: [FormsModule],
  template: `
    <div class="card"><h3>🚨 Notify a vehicle owner</h3>
      <div class="muted">Vehicle blocking your way? Enter its number - the owner gets an alert (your flat number is shared, theirs is not).</div>
      <input placeholder="Vehicle number (e.g. MH12 AB 1234)" [(ngModel)]="nNumber" />
      <input placeholder="Message (optional)" [(ngModel)]="nMessage" />
      @if (nMsg()) { <p [class]="nOk() ? 'ok' : 'error'">{{ nMsg() }}</p> }
      <button (click)="notify()">Notify owner</button>
    </div>

    @if (auth.user()?.role !== 'Watchman') {
      <div class="card"><h3>Register my vehicle</h3>
        <input placeholder="Vehicle number" [(ngModel)]="v.number" />
        <select [(ngModel)]="v.type"><option>Car</option><option>Bike</option><option>Other</option></select>
        <input placeholder="Model / colour (optional)" [(ngModel)]="v.model" />
        <input placeholder="Parking slot (optional)" [(ngModel)]="v.parkingSlot" />
        @if (error()) { <p class="error">{{ error() }}</p> }
        <button (click)="add()">Register</button>
      </div>
      <h2>My vehicles</h2>
      @for (x of items(); track x.id) {
        <div class="card row"><div><b>{{ x.number }}</b> <span class="muted">{{ x.type }} · {{ x.model }} {{ x.parkingSlot ? '· Slot ' + x.parkingSlot : '' }}</span></div>
          <button class="danger" (click)="remove(x)">✕</button></div>
      } @empty { <p class="muted">No vehicles registered.</p> }
    }`
})
export class VehiclesComponent {
  private api = inject(ApiService); auth = inject(AuthService);
  items = signal<Vehicle[]>([]); error = signal(''); nMsg = signal(''); nOk = signal(false);
  v: Partial<Vehicle> = { type: 'Car', model: '', parkingSlot: '' }; nNumber = ''; nMessage = '';
  constructor() { if (this.auth.user()?.role !== 'Watchman') this.load(); }
  load() { this.api.vehicles().subscribe(r => this.items.set(r)); }
  add() {
    this.error.set('');
    this.api.addVehicle(this.v).subscribe({ next: () => { this.v = { type: 'Car', model: '', parkingSlot: '' }; this.load(); }, error: e => this.error.set(e.error?.error ?? 'Failed') });
  }
  remove(x: Vehicle) { if (confirm(`Remove ${x.number}?`)) this.api.deleteVehicle(x.id).subscribe(() => this.load()); }
  notify() {
    this.api.notifyVehicle(this.nNumber, this.nMessage).subscribe({
      next: () => { this.nOk.set(true); this.nMsg.set('Owner notified ✔'); this.nNumber = this.nMessage = ''; },
      error: e => { this.nOk.set(false); this.nMsg.set(e.error?.error ?? 'Failed'); }
    });
  }
}
