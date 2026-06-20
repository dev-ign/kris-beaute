export type AvailabilityReason = 'past' | 'monday' | 'admin-day' | 'holiday' | 'blocked';

export interface BookingRecord {
  service: string;
  date: string;
  time: string;
  name: string;
  email: string;
  phone: string;
}

export interface BookingService {
  id: string;
  name: string;
  price: string;
  desc: string;
  longDescription: string;
  duration: string;
  tag: string;
  image: string;
  alt: string;
  bg: string;
  includes: string[];
  preparation: string;
  calendlyEventTypeUri?: string;
}

export interface TimeSlot {
  id: string;
  label: string;
}

export interface DayAvailability {
  dateKey: string;
  available: boolean;
  isToday: boolean;
  reason?: AvailabilityReason;
}

export interface MonthAvailability {
  monthKey: string;
  days: DayAvailability[];
}

export interface BookingRequestResult {
  requestId: string;
  status: 'received';
}

export interface SchedulingAdapter {
  getServices(): Promise<BookingService[]>;
  getMonthAvailability(month: Date): Promise<MonthAvailability>;
  getTimeSlots(dateKey: string, serviceId: string): Promise<TimeSlot[]>;
  submitRequest(booking: BookingRecord): Promise<BookingRequestResult>;
}

