export type BookingStatus = 'confirmed' | 'cancelled';

export interface IBooking {
  id?: string;
  userId: string;
  serviceId: string;
  startDate: Date;
  endDate: Date;
  totalDays: number;
  totalPrice: number;
  status: BookingStatus;
  createdAt?: Date;
  service?: any;
  user?: any;
}