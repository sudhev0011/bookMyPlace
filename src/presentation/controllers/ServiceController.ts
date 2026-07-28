import { NextFunction, Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/AuthMiddleware.js';
import { ServiceService } from '../../services/ServiceService.js';
import ResponseHandler from '../../utils/ResponseHandler.js';
import HTTP_STATUS from '../../utils/httpStatusCodes.js';
import { SERVICE_SUCCESS_MESSAGES } from '../../utils/messages.js';
import { AppError } from '../../utils/AppError.js';

export class ServiceController {
  constructor(private serviceService: ServiceService) {}

  public create = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const adminId = req.user!.userId;
      const service = await this.serviceService.createService({ ...req.body, createdBy: adminId });
      ResponseHandler.success(
        res, 
        SERVICE_SUCCESS_MESSAGES.SERVICE_CREATED, 
        HTTP_STATUS.CREATED, 
        service
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create service.';
      next(new AppError(message, HTTP_STATUS.BAD_REQUEST));
    }
  };

  public getById = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const service = await this.serviceService.getServiceById(req.params.id as string);
      ResponseHandler.success(
        res, 
        SERVICE_SUCCESS_MESSAGES.SERVICE_FETCHED, 
        HTTP_STATUS.OK, 
        service
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Service not found.';
      next(new AppError(message, HTTP_STATUS.NOT_FOUND));
    }
  };

  public searchAndFilter = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { search, categoryId, district, minPrice, maxPrice, startDate, endDate, page, limit } = req.query;

      const result = await this.serviceService.searchAndFilterServices({
        search: search as string,
        categoryId: categoryId as string,
        district: district as string,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
      });

      ResponseHandler.success(
        res, 
        SERVICE_SUCCESS_MESSAGES.SERVICES_FETCHED, 
        HTTP_STATUS.OK, 
        result
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to search services.';
      next(new AppError(message, HTTP_STATUS.INTERNAL_SERVER_ERROR));
    }
  };

  public update = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const adminId = req.user!.userId;
      const updated = await this.serviceService.updateService(req.params.id as string, adminId, req.body);
      ResponseHandler.success(
        res, 
        SERVICE_SUCCESS_MESSAGES.SERVICE_UPDATED, 
        HTTP_STATUS.OK, 
        updated
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update service.';
      next(new AppError(message, HTTP_STATUS.BAD_REQUEST));
    }
  };

  public delete = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const adminId = req.user!.userId;
      await this.serviceService.deleteService(req.params.id as string, adminId);
      ResponseHandler.success(
        res, 
        'Service deleted successfully', 
        HTTP_STATUS.OK
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete service.';
      next(new AppError(message, HTTP_STATUS.BAD_REQUEST));
    }
  };
}