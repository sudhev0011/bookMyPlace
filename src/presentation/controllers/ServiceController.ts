import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/AuthMiddleware.js';
import { ServiceService } from '../../services/ServiceService.js';

export class ServiceController {
  constructor(private serviceService: ServiceService) {}

  public create = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const adminId = req.user!.userId;
      const service = await this.serviceService.createService({ ...req.body, createdBy: adminId });
      res.status(201).json(service);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  };

  public getById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const service = await this.serviceService.getServiceById(req.params.id as string);
      res.json(service);
    } catch (error: any) {
      res.status(404).json({ message: error.message });
    }
  };

  public searchAndFilter = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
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

      res.json(result);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  };

  public update = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const adminId = req.user!.userId;
      const updated = await this.serviceService.updateService(req.params.id as string, adminId, req.body);
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  };

  public delete = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const adminId = req.user!.userId;
      await this.serviceService.deleteService(req.params.id as string, adminId);
      res.json({ message: 'Service deleted successfully' });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  };
}