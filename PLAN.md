# Implementation Plan: Event Ticket Booking System

> **Source Spec**: `Event Ticket Booking System Incubyte Assessment.pdf`  
> **Stack**: MongoDB + Express.js + Node.js (Backend) | Vite + React + Tailwind CSS (Frontend)  
> **Methodology**: Strict Test-Driven Development (Red -> Green -> Refactor) & SOLID Design

---

## 1. Unified Monorepo Architecture

```text
PRINCE/
├── backend/                  # Node.js + Express.js + MongoDB REST API
│   ├── src/
│   │   ├── config/           # DB connection, env loader, logger/constants
│   │   ├── constants/        # Roles, booking statuses, event categories, HTTP codes
│   │   ├── controllers/      # Thin HTTP handlers delegating to services
│   │   ├── middlewares/      # Auth (JWT), RBAC (Admin), validation, error handler
│   │   ├── models/           # Mongoose schemas (User, Event, Booking)
│   │   ├── repositories/     # Data-access abstraction over Mongoose models
│   │   ├── routes/           # Express route definitions (/api/auth, /api/events, /api/bookings)
│   │   ├── services/         # Pure business logic & rule enforcement
│   │   ├── utils/            # Custom ApiError, asyncHandler, JWT/password helpers
│   │   └── validators/       # Zod request schema validators
│   └── tests/
│       ├── unit/             # Service, validator, and utility unit tests
│       ├── integration/      # Supertest API + MongoDB integration tests
│       └── helpers/          # Test fixtures, DB setup/teardown, auth factories
├── frontend/                 # Vite + React + Tailwind CSS SPA
│   └── src/
│       ├── api/              # Axios client & domain API modules (auth, events, bookings)
│       ├── assets/           # Static images, icons, logos
│       ├── components/       # UI primitives, layout, event cards, booking modals, admin forms
│       ├── constants/        # Categories, routes, status enums
│       ├── context/          # AuthContext & notification/toast state
│       ├── hooks/            # Custom hooks (useAuth, useEvents, useBookings, useDebounce)
│       ├── pages/            # Route pages (Home/Dashboard, Login, Register, MyBookings, Admin)
│       ├── routes/           # ProtectedRoute & AdminRoute guards
│       ├── styles/           # Tailwind entry & global CSS variables
│       └── utils/            # Date/currency formatters, validation helpers
├── docs/
│   └── screenshots/          # Application screenshots for README.md
├── prompts/                  # Unedited AI chat history exports (Assessment Deliverable)
├── AGENT.md                  # AI coding & architecture rules for this repo
├── PLAN.md                   # This implementation roadmap
└── README.md                 # Project setup, API docs, test report & My AI Usage
```

---

## 2. Domain Models & Business Rules

### 2.1 User Model
- `name` (String, required, trimmed)
- `email` (String, required, unique, lowercase)
- `passwordHash` (String, required, bcrypt hashed; never returned in API responses)
- `role` (Enum: `'user'` | `'admin'`, default `'user'`)
- `timestamps` (`createdAt`, `updatedAt`)

### 2.2 Event Model
- `eventCode` (String, required, unique, uppercase/trimmed) — **Rule**: No two events may share an event code.
- `name` (String, required, trimmed)
- `venue` (String, required, trimmed)
- `category` (Enum/String: `'concert'` | `'conference'` | `'sports'` | `'theatre'` | `'other'`)
- `dateTime` (Date, required)
- `ticketPrice` (Number, required, >= 0)
- `seatsAvailable` (Number, required, integer >= 0)
- `createdBy` (ObjectId ref `User`)
- `timestamps`

### 2.3 Booking Model
- `user` (ObjectId ref `User`, required)
- `event` (ObjectId ref `Event`, required)
- `tickets` (Number, required, integer >= 1)
- `totalPrice` (Number, required) — Snapshot of `event.ticketPrice * tickets` at booking time
- `bookedAt` (Date, default `Date.now`)
- `status` (Enum: `'confirmed'` | `'cancelled'`, default `'confirmed'`)
- `timestamps`

---

## 3. API Contract

### Auth
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user, hash password, return user & JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user credentials, return JWT & user info |

