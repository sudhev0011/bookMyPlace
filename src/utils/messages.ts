export const AUTH_SUCCESS_MESSAGES = {
  USER_CREATED: 'User signup successfully',
  LOGIN_SUCCESSFUL: 'Login successful',
  LOGOUT_SUCCESSFUL: 'Logout successful'
} as const;

export const PROFILE_SUCCESS_MESSAGES = {
  PROFILE_FETCHED: 'Profile fetched successfully'
} as const;

export const SERVICE_SUCCESS_MESSAGES = {
  SERVICE_CREATED: 'Service created successfully',
  SERVICE_UPDATED: 'Service updated successfully',
  SERVICE_ARCHIVED: 'Service archived successfully',
  SERVICE_FETCHED: 'Service fetched successfully',
  SERVICES_FETCHED: 'Services fetched successfully',
  BOOKINGS_BY_SERVICE_FETCHED: 'Bookings by service fetched successfully',
} as const;

export const BOOKING_SUCCESS_MESSAGES = {
  BOOKING_RESERVED: 'Booking reserved successfully',
  BOOKING_CANCELLED: 'Booking cancelled successfully',
  BOOKING_UPDATED: 'Booking updated successfully',
  BOOKING_FETCHED: 'Booking fetched successfully',
  BOOKINGS_FETCHED: 'Bookings fetched successfully',
  AVAILABILITY_CHECKED: 'Availability checked successfully',
  MONTHLY_AVAILABILITY_FETCHED: 'Monthly Availability fetched successfully',
  BOOKING_CONFIRMED: 'Booking confirmed successfully'
} as const;

export const CATEGORY_SUCCESS_MESSAGES = {
  CATEGORY_CREATED: 'Category created successfully',
  CATEGORY_UPDATED: 'Category updated successfully',
  CATEGORY_ARCHIVED: 'Category archived successfully',
  CATEGORY_FETCHED: 'Category fetched successfully',
  CATEGORIES_FETCHED: 'Categories fetched successfully',
  CATEGORY_DELETED: 'Category deleted successfully'
} as const;

export const AUTH_ERROR_MESSAGES = {
  USER_EXISTS: 'User already exists',
  INVALID_CREDENTIALS: 'Invalid email or password',
  UNAUTHORIZED: 'Unauthorized access',
  TOKEN_EXPIRED: 'Token expired',
} as const;

export const SERVICE_ERROR_MESSAGES = {
  SERVICE_NOT_FOUND: 'Service not found',
  UNAUTHORIZED_VENDOR: 'Unauthorized service action',
} as const;

export const BOOKING_ERROR_MESSAGES = {
  BOOKING_NOT_FOUND: 'Booking not found',
  DATE_OVERLAP: 'Service is already booked for the selected dates',
  INVALID_DATES: 'End date must be after start date',
  NOT_AVAILABLE: 'Service is not available during the requested date range',
  ADMIN_RESTRICTED: 'Administrators are not allowed to book services.',
  CONCURRENCY_ERROR: 'Service is currently being booked by another customer. Please try again.',
} as const;

export const CATEGORY_ERROR_MESSAGES = {
  CATEGORY_NOT_FOUND: 'Category not found',
  SLUG_EXISTS: 'Category slug already exists',
} as const;
