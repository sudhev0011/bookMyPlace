import { NextFunction, Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/AuthMiddleware.js';
import { CreateBookingUseCase } from '../../application/usecase/booking/create-booking.usecase.js';
import { GetBookingByIdUseCase } from '../../application/usecase/booking/get-booking-by-id.usecase.js';
import { ListBookingsByOwnerUseCase } from '../../application/usecase/booking/list-booking-by-owner.usecase.js';
import { ListBookingsByUserUseCase, BookingTimeframe } from '../../application/usecase/booking/list-booking-by-user.usecase.js';
import { CancelBookingUseCase } from '../../application/usecase/booking/cancel-booking.usecase.js';
import { CompleteBookingUseCase } from '../../application/usecase/booking/complete-booking.usecase.js';
import ResponseHandler from '../../utils/ResponseHandler.js';
import HTTP_STATUS from '../../utils/httpStatusCodes.js';
import { BOOKING_SUCCESS_MESSAGES } from '../../utils/messages.js';
import { AppError } from '../../utils/AppError.js';

export class BookingController {
  constructor(
    private createBookingUseCase: CreateBookingUseCase,
    private getBookingByIdUseCase: GetBookingByIdUseCase,
    private listBookingsByOwnerUseCase: ListBookingsByOwnerUseCase,
    private listBookingsByUserUseCase: ListBookingsByUserUseCase,
    private cancelBookingUseCase: CancelBookingUseCase,
    private completeBookingUseCase: CompleteBookingUseCase
  ) {}

  public create = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const { serviceId, fromDate, toDate, startDate, endDate } = req.body;

      const resolvedFromDate = fromDate || startDate;
      const resolvedToDate = toDate || endDate;

      if (!resolvedFromDate || !resolvedToDate) {
        throw new Error('Booking dates are required (fromDate/toDate or startDate/endDate)');
      }

      const booking = await this.createBookingUseCase.execute({
        userId,
        serviceId,
        fromDate: new Date(resolvedFromDate),
        toDate: new Date(resolvedToDate),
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

  public list = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const isOwnerView = req.query.as === 'owner' || req.query.as === 'admin';

      let bookings;
      if (isOwnerView) {
        bookings = await this.listBookingsByOwnerUseCase.execute(userId);
      } else {
        const timeframe = (req.query.timeframe as BookingTimeframe) || 'all';
        bookings = await this.listBookingsByUserUseCase.execute(userId, timeframe);
      }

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

  public getById = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const booking = await this.getBookingByIdUseCase.execute(req.params.id as string, userId);
      ResponseHandler.success(
        res,
        'Booking details fetched successfully',
        HTTP_STATUS.OK,
        booking
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch booking details.';
      next(new AppError(message, HTTP_STATUS.BAD_REQUEST));
    }
  };

  public cancel = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const booking = await this.cancelBookingUseCase.execute(req.params.id as string, userId);
      ResponseHandler.success(
        res,
        'Booking cancelled successfully',
        HTTP_STATUS.OK,
        booking
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to cancel booking.';
      next(new AppError(message, HTTP_STATUS.BAD_REQUEST));
    }
  };

  public complete = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const booking = await this.completeBookingUseCase.execute(req.params.id as string, userId);
      ResponseHandler.success(
        res,
        'Booking marked as completed',
        HTTP_STATUS.OK,
        booking
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to complete booking.';
      next(new AppError(message, HTTP_STATUS.BAD_REQUEST));
    }
  };
}