# 🏨 Hotel Booking Management API

A RESTful API for hotel room booking management built with **NestJS**, **TypeORM**, and **PostgreSQL**.

---

## 📋 Features

- **JWT Authentication** — Register, login, protected routes
- **Role-Based Access Control** — `admin` and `user` roles with guard-enforced permissions
- **Room Management** — Full CRUD for hotel rooms with category, pricing, and amenities
- **Booking Management** — Create, view, update, and cancel bookings with conflict detection
- **User Management** — Admin-only full CRUD on users
- **Query Filtering & Pagination** — Filter by category, price range, availability, status, dates
- **Swagger UI** — Interactive API docs at `/api/v1/docs`
- **Global Exception Filter** — Consistent `{ success, statusCode, message }` error responses
- **Response Transform Interceptor** — All responses wrapped in `{ success, data, timestamp }`
- **Logging Middleware** — Every request/response logged with method, URL, status, timestamp
- **TypeORM Migrations** — Schema fully managed via migration files, no synchronize

---

## 🗂 Project Structure

```
src/
├── auth/                        # JWT auth (register, login, strategy)
│   ├── dto/auth.dto.ts
│   ├── strategies/jwt.strategy.ts
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   └── auth.module.ts
│
├── users/                       # User entity + CRUD (Admin only)
│   ├── dto/
│   │   ├── create-user.dto.ts
│   │   ├── update-user.dto.ts
│   │   └── filter-users.dto.ts
│   ├── entities/user.entity.ts
│   ├── users.controller.ts
│   ├── users.service.ts
│   └── users.module.ts
│
├── rooms/                       # Room entity + CRUD
│   ├── dto/
│   │   ├── create-room.dto.ts
│   │   ├── update-room.dto.ts
│   │   └── filter-rooms.dto.ts
│   ├── entities/room.entity.ts
│   ├── rooms.controller.ts
│   ├── rooms.service.ts
│   └── rooms.module.ts
│
├── bookings/                    # Booking entity + CRUD
│   ├── dto/
│   │   ├── create-booking.dto.ts
│   │   ├── update-booking.dto.ts
│   │   └── filter-bookings.dto.ts
│   ├── entities/booking.entity.ts
│   ├── bookings.controller.ts
│   ├── bookings.service.ts
│   └── bookings.module.ts
│
├── common/
│   ├── decorators/
│   │   ├── roles.decorator.ts
│   │   └── current-user.decorator.ts
│   ├── dto/
│   │   └── pagination.dto.ts
│   ├── filters/
│   │   └── http-exception.filter.ts
│   ├── guards/
│   │   ├── jwt-auth.guard.ts
│   │   └── roles.guard.ts
│   ├── interceptors/
│   │   └── response-transform.interceptor.ts
│   └── middleware/
│       └── logging.middleware.ts
│
├── database/
│   ├── data-source.ts
│   └── migrations/
│       └── 1700000000000-InitialSchema.ts
│
├── app.module.ts
├── app.controller.ts
└── main.ts
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js v18+
- PostgreSQL 14+
- npm

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd hotel-booking-management-api
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your database credentials:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=hotel_booking_db

JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d

PORT=3000
NODE_ENV=development
```

### 3. Create the Database

Connect to PostgreSQL and run:

```sql
CREATE DATABASE hotel_booking_db;
```

### 4. Run Migrations

This project uses `synchronize: false` — tables are never auto-created. You must run migrations before starting the app:

```bash
npm run migration:run
```

### 5. Start the Server

```bash
# Development (with hot reload)
npm run start:dev

# Production
npm run build
npm run start:prod
```

Server starts at: `http://localhost:3000/api/v1`

---

## 📚 API Documentation

Swagger UI is available at:

```
http://localhost:3000/api/v1/docs
```

All endpoints are documented with request bodies, query params, response schemas, and auth requirements. You can authorize directly in the Swagger UI using the **Authorize** button and pasting your JWT token.

---

## 🔑 Authentication Flow

```
POST /api/v1/auth/register   →  Create account, receive JWT immediately
POST /api/v1/auth/login      →  Login with credentials, receive JWT
```

Use the returned `accessToken` as a **Bearer token** in the `Authorization` header for all protected endpoints:

```
Authorization: Bearer <your_token>
```

> **Note:** The register endpoint returns a token immediately — you do not need to call login separately after registering.

---

## 🛣 API Endpoints

All endpoints are prefixed with `/api/v1`.

### Auth

| Method | Endpoint       | Access | Description                |
|--------|----------------|--------|----------------------------|
| POST   | /auth/register | Public | Register new user, get JWT |
| POST   | /auth/login    | Public | Login, get JWT token       |

### Rooms

