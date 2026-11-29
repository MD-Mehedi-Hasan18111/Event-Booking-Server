# 🎟️ Event & Ticket Booking Platform - Backend

A Backend Server built with **Node.js**, **Express**, **TypeScript**, and **PostgreSQL** for managing events, ticket bookings, authentication, and real-time seat availability.

---

## 🌐 Live URL & Demonstration Videos

- **Live Deployed URL**: [https://event-eight-phi.vercel.app](https://event-eight-phi.vercel.app)
- **Base API**: `https://event-eight-phi.vercel.app/api/v1`

### 🎥 Q&A Video Demonstrations
1. **JWT Authentication Flow**: [Watch Video](https://drive.google.com/file/d/1lrAR66MGXI1BaBXhfzG8UypxnCIa8p4f/view?usp=sharing)
2. **Role-Based Authorization**: [Watch Video](https://drive.google.com/file/d/1JYOYE5s3U07DfLOnF9S30T0IX8BRogjP/view?usp=sharing)

---

## 🛠️ Tech Stack

- **Runtime & Language**: Node.js, TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL (`pg` pool)
- **Validation & Security**: Zod, JWT (`jsonwebtoken`), Bcrypt
- **Build Tool**: `tsup`, `tsx`

---

## 🔄 Implementation Flow

The application follows a modular, layered architecture:

```
Request ➡️ Router ➡️ Zod Validation ➡️ Auth & RBAC Middleware ➡️ Controller ➡️ Service ➡️ Repository ➡️ PostgreSQL
```

- **Auth Flow**: Passwords hashed with `bcrypt` (10 rounds). On login, a signed JWT containing user ID and role is issued.
- **Role-Based Access (RBAC)**: Middleware verifies JWT and restricts routes to specific roles (`attendee` vs `organizer`).
- **Booking Flow (ACID Transactions)**: Ticket booking and cancellations use database transactions (`BEGIN ... COMMIT`) with row-level locking to prevent race conditions and overbooking.

---

## 📡 API Endpoints

### 1. Authentication (`/api/v1/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/signup` | Public | Register a new user (`attendee` or `organizer`) |
| `POST` | `/api/v1/auth/login` | Public | Log in and receive JWT token |

### 2. Events (`/api/v1/events`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/v1/events` | Organizer | Create a new event |
| `GET` | `/api/v1/events` | Public | Get all events (supports `?search=keyword`) |
| `GET` | `/api/v1/events/:id` | Public | Get single event details with organizer info |
| `PATCH` | `/api/v1/events/:id` | Organizer (Owner) | Update event details |
| `DELETE` | `/api/v1/events/:id` | Organizer (Owner) | Delete event (blocked if bookings exist) |

### 3. Bookings (`/api/v1/bookings`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/v1/bookings` | Authenticated | Book ticket(s) for an event |
| `GET` | `/api/v1/bookings` | Authenticated | Get all bookings of the logged-in user |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Authenticated (Owner) | Cancel booking & release seats |

---

## 💻 Local Setup Guide

### 1. Clone the repository & install dependencies
```bash
git clone <repository_url>
cd "Event Booking Server"
npm install
```

### 2. Environment Configuration
Create a `.env` file in the root directory:
```env
PORT=5001
DATABASE_URL=postgresql://<user>:<password>@<host>:<port>/<database>?sslmode=require
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```
*(Database tables are automatically created on server start via `initDB()`, or you can run `schema.sql`)*

### 3. Run the project

```bash
# Development mode
npm run dev

# Production build
npm run build
npm start
```

Server runs at `http://localhost:5001`.
