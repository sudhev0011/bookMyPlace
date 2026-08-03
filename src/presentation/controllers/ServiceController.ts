import { NextFunction, Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/AuthMiddleware.js';
import { CreateServiceUseCase } from '../../application/usecase/service/create-service.usecase.js';
import { GetServiceDetailsUseCase } from '../../application/usecase/service/get-service-details.usecase.js';
import { SearchServicesUseCase } from '../../application/usecase/service/search-services.usecase.js';
import { UpdateServiceUseCase } from '../../application/usecase/service/update-service.usecase.js';
import { DeleteServiceUseCase } from '../../application/usecase/service/delete-service.usecase.js';
import { ListServicesByOwnerUseCase } from '../../application/usecase/service/list-services-by-owner.usecase.js';
import ResponseHandler from '../../utils/ResponseHandler.js';
import HTTP_STATUS from '../../utils/httpStatusCodes.js';
import { SERVICE_SUCCESS_MESSAGES } from '../../utils/messages.js';
import { AppError } from '../../utils/AppError.js';

export class ServiceController {
  constructor(
    private createServiceUseCase: CreateServiceUseCase,
    private getServiceDetailsUseCase: GetServiceDetailsUseCase,
    private searchServicesUseCase: SearchServicesUseCase,
    private updateServiceUseCase: UpdateServiceUseCase,
    private deleteServiceUseCase: DeleteServiceUseCase,
    private listServicesByOwnerUseCase: ListServicesByOwnerUseCase
  ) {}

  public create = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const adminId = req.user!.userId;
      const service = await this.createServiceUseCase.execute({ ...req.body, adminId });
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
      const service = await this.getServiceDetailsUseCase.execute(req.params.id as string);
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
      // If client requests services owned by them (as owner), use ListServicesByOwnerUseCase
      if (req.query.as === 'owner') {
        if (!req.user) {
          throw new AppError('Authentication required to list owned services', HTTP_STATUS.UNAUTHORIZED);
        }
        const services = await this.listServicesByOwnerUseCase.execute(req.user.userId);
        ResponseHandler.success(
          res,
          SERVICE_SUCCESS_MESSAGES.SERVICES_FETCHED,
          HTTP_STATUS.OK,
          services
        );
        return;
      }

      // Otherwise search and filter
      const page = req.query.page ? Number(req.query.page) : 1;
      const limit = req.query.limit ? Number(req.query.limit) : 10;
      const { search, categoryId, city, district, minPrice, maxPrice, availableOn, startDate } = req.query;

      const filters: any = {};
      if (categoryId) filters.categoryId = categoryId;
      if (req.query.adminId) filters.adminId = req.query.adminId;
      if (city || district) filters.city = city || district;
      if (minPrice) filters.minPrice = Number(minPrice);
      if (maxPrice) filters.maxPrice = Number(maxPrice);
      if (search) filters.keyword = search;
      
      const filterDate = availableOn || startDate;
      if (filterDate) {
        filters.availableOn = new Date(filterDate as string);
      }

      const result = await this.searchServicesUseCase.execute({
        filters,
        page,
        limit,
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
      const updated = await this.updateServiceUseCase.execute({
        serviceId: req.params.id as string,
        requestingAdminId: adminId,
        ...req.body
      });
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
      await this.deleteServiceUseCase.execute(req.params.id as string, adminId);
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