import { AuthController } from "../../presentation/controllers/AuthController.js";
import { BookingController } from "../../presentation/controllers/BookingController.js";
import { CategoryController } from "../../presentation/controllers/CategoryController.js";
import { ServiceController } from "../../presentation/controllers/ServiceController.js";
import { AuthMiddleware } from "../../presentation/middlewares/AuthMiddleware.js";
import { AuthService } from "../../services/AuthService.js";
import { BookingService } from "../../services/BookingService.js";
import { CategoryService } from "../../services/CategoryService.js";
import { ServiceService } from "../../services/ServiceService.js";
import { BcryptHashProvider } from "../providers/BcryptHashProvider.js";
import { JwtTokenProvider } from "../providers/JwtTokenProvider.js";
import { NodemailerEmailProvider } from "../providers/NodemailerEmailProvider.js";
import { MongoBookingRepository } from "../repositories/MongoBooingRepository.js";
import { MongoCategoryRepository } from "../repositories/MongoCategoryRepository.js";
import { MongoServiceRepository } from "../repositories/MongoServiceRepository.js";
import { MongoUserRepository } from "../repositories/MongoUserRepository.js";

export interface ApplicationContainer {
  authController: AuthController;
  categoryController: CategoryController;
  serviceController: ServiceController;
  bookingController: BookingController;
  authMiddleware: AuthMiddleware;
}

export function createContainer(): ApplicationContainer {
  // 1. Providers
  const hashProvider = new BcryptHashProvider();
  const tokenProvider = new JwtTokenProvider(process.env.JWT_SECRET || 'super-secret-key');
  const emailProvider = new NodemailerEmailProvider();

  // 2. Repositories
  const userRepository = new MongoUserRepository();
  const categoryRepository = new MongoCategoryRepository();
  const serviceRepository = new MongoServiceRepository();
  const bookingRepository = new MongoBookingRepository();

  // 3. Application Services
  const authService = new AuthService(userRepository, hashProvider, tokenProvider);
  const categoryService = new CategoryService(categoryRepository);
  const serviceService = new ServiceService(serviceRepository, categoryRepository);
  const bookingService = new BookingService(bookingRepository, serviceRepository, userRepository, emailProvider)

  // 4. Controllers & Middlewares
  const authController = new AuthController(authService);
  const categoryController = new CategoryController(categoryService);
  const serviceController = new ServiceController(serviceService);
  const bookingController = new BookingController(bookingService);
  const authMiddleware = new AuthMiddleware(tokenProvider);

  return {
    authController,
    categoryController,
    serviceController,
    bookingController,
    authMiddleware,
  };
}