| Method | Endpoint   | Access | Description                    |
|--------|------------|--------|--------------------------------|
| POST   | /rooms     | Admin  | Create a room                  |
| GET    | /rooms     | Public | List rooms (filter + paginate) |
| GET    | /rooms/:id | Public | Get single room                |
| PATCH  | /rooms/:id | Admin  | Update room details            |
| DELETE | /rooms/:id | Admin  | Delete a room                  |

**Room Query Filters:** `category`, `isAvailable`, `minPrice`, `maxPrice`, `page`, `limit`

### Bookings

| Method | Endpoint      | Access        | Description                         |
|--------|---------------|---------------|-------------------------------------|
| POST   | /bookings     | Authenticated | Create a booking                    |
| GET    | /bookings     | Authenticated | List bookings (own / all for admin) |
| GET    | /bookings/:id | Authenticated | Get single booking                  |
| PATCH  | /bookings/:id | Authenticated | Update booking status               |
| DELETE | /bookings/:id | Authenticated | Cancel a booking                    |

**Booking Query Filters:** `status`, `fromDate`, `toDate`, `userId` (admin only), `page`, `limit`

### Users (Admin only)

| Method | Endpoint   | Access | Description    |
|--------|------------|--------|----------------|
| POST   | /users     | Admin  | Create a user  |
| GET    | /users     | Admin  | List all users |
| GET    | /users/:id | Admin  | Get user by ID |
| PATCH  | /users/:id | Admin  | Update a user  |
| DELETE | /users/:id | Admin  | Delete a user  |

**User Query Filters:** `name`, `role`, `page`, `limit`

---

## 📦 Response Format

All successful responses are wrapped by the `ResponseTransformInterceptor`:

```json
{
  "success": true,
  "message": "...",
  "data": { ... },
  "timestamp": "2026-04-21T10:30:00.000Z"
}
```

All error responses are shaped by the `GlobalExceptionFilter`:

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Descriptive error message",
  "timestamp": "2026-04-21T10:30:00.000Z",
  "path": "/api/v1/bookings"
}
```

Validation error responses (multiple fields failing at once):

```json
{
  "success": false,
  "statusCode": 400,
  "message": [
    "email must be an email",
    "password must be longer than or equal to 6 characters"
  ],
  "timestamp": "2026-04-21T10:30:00.000Z",
  "path": "/api/v1/auth/register"
}
```

Paginated list responses:

```json
{
  "success": true,
  "data": {
    "data": [ ... ],
    "total": 42,
    "page": 1,
    "limit": 10
  },
  "timestamp": "2026-04-21T10:30:00.000Z"
}
```

---

## 🏗 Entity Relationships

```
User (1) ──────────── (Many) Booking
Room (1) ──────────── (Many) Booking
```

### User
`id` (UUID PK), `name`, `email` (unique), `password` (bcrypt hashed), `role` (admin | user), `createdAt`, `updatedAt`

### Room
`id` (UUID PK), `roomNumber` (unique), `name`, `description`, `category` (standard | deluxe | suite | penthouse), `pricePerNight`, `capacity`, `isAvailable`, `amenities[]`, `createdAt`, `updatedAt`

### Booking
`id` (UUID PK), `userId` (FK → User), `roomId` (FK → Room), `checkInDate`, `checkOutDate`, `status` (pending | confirmed | cancelled | completed), `totalPrice`, `guestCount`, `specialRequests`, `createdAt`, `updatedAt`

---

## 🔐 Role Permissions Summary

| Action                       | User | Admin |
|------------------------------|------|-------|
| Register / Login             | ✅   | ✅    |
| View rooms                   | ✅   | ✅    |
| Create / Edit / Delete rooms | ❌   | ✅    |
| Create booking               | ✅   | ✅    |
| View own bookings            | ✅   | ✅    |
| View all bookings            | ❌   | ✅    |
| Cancel own booking           | ✅   | ✅    |
| Cancel any booking           | ❌   | ✅    |
| Manage users                 | ❌   | ✅    |

---

## 🗄 Database Migrations

This project manages all schema changes through TypeORM migration files. `synchronize` is permanently set to `false`.

```bash
# Run all pending migrations
npm run migration:run

# Revert the last executed migration
npm run migration:revert

# Check migration status (which have run, which are pending)
npm run migration:show

# Generate a new migration based on entity changes
npm run migration:generate -- src/database/migrations/MigrationName
```

> **Important:** Always run `npm run migration:run` before starting the app for the first time or after pulling new migration files from the repository.

---

## 🛠 Tech Stack

| Technology       | Purpose                      |
|------------------|------------------------------|
| NestJS           | Backend framework            |
| TypeORM          | ORM + migration management   |
| PostgreSQL        | Relational database          |
| JWT + Passport    | Authentication strategy      |
| bcrypt            | Password hashing             |
| class-validator   | DTO input validation         |
| class-transformer | Response serialization       |
| Swagger/OpenAPI   | API documentation UI         |
| dotenv            | Environment variable loading |