# BookMyPlace - Event Booking Platform

BookMyPlace is a premium event booking web application built with **React, TypeScript, Express, and MongoDB**. The project is designed with a **Clean Architecture** backend and a modular **TanStack Query** frontend to deliver a high-performance, robust, and secure user experience.

---

## 🚀 Key Features

### 🔒 Backend Architecture & Security
- **Clean Architecture Principles**: Strict decoupling of Domain Entities, Use Cases (Services), Presentation (Controllers/Middlewares), and Infrastructure (DI Container, Mongoose, Nodemailer).
- **Dependency Injection (DI)**: Inversion of Control managed via a centralized application container.
- **Optimistic Concurrency Control (OCC)**: Compare-and-increment versioning checks (`__v` field updates) to prevent double-booking race conditions during simultaneous customer checkout requests.
- **Unified API Response Handler**: Centralized success and error mapping wrappers for standardized payload shapes.
- **Robust Error Handling**: Type-safe error handler middleware using custom subclasses of `Error` (e.g. `AppError`) to map exception status codes cleanly without casting types to `any`.
- **API Documentation**: Interactive OpenAPI/Swagger UI endpoint generated dynamically.
- **Strict Data Validation**: Zod request schema interceptors with whitespace trimming checks.

### 💻 Frontend Client & Admin Experience
- **TanStack Query (React Query)**: Highly efficient client-side caching, automated prefetching, and mutation validation states.
- **Protected Routing Layouts**: Guard conditions dynamically checking session roles to prevent unauthorized entry into panel sections.
- **Search & Advanced Filtering**: Search by category, keywords, district location, price ranges, and real-time operational availability dates.
- **Dynamic Pagination**: User-defined page sizes (e.g., 6/12/24 per page) and pagination buttons on both client and admin dashboards.
- **Premium Aesthetics**: Glassmorphic headers, responsive layouts, subtle hover transitions, and dark mode compatible color schemes.

---

## 📁 Project Structure

```text
BookMyPlace/
├── backend/
│   ├── src/
│   │   ├── config/             # DB configurations
│   │   ├── contracts/          # Interfaces (Loggers, Email Providers)
│   │   ├── di/                 # Dependency injection modules
│   │   ├── domain/             # Entities & Repository signatures
│   │   ├── infrastructure/     # Database, Repositories, Providers
│   │   ├── presentation/       # Controllers, Middlewares, Validators, Routes
│   │   ├── services/           # Business Logic / Use Cases
│   │   ├── utils/              # Response Handler, AppError, Status Codes
│   │   └── app.ts / server.ts  # Express App bootstrappers
│   ├── swagger.yaml            # Swagger OpenAPI configuration
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/         # Reusable presentation nodes
│   │   ├── contexts/           # Authentication State Managers
│   │   ├── hooks/queries/      # Modular TanStack Query Hooks
│   │   ├── pages/              # Public, Client, and Admin dashboards
│   │   ├── routes/             # App navigation configuration & Guards
│   │   ├── utils/              # Axios instance configuration
│   │   ├── App.tsx             # Root template component
│   │   └── index.css           # Premium Vanilla CSS styling sheet
│   └── package.json
└── README.md
```

---

## 🛠️ Setup & Installation

### Prerequisites
- **Node.js** (v18 or higher recommended)
- **MongoDB** (Local instance or MongoDB Atlas Connection URI)

### 1. Database Configuration
Create a `.env` file inside the `backend/` directory:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/bookmyplace
JWT_SECRET=your_jwt_super_secret_signing_key
CLIENT_URL=http://localhost:5173
NODE_ENV=development

# SMTP Mail settings (for booking confirmation emails)
SMTP_HOST=smtp.ethereal.email
SMTP_PORT=587
SMTP_USER=your_smtp_username
SMTP_PASS=your_smtp_password
```

---

## 🏃 Run the Application

### 1. Start the Backend Server
Navigate into the `backend` folder, install dependencies, seed the database, and start the development server:
```bash
cd backend
npm install

# Seed default Categories and Admin User
# Default Admin credentials: admin@bookmyplace.com / AdminPassword123
npm run seed

# Run the backend in development hot-reload mode
npm run dev
```

### 2. Start the Frontend Client
Navigate into the `frontend` folder, install dependencies, and start the Vite server:
```bash
cd ../frontend
npm install

# Run the frontend in development mode
npm run dev
```

The application will be accessible at:
- **Client Web Interface**: [http://localhost:5173/](http://localhost:5173/)
- **Swagger API Explorer**: [http://localhost:5000/api-docs/](http://localhost:5000/api-docs/)

---

## 🧪 Testing Concurrency Protection

To validate the Optimistic Concurrency Control (OCC) double-booking protection:
1. Open the details page for a service in two different browser tabs (or test using Postman/cURL concurrently).
2. Attempt to book the **same service for the same dates** at the same time.
3. The first request will succeed and save the booking.
4. The second request will be intercepted by the version compare verification in the database and return a clean validation error: *"Service is currently being booked by another customer. Please try again."* (yielding `400 Bad Request`).
