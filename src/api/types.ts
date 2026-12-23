export interface Ground {
  id: string;
  name: string;
}

export interface ParkingWindow {
  id: string;
  groundId: string;
  /** ISO timestamp with the IST offset. */
  startsAt: string;
  capacity: number;
  remaining: number;
}

export interface BookingRequest {
  windowId: string;
  name: string;
  phone: string;
  /** One per space, so the length is also the number of spaces booked. */
  vehicleNumbers: string[];
}

export type BookingStatus = 'confirmed' | 'cancelled';

export interface Booking {
  id: string;
  windowId: string;
  groundId: string;
  startsAt: string;
  name: string;
  phone: string;
  vehicleNumbers: string[];
  status: BookingStatus;
}

export interface ParkingApi {
  getGrounds: () => Promise<Ground[]>;
  /** `date` is a YYYY-MM-DD date in India. */
  getWindows: (groundId: string, date: string) => Promise<ParkingWindow[]>;
  createBooking: (request: BookingRequest) => Promise<Booking>;
  getBookings: (phone: string) => Promise<Booking[]>;
  cancelBooking: (bookingId: string) => Promise<Booking>;
}
