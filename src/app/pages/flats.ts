import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { FlatInfo, Resident } from '../core/models';

@Component({
  selector: 'app-flats', imports: [FormsModule],
  template: `
    <h2>Flats & residents</h2>
    @if (msg()) { <p class="ok">{{ msg() }}</p> }
    @if (error()) { <p class="error">{{ error() }}</p> }

    @if (pending().length) {
      <div class="card"><h3>⏳ Waiting for approval</h3>
        @for (r of pending(); track r.id) {
          <div class="row" style="margin-bottom:8px"><div><b>{{ r.name }}</b> <span class="muted">{{ r.residentType }} · Flat {{ r.flatNo }} · {{ r.phone }}</span></div>
            <div><button (click)="approve(r, true)">Approve</button> <button class="danger" (click)="approve(r, false)">✕</button></div></div>
        }
      </div>
    }

    <div class="card"><h3>Generate flats</h3>
      <div class="muted">Block A, 5 floors, 4 flats/floor creates A-101 … A-504</div>
      <input placeholder="Block / wing (e.g. A)" [(ngModel)]="bulk.block" />
      <input type="number" placeholder="Floors" [(ngModel)]="bulk.floors" />
      <input type="number" placeholder="Flats per floor" [(ngModel)]="bulk.perFloor" />
      <button (click)="generate()">Generate</button>
      <hr><input placeholder="Or add one flat (e.g. B-1203)" [(ngModel)]="single" /><button class="ghost" (click)="addSingle()">Add flat</button>
    </div>

    <div class="card"><h3>Add owner / tenant</h3>
      <input placeholder="Name" [(ngModel)]="r.name" /><input placeholder="Mobile" [(ngModel)]="r.phone" />
      <input placeholder="Email (login)" [(ngModel)]="r.email" /><input type="password" placeholder="Temporary password" [(ngModel)]="r.password" />
      <select [(ngModel)]="r.flatId"><option [ngValue]="0">Select flat</option>@for (f of flats(); track f.id) { <option [ngValue]="f.id">{{ f.number }}</option> }</select>
      <select [(ngModel)]="r.residentType"><option>Owner</option><option>Tenant</option></select>
      <button (click)="addResident()">Add resident</button>
    </div>

    <h3>All flats ({{ flats().length }})</h3>
    @for (f of flats(); track f.id) {
      <div class="card">
        <div class="row"><b>{{ f.number }}</b>
          @if (residentsOf(f.id).length === 0) { <button class="danger" (click)="removeFlat(f)">Delete</button> }</div>
        @for (x of residentsOf(f.id); track x.id) {
          <div class="row muted"><span>{{ x.name }} ({{ x.residentType }}) · {{ x.phone }} @if (!x.isApproved) { <i>· blocked/pending</i> }</span>
            <button class="ghost" (click)="approve(x, !x.isApproved)">{{ x.isApproved ? 'Block' : 'Approve' }}</button></div>
        } @empty { <div class="muted">No resident linked yet</div> }
      </div>
    }`
})
export class FlatsComponent {
  private api = inject(ApiService);
  flats = signal<FlatInfo[]>([]); residents = signal<Resident[]>([]); msg = signal(''); error = signal('');
  pending = computed(() => this.residents().filter(x => !x.isApproved));
  bulk = { block: '', floors: 5, perFloor: 4 }; single = '';
  r = { name: '', phone: '', email: '', password: '', flatId: 0, residentType: 'Owner' };
  constructor() { this.load(); }
  residentsOf(id: number) { return this.residents().filter(x => x.flatId === id); }
  load() { this.api.flats().subscribe(x => this.flats.set(x)); this.api.residents().subscribe(x => this.residents.set(x)); }
  private ok(m: string) { this.error.set(''); this.msg.set(m); this.load(); }
  private fail(e: any) { this.msg.set(''); this.error.set(e.error?.error ?? 'Failed'); }
  generate() { this.api.bulkFlats(this.bulk.block, this.bulk.floors, this.bulk.perFloor).subscribe({ next: x => this.ok(`${x.created} flats created`), error: e => this.fail(e) }); }
  addSingle() { this.api.addFlat(this.single, this.single.split('-')[0]).subscribe({ next: () => { this.single = ''; this.ok('Flat added'); }, error: e => this.fail(e) }); }
  addResident() {
    this.api.addResident(this.r).subscribe({ next: () => { this.r = { name: '', phone: '', email: '', password: '', flatId: 0, residentType: 'Owner' }; this.ok('Resident added'); }, error: e => this.fail(e) });
  }
  approve(x: Resident, v: boolean) { this.api.setApproval(x.id, v).subscribe({ next: () => this.ok(v ? 'Approved' : 'Blocked'), error: e => this.fail(e) }); }
  removeFlat(f: FlatInfo) { if (confirm(`Delete flat ${f.number}?`)) this.api.deleteFlat(f.id).subscribe({ next: () => this.ok('Deleted'), error: e => this.fail(e) }); }
}
