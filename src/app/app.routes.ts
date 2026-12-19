import { Routes } from '@angular/router';
import { adminGuard, authGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./pages/login').then(m => m.LoginComponent) },
  { path: 'facilities', canActivate: [authGuard], loadComponent: () => import('./pages/facilities').then(m => m.FacilitiesComponent) },
  { path: 'bookings', canActivate: [authGuard], loadComponent: () => import('./pages/bookings').then(m => m.BookingsComponent) },
  { path: 'notices', canActivate: [authGuard], loadComponent: () => import('./pages/notices').then(m => m.NoticesComponent) },
  { path: 'notifications', canActivate: [authGuard], loadComponent: () => import('./pages/notifications').then(m => m.NotificationsComponent) },
  { path: 'visitors', canActivate: [authGuard], loadComponent: () => import('./pages/visitors').then(m => m.VisitorsComponent) },
  { path: 'vehicles', canActivate: [authGuard], loadComponent: () => import('./pages/vehicles').then(m => m.VehiclesComponent) },
  { path: 'flats', canActivate: [authGuard, adminGuard], loadComponent: () => import('./pages/flats').then(m => m.FlatsComponent) },
  { path: '', pathMatch: 'full', redirectTo: 'facilities' },
  { path: '**', redirectTo: 'facilities' }
];
