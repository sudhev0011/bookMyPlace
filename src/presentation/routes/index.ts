import { Router } from 'express';
import { ApplicationContainer } from '../../infrastructure/Di/container.js';
import { validateRequest } from '../middlewares/ValidationMiddleware.js';
import { LoginSchema, RegisterSchema } from '../validators/auth.validator.js';
import { CreateCategorySchema } from '../validators/category.validator.js';
import { CreateServiceSchema, FilterServiceSchema } from '../validators/service.validator.js';
import { CreateBookingSchema } from '../validators/booking.validator.js';

export function createRouter(container: ApplicationContainer): Router {
  const { authController, categoryController, serviceController, bookingController, authMiddleware } = container;
  const router = Router();

  // Auth Routes
  router.post('/auth/register', validateRequest(RegisterSchema), authController.register);
  router.post('/auth/login', validateRequest(LoginSchema), authController.login);
  router.post('/auth/logout', authController.logout);
  router.post('/auth/refresh', authController.refresh);
  router.get('/auth/me', authMiddleware.authenticate, authController.getMe);

  // Category Routes
  router.get('/categories', categoryController.getAll);
  router.get('/categories/:id', categoryController.getById);
  router.post(
    '/categories',
    authMiddleware.authenticate,
    authMiddleware.requireRole('admin'),
    validateRequest(CreateCategorySchema),
    categoryController.create
  );
  router.put(
    '/categories/:id',
    authMiddleware.authenticate,
    authMiddleware.requireRole('admin'),
    categoryController.update
  );
  router.patch(
    '/categories/:id/status',
    authMiddleware.authenticate,
    authMiddleware.requireRole('admin'),
    categoryController.setStatus
  );

  // Service Routes
  router.get('/services', validateRequest(FilterServiceSchema), serviceController.searchAndFilter);
  router.get('/services/:id', serviceController.getById);
  router.post(
    '/services',
    authMiddleware.authenticate,
    authMiddleware.requireRole('admin'),
    validateRequest(CreateServiceSchema),
    serviceController.create
  );
  router.put('/services/:id', authMiddleware.authenticate, authMiddleware.requireRole('admin'), serviceController.update);
  router.delete('/services/:id', authMiddleware.authenticate, authMiddleware.requireRole('admin'), serviceController.delete);

  // Booking Routes
  router.post('/bookings', authMiddleware.authenticate, authMiddleware.requireRole('user'), validateRequest(CreateBookingSchema), bookingController.create);
  router.get('/bookings', authMiddleware.authenticate, bookingController.list);
  router.get('/bookings/:id', authMiddleware.authenticate, bookingController.getById);
  router.patch('/bookings/:id/cancel', authMiddleware.authenticate, bookingController.cancel);
  router.patch('/bookings/:id/complete', authMiddleware.authenticate, bookingController.complete);

  return router;
}
