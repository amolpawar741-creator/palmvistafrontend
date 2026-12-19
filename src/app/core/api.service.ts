import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from './config';
import { AppNotification, Booking, Facility, FlatInfo, FlatLite, Notice, Resident, Vehicle, Visitor } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  facilities = () => this.http.get<Facility[]>(`${API_URL}/facilities`);
  saveFacility = (f: Partial<Facility>) => this.http.post<Facility>(`${API_URL}/facilities`, f);
  deleteFacility = (id: number) => this.http.delete(`${API_URL}/facilities/${id}`);

  bookings = () => this.http.get<Booking[]>(`${API_URL}/bookings`);
  book = (facilityId: number, startTime: string, endTime: string) => this.http.post(`${API_URL}/bookings`, { facilityId, startTime, endTime });
  cancelBooking = (id: number) => this.http.delete(`${API_URL}/bookings/${id}`);

  notices = () => this.http.get<Notice[]>(`${API_URL}/notices`);
  postNotice = (title: string, message: string) => this.http.post(`${API_URL}/notices`, { title, message });

  notifications = () => this.http.get<AppNotification[]>(`${API_URL}/notifications`);
  markRead = (id: number) => this.http.post(`${API_URL}/notifications/${id}/read`, {});

  visitors = () => this.http.get<Visitor[]>(`${API_URL}/visitors`);
  addVisitor = (v: any) => this.http.post<Visitor>(`${API_URL}/visitors`, v);
  respondVisitor = (id: number, approve: boolean) => this.http.post(`${API_URL}/visitors/${id}/respond`, { approve });
  visitorEnter = (id: number) => this.http.post(`${API_URL}/visitors/${id}/enter`, {});
  visitorExit = (id: number) => this.http.post(`${API_URL}/visitors/${id}/exit`, {});
  addWatchman = (name: string, email: string, password: string) => this.http.post(`${API_URL}/auth/watchman`, { name, email, password });

  vehicles = () => this.http.get<Vehicle[]>(`${API_URL}/vehicles`);
  addVehicle = (v: Partial<Vehicle>) => this.http.post<Vehicle>(`${API_URL}/vehicles`, v);
  deleteVehicle = (id: number) => this.http.delete(`${API_URL}/vehicles/${id}`);
  flatsLookup = () => this.http.get<FlatLite[]>(`${API_URL}/flats/lookup`);
  flats = () => this.http.get<FlatInfo[]>(`${API_URL}/flats`);
  addFlat = (number: string, block: string) => this.http.post(`${API_URL}/flats`, { number, block });
  bulkFlats = (block: string, floors: number, flatsPerFloor: number) => this.http.post<{ created: number }>(`${API_URL}/flats/bulk`, { block, floors, flatsPerFloor });
  deleteFlat = (id: number) => this.http.delete(`${API_URL}/flats/${id}`);
  residents = () => this.http.get<Resident[]>(`${API_URL}/residents`);
  addResident = (r: any) => this.http.post(`${API_URL}/residents`, r);
  setApproval = (id: number, approved: boolean) => this.http.post(`${API_URL}/residents/${id}/approval`, { approved });
  notifyVehicle = (number: string, message: string) => this.http.post(`${API_URL}/vehicles/notify`, { number, message });
}
