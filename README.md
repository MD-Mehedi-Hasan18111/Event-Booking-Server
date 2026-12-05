# EventHive — Event & Ticket Booking API

RESTful backend service for community event management, seat-inventory tracking, and ticket reservations, built with Express 5, TypeScript, and PostgreSQL (`pg`).

## Deployment & Walkthrough Links

| Resource | Link |
|---|---|
| Live API Server | [https://event-eight-phi.vercel.app](https://event-eight-phi.vercel.app) |
| API Base Path | `https://event-eight-phi.vercel.app/api/v1` |
| Video 1: JWT Authentication Flow | [Google Drive](https://drive.google.com/file/d/1lrAR66MGXI1BaBXhfzG8UypxnCIa8p4f/view?usp=sharing) |
| Video 2: Role-Based Authorization | [Google Drive](https://drive.google.com/file/d/1JYOYE5s3U07DfLOnF9S30T0IX8BRogjP/view?usp=sharing) |

## Core Capabilities

- **Account & Token Auth**: Registration (`attendee` / `organizer`) with `bcrypt` password hashing and stateless JWT login.
- **Role-Based Access Control**: Organizers manage their own events; attendees (and organizers for other events) book and cancel tickets.
- **Seat Inventory & Transactions**: Ticket booking and cancellation run inside PostgreSQL `BEGIN ... COMMIT` transactions to keep `available_seats` accurate.
- **Dynamic Event Updates**: Recalculates `available_seats` against confirmed tickets whenever `total_seats` is updated, and blocks deletion when confirmed bookings exist.
- **Parameterized SQL & Validation**: Native `pg` Pool queries (`$1, $2, ...`) isolated in repository files, paired with Zod schema validation and centralized error handling.

## Project Structure

```text
Event Booking Server/
├── schema.sql
├── package.json
├── tsconfig.json
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    ├── db/
    ├── middleware/
    │   ├── auth.middleware.ts
    │   ├── error.middleware.ts
    │   └── validate_request.middleware.ts
    ├── utils/
    │   ├── AppError.ts
    │   └── sendReponse.ts
    └── modules/
        ├── auth/
        ├── event/
        └── booking/
```

## Request Lifecycle

`Client Request` → `Express Router` → `Zod Validation` → `Auth / Role Middleware` → `Controller` → `Service` → `Repository (SQL)` → `PostgreSQL`

## Endpoint Reference

### Authentication (`/api/v1/auth`)
- `POST /api/v1/auth/signup` — Public — Register a new user (`attendee` by default, or `organizer`).
- `POST /api/v1/auth/login` — Public — Authenticate credentials and issue a JWT.

### Events (`/api/v1/events`)
- `POST /api/v1/events` — Organizer — Create a new event.
- `GET /api/v1/events` — Public — List all events (supports `?search=` on title/description).
- `GET /api/v1/events/:id` — Public — Fetch event details with organizer info.
- `PATCH /api/v1/events/:id` — Organizer (Owner) — Update event fields and recalculate seats.
- `DELETE /api/v1/events/:id` — Organizer (Owner) — Delete event (rejected if confirmed bookings exist).

### Bookings (`/api/v1/bookings`)
- `POST /api/v1/bookings` — Authenticated — Reserve tickets and deduct available seats.
- `GET /api/v1/bookings` — Authenticated — Retrieve the current user's booking history.
- `PATCH /api/v1/bookings/:id/cancel` — Authenticated (Owner) — Cancel a booking and restore seats.

## Technology Stack

- **Runtime**: Node.js, TypeScript (strict mode)
- **Web Framework**: Express 5
- **Database**: PostgreSQL (NeonDB) via `pg`
- **Security & Validation**: `bcrypt`, `jsonwebtoken`, `zod`
- **Tooling**: `tsx` (dev), `tsup` (build)

## Getting Started Locally

1. **Install packages**
   ```bash
   cd "Event Booking Server"
   npm install
   ```

2. **Configure environment variables** in `.env`:
   ```env
   PORT=5001
   DATABASE_URL=postgresql://<user>:<password>@<host>:<port>/<database>?sslmode=require
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRES_IN=7d
   ```
   Tables are initialized automatically on startup, or can be applied manually using `schema.sql`.

3. **Start the server**
   ```bash
   npm run dev
   ```
   For production:
   ```bash
   npm run build
   npm start
   ```
   Default local address: `http://localhost:5001`.