### Events (Protected — JWT Required)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/events` | Admin | Create new event (enforces unique `eventCode`) |
| `GET` | `/api/events` | Authenticated | List all upcoming events (`dateTime > now`) |
| `GET` | `/api/events/search` | Authenticated | Filter by `name`, `venue`, `category`, `startDate`/`endDate`, `minPrice`/`maxPrice` |
| `PUT` | `/api/events/:id` | Admin | Update event details (enforces unique `eventCode`) |
| `DELETE` | `/api/events/:id` | Admin | Delete an event |

### Bookings (Protected — JWT Required)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/events/:id/book` | Authenticated | Body `{ tickets }`. Validates whole number >= 1, future event, sufficient seats; atomically decrements `seatsAvailable`; creates booking record |
| `POST` | `/api/events/:id/add-seats` | Admin | Body `{ seats }`. Validates whole number >= 1; increments `seatsAvailable` |
| `GET` | `/api/bookings/me` | Authenticated | Return logged-in user's bookings (populated with event summary) |
| `POST` | `/api/bookings/:id/cancel` | Booking Owner | Reject if not owner, already cancelled, or event already started; sets `status: 'cancelled'` and restores `tickets` to `seatsAvailable` |

---

## 4. TDD Implementation Phases (Red -> Green -> Refactor)

Every backend feature must follow **Red -> Green -> Refactor** with dedicated Git commits:

1. **Phase 0: Foundation & Configuration**
   - Env config, MongoDB connection helper, Express app factory (`app.js` separated from `server.js` for Supertest), centralized `ApiError` and error-handling middleware.
2. **Phase 1: Authentication (`POST /api/auth/register`, `POST /api/auth/login`)**
   - Red: Write tests for registration validation, duplicate email rejection, password hashing, login success/failure, JWT middleware verification.
   - Green: Implement `User` model, `authService`, `authController`, `authMiddleware`, `authRoutes`.
   - Refactor: Extract JWT utility & Zod schemas.
3. **Phase 2: Events CRUD & Search (`/api/events*`)**
   - Red: Write tests for Admin-only RBAC on `POST`/`PUT`/`DELETE`, unique `eventCode` conflict handling, upcoming-only `GET /api/events`, multi-criteria `GET /api/events/search`.
   - Green: Implement `Event` model, `eventRepository`, `eventService`, `eventController`, `roleMiddleware`, `eventRoutes`.
   - Refactor: Clean query-builder helper for search filters.
4. **Phase 3: Bookings & Seat Management (`/api/events/:id/book`, `/add-seats`, `/api/bookings/*`)**
   - Red: Write tests for:
     - Whole number ticket validation (`0`, `-1`, `1.5`, `"abc"` rejected, seats unchanged)
     - Insufficient seats rejection (seats unchanged)
     - Past event booking rejection
     - Snapshot `totalPrice` calculation
     - Concurrent booking atomicity (atomic `$inc` with `$gte` guard)
     - Admin `add-seats` validation & RBAC
     - `GET /api/bookings/me` scoping
     - `POST /api/bookings/:id/cancel`: owner check, double-cancel rejection, past-event cancel rejection, seat restoration
   - Green: Implement `Booking` model, `bookingRepository`, `bookingService`, `bookingController`, `bookingRoutes`.
   - Refactor: Extract atomic seat mutation helper.
5. **Phase 4: Frontend SPA (Vite + React + Tailwind)**
   - Configure Tailwind CSS, Axios instance with JWT interceptor, `AuthContext`, protected & admin route guards.
   - Build Login & Register pages.
   - Build Upcoming Events Dashboard with real-time search & multi-filter bar (name, venue, category, date range, price range).
   - Build Ticket Booking modal/flow on each event card (`Book` button disabled when `seatsAvailable === 0` or `dateTime <= now`).
   - Build `My Bookings` page with booking status badges and conditional `Cancel` button (only for `confirmed` & upcoming events).
   - Build Admin Dashboard / Controls to create, edit, delete events, and add seats.
   - Write frontend component/hook tests using Vitest + React Testing Library.
6. **Phase 5: Verification, Documentation & Submission Prep**
   - Run full backend & frontend test suites with coverage (`npm test`).
   - Capture UI screenshots into `docs/screenshots/`.
   - Complete `README.md` (setup instructions, test report, mandatory **My AI Usage** section).
   - Export unedited AI chat sessions into `prompts/`.
   - Verify `git log` shows Red-Green-Refactor cadence and AI `Co-authored-by` trailers.

