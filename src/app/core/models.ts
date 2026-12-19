export interface AuthResult { token: string; userId: number; name: string; role: string; }
export interface Facility { id: number; name: string; description: string; capacity: number; openTime: string; closeTime: string; isActive: boolean; }
export interface Booking { id: number; facilityId: number; facilityName: string; userName: string; flatNo: string; startTime: string; endTime: string; status: string; }
export interface Notice { id: number; title: string; message: string; createdAt: string; }
export interface AppNotification { id: number; title: string; message: string; isRead: boolean; createdAt: string; type: string; refId: number | null; }
export interface Visitor { id: number; name: string; phone: string; purpose: string; flatNo: string; vehicleNo: string | null; status: string; createdAt: string; respondedAt: string | null; entryTime: string | null; exitTime: string | null; }
export interface Vehicle { id: number; number: string; type: string; model: string; parkingSlot: string; }
export interface FlatLite { id: number; number: string; }
export interface FlatInfo { id: number; number: string; block: string; residentCount: number; }
export interface Resident { id: number; name: string; email: string; phone: string; flatId: number | null; flatNo: string; residentType: string; isApproved: boolean; }
