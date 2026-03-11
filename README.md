# Mini Booking / Web Scheduling App

A small booking / scheduling application built as a 1-day take-home assignment.

It supports creating, viewing, editing, and cancelling reservations on shared resources, with conflict detection for overlapping time slots.

---

## Tech Stack

- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS
- Prisma
- SQLite

---

## Implemented Features

### Core MVP

- View reservations
- Create reservations
- Edit reservations
- Cancel reservations (soft cancel)
- Conflict detection for overlapping bookings on the same resource

### Business behavior

- Only `ACTIVE` reservations block new bookings
- `CANCELLED` reservations do not block future bookings
- Back-to-back bookings are allowed

### Bonus

- Availability suggestions on conflict
- When a create/update request conflicts, the app suggests up to 3 alternative slots:
  - same resource only
  - same day only
  - within 09:00–18:00
  - same requested duration
  - ignores cancelled reservations

---

## Conflict Logic

A reservation conflicts if it is on the same resource and:

```ts
existing.startAt < requested.endAt && existing.endAt > requested.startAt
```

This blocks overlapping bookings while still allowing exact boundary adjacency (back-to-back reservations).

------

## Run Locally

### Install dependencies

```bash
npm install
```

### Generate Prisma client

```bash
npx prisma generate
```

### Create / sync the database

```bash
npx prisma db push
```

### Seed sample resources

```bash
npm run seed
```

### Start the app

```bash
npm run dev
```

Then open:

```text
http://localhost:3000
```

------

## Notes / Trade-offs

Given the 1-day scope, I prioritized:

- correct reservation business logic
- clear conflict handling
- a clean end-to-end MVP
- simple, readable UI

I intentionally did **not** prioritize:

- recurring bookings
- full calendar UI
- authentication
- pagination / advanced filtering
- production-grade concurrency hardening

------

## Future Improvements

- Click-to-apply suggested slots
- Calendar view
- Recurring bookings
- Better validation UX
- Automated tests
- Deployment setup
