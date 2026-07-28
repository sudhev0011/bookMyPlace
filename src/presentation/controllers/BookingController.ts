import { NextFunction, Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/AuthMiddleware.js';
import { BookingService } from '../../services/BookingService.js';
import ResponseHandler from '../../utils/ResponseHandler.js';
import HTTP_STATUS from '../../utils/httpStatusCodes.js';
import { BOOKING_SUCCESS_MESSAGES } from '../../utils/messages.js';
import { AppError } from '../../utils/AppError.js';

export class BookingController {
  constructor(private bookingService: BookingService) {}

  public create = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const { serviceId, startDate, endDate } = req.body;

      const booking = await this.bookingService.createBooking({
        userId,
        serviceId,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      });

      ResponseHandler.success(
        res, 
        BOOKING_SUCCESS_MESSAGES.BOOKING_CONFIRMED, 
        HTTP_STATUS.CREATED, 
        booking
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Booking failed.';
      next(new AppError(message, HTTP_STATUS.BAD_REQUEST));
    }
  };

  public getMyBookings = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const bookings = await this.bookingService.getUserBookings(userId);
      ResponseHandler.success(
        res, 
        BOOKING_SUCCESS_MESSAGES.BOOKINGS_FETCHED, 
        HTTP_STATUS.OK, 
        bookings
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch bookings.';
      next(new AppError(message, HTTP_STATUS.INTERNAL_SERVER_ERROR));
    }
  };

  public getAdminBookings = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const adminId = req.user!.userId;
      const bookings = await this.bookingService.getAdminBookings(adminId);
      ResponseHandler.success(
        res, 
        BOOKING_SUCCESS_MESSAGES.BOOKINGS_FETCHED, 
        HTTP_STATUS.OK, 
        bookings
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch admin bookings.';
      next(new AppError(message, HTTP_STATUS.INTERNAL_SERVER_ERROR));
    }
  };
}