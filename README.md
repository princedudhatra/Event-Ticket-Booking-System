# Event Ticket Booking System

A full-stack **Event Ticket Booking System** built using Test-Driven Development (TDD) and SOLID design principles with **Node.js, Express.js, MongoDB** on the backend and **Vite, React, Tailwind CSS** on the frontend.

---

## Tech Stack

- **Backend**: Node.js, Express.js, MongoDB (Mongoose), JWT (`jsonwebtoken`), `bcryptjs`, Zod
- **Frontend**: Vite, React, Tailwind CSS, React Router, Axios, Lucide React
- **Testing**: Jest, Supertest (Backend) | Vitest, React Testing Library (Frontend)

---

## Project Structure

```text
PRINCE/
├── backend/          # Express REST API, Mongoose models, services, and Jest/Supertest suite
├── frontend/         # Vite + React + Tailwind CSS single-page application
├── docs/
│   └── screenshots/  # Application screenshots
├── prompts/          # Unedited AI conversation transcripts (assessment deliverable)
├── AGENT.md          # Engineering rules, naming conventions, and SOLID/TDD standards
├── PLAN.md           # Domain specification, API contract, and TDD implementation plan
└── README.md         # Project documentation
```

---

## Local Setup & Running the Project

### Prerequisites
- Node.js >= 20.x
- npm >= 10.x
- MongoDB (running locally on `mongodb://127.0.0.1:27017` or a MongoDB Atlas URI)

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your MONGO_URI and JWT_SECRET
npm install
npm run dev
```

The backend API runs by default at `http://localhost:5000`.

### 2. Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The frontend SPA runs by default at `http://localhost:5173`.

### 3. Run Both Together (from root)

```bash
npm run dev
```

---

## Running Tests

### Backend Tests
```bash
cd backend
npm test
npm run test:coverage
```

### Frontend Tests
```bash
cd frontend
npm test
```

### Test Report
> _Pending implementation: paste the final Jest & Vitest test execution summary and coverage table here._

---

## API Overview

### Auth
- `POST /api/auth/register` — Register a new user account
- `POST /api/auth/login` — Authenticate and receive a JWT

### Events (Protected)
- `POST /api/events` — Create a new event *(Admin only)*
- `GET /api/events` — List all upcoming events
- `GET /api/events/search` — Search/filter events by `name`, `venue`, `category`, date range, or price range
- `PUT /api/events/:id` — Update event details *(Admin only)*
- `DELETE /api/events/:id` — Delete an event *(Admin only)*

### Bookings (Protected)
- `POST /api/events/:id/book` — Book tickets (`{ "tickets": 2 }`)
- `POST /api/events/:id/add-seats` — Add seats to an event (`{ "seats": 50 }`) *(Admin only)*
- `GET /api/bookings/me` — View the logged-in user's bookings
- `POST /api/bookings/:id/cancel` — Cancel a booking (owner only, before event start)

---

## Screenshots

> _Screenshots will be added to `docs/screenshots/` and embedded here once the UI is implemented._

---

## My AI Usage

### AI Tools Used
- **Google Antigravity (Gemini)**: Used during project initialization to design the unified monorepo architecture, extract assessment specifications into `PLAN.md` and `AGENT.md`, scaffold dependencies, and structure the TDD roadmap.

### How AI Was Used
- Analyzed the Incubyte Event Ticket Booking System assessment requirements and translated them into a layered backend + feature-oriented frontend folder architecture.
- Generated project documentation (`PLAN.md`, `AGENT.md`, `README.md`) and environment templates.
- *(Update this section as you implement features with AI assistance, noting prompts, TDD test generation, debugging, and manual refinements.)*

### Reflection on AI Impact
- *(Reflect on how AI tools accelerated setup, test design, and code quality while keeping human oversight over architecture, business invariants, and security.)*

