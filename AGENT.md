# AGENT.md — Engineering Guidelines & Conventions

This document defines the strict architectural, coding, testing, and Git rules for any AI assistant or developer working in this repository.

---

## 1. Project Context & Tech Stack

- **Repository Type**: Unified Monorepo (`backend/` + `frontend/`)
- **Backend**: Node.js, Express.js, MongoDB (Mongoose), Zod, JWT (`jsonwebtoken`), `bcryptjs`, Jest + Supertest
- **Frontend**: Vite, React, Tailwind CSS, React Router, Axios, Lucide Icons, Vitest + React Testing Library
- **Database Policy**: Always connect to a real MongoDB instance (`MONGO_URI`). Never use an in-memory array/map as the application database.

---

## 2. Folder Structure & Responsibility Boundaries

### Backend (`backend/src/`) — Layered Architecture (SOLID)
- `config/` — Environment parsing and MongoDB connection lifecycle.
- `constants/` — Immutable domain enums (`ROLES`, `EVENT_CATEGORIES`, `BOOKING_STATUS`, `HTTP_STATUS`).
- `validators/` — Zod schemas for request body, params, and query validation.
- `models/` — Mongoose schema definitions and database indexes only (no HTTP logic).
- `repositories/` — Database query encapsulation (keeps Mongoose details out of services).
- `services/` — Pure business rules (unique `eventCode`, ticket count checks, no past bookings, ownership & cancellation rules, atomic seat updates).
- `controllers/` — Thin Express handlers: extract validated input, call service, send JSON response.
- `middlewares/` — JWT authentication (`authenticate`), role guard (`authorize('admin')`), Zod validator middleware, centralized error handler.
- `routes/` — Express router wiring endpoints to middlewares and controllers.
- `utils/` — `ApiError`, `asyncHandler`, token/hash helpers.

### Frontend (`frontend/src/`) — Feature-Oriented Structure
- `api/` — Axios instance (with auth header & 401 handling) + typed API service functions.
- `components/` — Reusable UI components grouped by domain (`common/`, `layout/`, `events/`, `bookings/`, `admin/`).
- `constants/` — Route paths, event categories, UI constants.
- `context/` — React Context providers (`AuthContext`).
- `hooks/` — Custom hooks encapsulating stateful API/UI logic.
- `pages/` — Top-level page views mapped to routes.
- `routes/` — Route configuration and `ProtectedRoute` / `AdminRoute` wrappers.
- `styles/` — Global styles and Tailwind CSS configuration.
- `utils/` — Pure formatting and validation helpers.

---

## 3. Naming Conventions

| Artifact | Convention | Example |
| :--- | :--- | :--- |
| Backend files | `camelCase` with role suffix | `eventController.js`, `bookingService.js`, `authMiddleware.js` |
| Mongoose models | `PascalCase` file & model name | `User.js`, `Event.js`, `Booking.js` |
| Backend tests | `<subject>.test.js` | `eventService.test.js`, `booking.integration.test.js` |
| React components & pages | `PascalCase.jsx` | `EventCard.jsx`, `MyBookingsPage.jsx` |
| React hooks & utils | `camelCase.js` (`use*` for hooks) | `useEvents.js`, `formatCurrency.js` |
| CSS / Tailwind | Utility classes; avoid inline styles | Tailwind classes in JSX |
| JSON API fields | `camelCase` | `eventCode`, `dateTime`, `ticketPrice`, `seatsAvailable` |
| Environment variables | `UPPER_SNAKE_CASE` | `PORT`, `MONGO_URI`, `JWT_SECRET`, `VITE_API_URL` |

---

## 4. Mandatory Process Rules (Incubyte Assessment)

### 4.1 Test-Driven Development (TDD)
- **Red -> Green -> Refactor**:
  1. Write failing unit/integration tests **first** before writing implementation code.
  2. Write the minimum clean code to make the tests pass.
  3. Refactor for clarity, DRY, and SOLID compliance while keeping all tests green.
- Backend business rules must have thorough unit and Supertest integration coverage.

### 4.2 Clean Code & SOLID Principles
- **Single Responsibility**: Controllers only handle HTTP; services handle business logic; repositories handle DB queries.
- **No Silent Failures**: Return explicit HTTP status codes (`400`, `401`, `403`, `404`, `409`, `422`) with clear JSON error messages (`{ success: false, message: "..." }`).
- **Concurrency Safety**: Never perform read-then-write seat decrements without atomic database guards (`findOneAndUpdate` with `seatsAvailable: { $gte: tickets }`).
- **Documentation**: Add concise JSDoc comments on services, helpers, and non-obvious invariants.

### 4.3 Git Commit & AI Transparency Policy
- Commit frequently in small logical steps reflecting Red -> Green -> Refactor.
- Every commit assisted by AI **must** include the co-author trailer after two blank lines:

```text
feat: implement event booking endpoint

Used an AI assistant to scaffold test cases and controller boilerplate,
then verified atomic seat updates and edge-case validations.


Co-authored-by: AI Tool Name <AI@users.noreply.github.com>
```

- **Prompts Archive**: Store raw, unedited AI chat transcripts/exports in `/prompts/` at the repository root. Never summarize or alter transcripts.
- **README Requirement**: Keep the `My AI Usage` section in `README.md` accurate and up to date.

