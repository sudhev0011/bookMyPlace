import { NextFunction, Request, Response } from 'express';
import { CreateCategoryUseCase } from '../../application/usecase/category/create-category.usecase.js';
import { ListCategoriesUseCase } from '../../application/usecase/category/list-category.usecase.js';
import { GetCategoryByIdUseCase } from '../../application/usecase/category/get-category-by-id.usecase.js';
import { UpdateCategoryUseCase } from '../../application/usecase/category/update-category.usecase.js';
import { SetCategoryStatusUseCase } from '../../application/usecase/category/set-category.usecase.js';
import ResponseHandler from '../../utils/ResponseHandler.js';
import HTTP_STATUS from '../../utils/httpStatusCodes.js';
import { CATEGORY_SUCCESS_MESSAGES } from '../../utils/messages.js';
import { AppError } from '../../utils/AppError.js';

export class CategoryController {
  constructor(
    private createCategoryUseCase: CreateCategoryUseCase,
    private listCategoriesUseCase: ListCategoriesUseCase,
    private getCategoryByIdUseCase: GetCategoryByIdUseCase,
    private updateCategoryUseCase: UpdateCategoryUseCase,
    private setCategoryStatusUseCase: SetCategoryStatusUseCase
  ) {}

  public create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const category = await this.createCategoryUseCase.execute(req.body);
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

  public getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const activeOnly = req.query.activeOnly === 'true';
      const categories = await this.listCategoriesUseCase.execute(activeOnly);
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

  public getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const categoryId = req.params.id as string;
      const category = await this.getCategoryByIdUseCase.execute(categoryId);
      ResponseHandler.success(
        res,
        'Category fetched successfully',
        HTTP_STATUS.OK,
        category
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Category not found.';
      next(new AppError(message, HTTP_STATUS.NOT_FOUND));
    }
  };

  public update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const categoryId = req.params.id as string;
      const { name, description } = req.body;
      const category = await this.updateCategoryUseCase.execute({ categoryId, name, description });
      ResponseHandler.success(
        res,
        'Category updated successfully',
        HTTP_STATUS.OK,
        category
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update category.';
      next(new AppError(message, HTTP_STATUS.BAD_REQUEST));
    }
  };

  public setStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const categoryId = req.params.id as string;
      const { activate } = req.body;
      if (typeof activate !== 'boolean') {
        throw new Error('activate must be a boolean');
      }
      const category = await this.setCategoryStatusUseCase.execute(categoryId, activate);
      ResponseHandler.success(
        res,
        'Category status updated successfully',
        HTTP_STATUS.OK,
        category
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to set category status.';
      next(new AppError(message, HTTP_STATUS.BAD_REQUEST));
    }
  };
}