import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/AuthMiddleware.js';
import { BookingService } from '../../services/BookingService.js';

export class BookingController {
  constructor(private bookingService: BookingService) {}

  public create = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      if (req.user!.role === 'admin') {
        res.status(403).json({ message: 'Administrators are not allowed to book services.' });
        return;
      }

      const userId = req.user!.userId;
      const { serviceId, startDate, endDate } = req.body;

      const booking = await this.bookingService.createBooking({
        userId,
        serviceId,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      });

      res.status(201).json(booking);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  };

  public getMyBookings = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const bookings = await this.bookingService.getUserBookings(userId);
      res.json(bookings);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  };

  public getAdminBookings = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const adminId = req.user!.userId;
      const bookings = await this.bookingService.getAdminBookings(adminId);
      res.json(bookings);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  };
}