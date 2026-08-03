import { AuthController } from "../../presentation/controllers/AuthController.js";
import { BookingController } from "../../presentation/controllers/BookingController.js";
import { CategoryController } from "../../presentation/controllers/CategoryController.js";
import { ServiceController } from "../../presentation/controllers/ServiceController.js";
import { AuthMiddleware } from "../../presentation/middlewares/AuthMiddleware.js";
import { BcryptHashProvider } from "../providers/BcryptHashProvider.js";
import { JwtTokenProvider } from "../providers/JwtTokenProvider.js";
import { NodemailerEmailProvider } from "../providers/NodemailerEmailProvider.js";
import { BookingRepository } from "../persistence/mongodb/repositories/booking.repository.js";
import { CategoryRepository } from "../persistence/mongodb/repositories/category.repository.js";
import { ServiceRepository } from "../persistence/mongodb/repositories/service.repository.js";
import { UserRepository } from "../persistence/mongodb/repositories/user.repository.js";

// Redis & Lock
import { redis } from "../persistence/redis/redis.js";
import { RedisLockService } from "../lock/RedisLockService.js";

// Auth Use Cases
import { RegisterUserUseCase } from "../../application/usecase/auth/register.usecase.js";
import { LoginUseCase } from "../../application/usecase/auth/login.usecase.js";
import { LogoutUseCase } from "../../application/usecase/auth/logout.usecase.js";
import { RefreshTokenUseCase } from "../../application/usecase/auth/refresh-token.usecase.js";

// Category Use Cases
import { CreateCategoryUseCase } from "../../application/usecase/category/create-category.usecase.js";
import { ListCategoriesUseCase } from "../../application/usecase/category/list-category.usecase.js";
import { GetCategoryByIdUseCase } from "../../application/usecase/category/get-category-by-id.usecase.js";
import { UpdateCategoryUseCase } from "../../application/usecase/category/update-category.usecase.js";
import { SetCategoryStatusUseCase } from "../../application/usecase/category/set-category.usecase.js";

// Service Use Cases
import { CreateServiceUseCase } from "../../application/usecase/service/create-service.usecase.js";
import { GetServiceDetailsUseCase } from "../../application/usecase/service/get-service-details.usecase.js";
import { SearchServicesUseCase } from "../../application/usecase/service/search-services.usecase.js";
import { UpdateServiceUseCase } from "../../application/usecase/service/update-service.usecase.js";
import { DeleteServiceUseCase } from "../../application/usecase/service/delete-service.usecase.js";
import { ListServicesByOwnerUseCase } from "../../application/usecase/service/list-services-by-owner.usecase.js";

// Booking Use Cases
import { CreateBookingUseCase } from "../../application/usecase/booking/create-booking.usecase.js";
import { GetBookingByIdUseCase } from "../../application/usecase/booking/get-booking-by-id.usecase.js";
import { ListBookingsByOwnerUseCase } from "../../application/usecase/booking/list-booking-by-owner.usecase.js";
import { ListBookingsByUserUseCase } from "../../application/usecase/booking/list-booking-by-user.usecase.js";
import { CancelBookingUseCase } from "../../application/usecase/booking/cancel-booking.usecase.js";
import { CompleteBookingUseCase } from "../../application/usecase/booking/complete-booking.usecase.js";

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
  const tokenProvider = new JwtTokenProvider({
    accessSecret: process.env.JWT_ACCESS_SECRET || 'super-secret-access-key',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'super-secret-refresh-key',
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  });
  const emailProvider = new NodemailerEmailProvider();
  const lockService = new RedisLockService(redis);

  // 2. Repositories
  const userRepository = new UserRepository();
  const categoryRepository = new CategoryRepository();
  const serviceRepository = new ServiceRepository();
  const bookingRepository = new BookingRepository();

  // 3. Application Services (Use Cases)
  const registerUserUseCase = new RegisterUserUseCase(userRepository, hashProvider, tokenProvider);
  const loginUseCase = new LoginUseCase(userRepository, hashProvider, tokenProvider);
  const logoutUseCase = new LogoutUseCase(userRepository);
  const refreshTokenUseCase = new RefreshTokenUseCase(userRepository, tokenProvider);

  const createCategoryUseCase = new CreateCategoryUseCase(categoryRepository);
  const listCategoriesUseCase = new ListCategoriesUseCase(categoryRepository);
  const getCategoryByIdUseCase = new GetCategoryByIdUseCase(categoryRepository);
  const updateCategoryUseCase = new UpdateCategoryUseCase(categoryRepository);
  const setCategoryStatusUseCase = new SetCategoryStatusUseCase(categoryRepository);

  const createServiceUseCase = new CreateServiceUseCase(serviceRepository, categoryRepository);
  const getServiceDetailsUseCase = new GetServiceDetailsUseCase(serviceRepository);
  const searchServicesUseCase = new SearchServicesUseCase(serviceRepository);
  const updateServiceUseCase = new UpdateServiceUseCase(serviceRepository, categoryRepository);
  const deleteServiceUseCase = new DeleteServiceUseCase(serviceRepository, bookingRepository);
  const listServicesByOwnerUseCase = new ListServicesByOwnerUseCase(serviceRepository);

  const createBookingUseCase = new CreateBookingUseCase(bookingRepository, serviceRepository, userRepository, lockService);
  const getBookingByIdUseCase = new GetBookingByIdUseCase(bookingRepository);
  const listBookingsByOwnerUseCase = new ListBookingsByOwnerUseCase(bookingRepository);
  const listBookingsByUserUseCase = new ListBookingsByUserUseCase(bookingRepository);
  const cancelBookingUseCase = new CancelBookingUseCase(bookingRepository);
  const completeBookingUseCase = new CompleteBookingUseCase(bookingRepository);

  // 4. Controllers & Middlewares
  const authController = new AuthController(
    registerUserUseCase,
    loginUseCase,
    logoutUseCase,
    refreshTokenUseCase,
    userRepository
  );

  const categoryController = new CategoryController(
    createCategoryUseCase,
    listCategoriesUseCase,
    getCategoryByIdUseCase,
    updateCategoryUseCase,
    setCategoryStatusUseCase
  );

  const serviceController = new ServiceController(
    createServiceUseCase,
    getServiceDetailsUseCase,
    searchServicesUseCase,
    updateServiceUseCase,
    deleteServiceUseCase,
    listServicesByOwnerUseCase
  );

  const bookingController = new BookingController(
    createBookingUseCase,
    getBookingByIdUseCase,
    listBookingsByOwnerUseCase,
    listBookingsByUserUseCase,
    cancelBookingUseCase,
    completeBookingUseCase
  );

  const authMiddleware = new AuthMiddleware(tokenProvider);

  return {
    authController,
    categoryController,
    serviceController,
    bookingController,
    authMiddleware,
  };
}