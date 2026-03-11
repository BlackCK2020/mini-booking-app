

# Mini Booking / Web Scheduling App

A small booking / scheduling application built as a 1-day take-home assignment.

It allows users to create, view, edit, and cancel reservations on shared resources, with conflict detection for overlapping time slots. The project focuses on delivering a clean MVP with solid business logic, clear trade-offs, and a simple but polished UI.

---

## Project Overview

This application supports reservation management for shared resources (e.g. meeting rooms, desks, equipment).

### Core user flows
- View all reservations
- Create a new reservation
- Edit an existing reservation
- Cancel a reservation (soft cancel)
- Prevent overlapping active reservations on the same resource

### Main Goal of the Task
The main goal was to prioritize:
- correct reservation business rules
- conflict management
- a clear and maintainable structure
- a functional MVP delivered within one day

---

## Tech Stack

- **Next.js** (App Router)
- **React**
- **TypeScript**
- **Tailwind CSS**
- **Prisma**
- **SQLite**

### Architectural choices
- **Route Handlers** for API endpoints (`app/api/...`)
- **Prisma + SQLite** for a fast local MVP setup
- **Server Components + Client Components** where appropriate
- **Soft cancellation** instead of hard deletion to preserve reservation history

---

## Implemented Features

### Required MVP features
- Create reservations
- View reservations
- Edit reservations
- Cancel reservations
- Conflict detection for overlapping time slots
- Prevent cancelled reservations from blocking future bookings

### UI features
- Dashboard-style reservation list
- Reservation detail page
- Create reservation form
- Edit reservation form
- Clear status badges for reservation state
- Simple, readable, take-home-friendly UI polish

---

## Business Rules

### Reservation rules
- A reservation belongs to **one resource**
- A reservation has:
  - title
  - resource
  - start time
  - end time
  - status

### Statuses
- `ACTIVE`
- `CANCELLED`

### Validation rules
- `endAt` must be strictly after `startAt`
- Overlap checks apply only to **ACTIVE** reservations
- `CANCELLED` reservations do **not** block future bookings

### Overlap rule
Two reservations conflict if they are on the **same resource** and their time ranges overlap.

The implementation allows **back-to-back bookings**.

That means:

- Existing: `10:00 - 11:00`
- New: `11:00 - 12:00`

This is **allowed**.

---

## Conflict Handling Logic

Conflict detection is implemented in the reservation service layer (`lib/reservations.ts`).

### Conflict policy
When creating or updating a reservation:
- Only reservations on the **same resource** are considered
- Only reservations with status `ACTIVE` are considered
- The current reservation is excluded during updates
- A conflict occurs when:

```ts
existing.startAt < requested.endAt && existing.endAt > requested.startAt
```

This correctly:

- blocks overlapping bookings
- allows exact boundary adjacency (back-to-back)
- ignores cancelled reservations

### Error handling

The service layer uses typed custom errors to distinguish cases such as:

- validation errors
- not found
- already cancelled
- conflict

The API layer maps these errors to appropriate HTTP responses.

------

## API Endpoints

### Resources

- `GET /api/resources`
  - Returns available resources for form selection

### Reservations

- `GET /api/reservations`
  - Returns reservations list
- `POST /api/reservations`
  - Creates a reservation

### Reservation by ID

- `GET /api/reservations/[id]`
  - Returns reservation details
- `PATCH /api/reservations/[id]`
  - Updates a reservation

### Cancel

- `POST /api/reservations/[id]/cancel`
  - Soft-cancels a reservation

------

## Data Model

The app uses Prisma with SQLite.

### Main entities

- **Resource**
  - represents a bookable asset
- **Reservation**
  - references one resource
  - stores title, time range, and status

### Seed data

A small seed script is included to create sample resources for local testing.

------

## Project Structure

```text
app/
  api/
    resources/
    reservations/
  reservations/
    new/
    [id]/
      edit/
  page.tsx

lib/
  prisma.ts
  reservations.ts

prisma/
  schema.prisma
  seed.ts
```

### Structure notes

- **Route Handlers** contain API input/output concerns
- **`lib/reservations.ts`** contains business logic and conflict rules
- UI pages remain simple and close to the assignment scope

------

## Setup & Run

### 1. Install dependencies

```bash
npm install
```

### 2. Generate Prisma client

```bash
npx prisma generate
```

### 3. Create / sync the database

```bash
npx prisma db push
```

### 4. Seed sample resources

```bash
npm run seed
```

### 5. Start the dev server

```bash
npm run dev
```

Then open:

```text
http://localhost:3000
```

------

## Manual Test Checklist

The following flows were manually tested:

- Create reservation
- Prevent overlap conflict
- Allow back-to-back reservations
- Edit reservation
- Cancel reservation
- Ensure cancelled reservations do not block future bookings

### Example conflict test

- Existing booking: `10:00 - 11:00`
- New booking: `10:30 - 11:30`
- Expected: **conflict**

### Example back-to-back test

- Existing booking: `10:00 - 11:00`
- New booking: `11:00 - 12:00`
- Expected: **allowed**

------

## Scope Decisions / Trade-offs

Because this was a **1-day take-home**, the implementation intentionally prioritizes correctness and clarity over breadth.

### Chosen trade-offs

- Used **Route Handlers** instead of adding **oRPC** to keep scope stable
- Used **SQLite** for fast local setup and easy review
- Kept the UI intentionally simple instead of building a heavy design system
- Focused on strong service-layer business logic rather than advanced front-end features

### Explicitly not prioritized

- Authentication / authorization
- Pagination / filtering / sorting
- Time zone normalization beyond the local MVP assumptions
- Full calendar UI
- Recurring bookings
- Multi-user concurrency hardening beyond normal MVP scope

------

## Future Improvements

If this were extended beyond the take-home, the next steps would be:

- Availability suggestions when a conflict occurs
- Calendar view
- Recurring bookings
- Pagination and filters on the dashboard
- Better form validation UX
- Stronger server-side input schemas (e.g. Zod)
- More robust concurrency protections for production scenarios
- Automated tests (unit + integration + E2E)
- Deployment configuration (e.g. Vercel + hosted database)

------

## Notes for Reviewers

This project was intentionally built as a pragmatic MVP for a take-home assignment.

The primary focus was:

1. correct reservation behavior
2. clear overlap/conflict rules
3. maintainable structure
4. a clean end-to-end user flow

Within the time constraint, I chose to optimize for **working software with explicit business rules**, rather than maximizing feature count.

---

## Bonus Feature

### Availability Suggestions on Conflict
When a create or update request conflicts with an existing active reservation, the application can suggest up to 3 next available slots.

Rules:
- same resource only
- same day only
- working hours: 09:00–18:00
- uses the requested duration
- ignores cancelled reservations
