import { NextFunction, Request, Response } from 'express';
import { CategoryService } from '../../services/CategoryService.js';
import ResponseHandler from '../../utils/ResponseHandler.js';
import HTTP_STATUS from '../../utils/httpStatusCodes.js';
import { CATEGORY_SUCCESS_MESSAGES } from '../../utils/messages.js';
import { AppError } from '../../utils/AppError.js';

export class CategoryController {
  constructor(private categoryService: CategoryService) {}

  public create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const category = await this.categoryService.createCategory(req.body);
      ResponseHandler.success(
        res, 
        CATEGORY_SUCCESS_MESSAGES.CATEGORY_CREATED, 
        HTTP_STATUS.CREATED, 
        category
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create category.';
      next(new AppError(message, HTTP_STATUS.BAD_REQUEST));
    }
  };

  public getAll = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const categories = await this.categoryService.getAllCategories();
      ResponseHandler.success(
        res, 
        CATEGORY_SUCCESS_MESSAGES.CATEGORIES_FETCHED, 
        HTTP_STATUS.OK, 
        categories
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch categories.';
      next(new AppError(message, HTTP_STATUS.INTERNAL_SERVER_ERROR));
    }
  };
}