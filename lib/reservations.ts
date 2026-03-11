import { Status } from "@prisma/client";
import type { Reservation, Resource } from "@prisma/client";
import { prisma } from "./db";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ReservationWithResource = Reservation & { resource: Resource };

export type CreateReservationInput = {
  resourceId: string;
  title: string;
  bookedBy: string;
  startTime: Date;
  endTime: Date;
};

export type UpdateReservationInput = {
  title?: string;
  bookedBy?: string;
  startTime?: Date;
  endTime?: Date;
};

export type Suggestion = { startAt: Date; endAt: Date };

// ─── Errors ───────────────────────────────────────────────────────────────────

export class ReservationConflictError extends Error {
  readonly resourceId: string;
  readonly startTime: Date;
  readonly endTime: Date;

  constructor(resourceId: string, startTime: Date, endTime: Date) {
    super("This time slot conflicts with an existing reservation.");
    this.name = "ReservationConflictError";
    this.resourceId = resourceId;
    this.startTime = startTime;
    this.endTime = endTime;
  }
}

export class ReservationNotFoundError extends Error {
  constructor(id: string) {
    super(`Reservation ${id} not found.`);
    this.name = "ReservationNotFoundError";
  }
}

export class ReservationNotActiveError extends Error {
  constructor() {
    super("Only active reservations can be modified.");
    this.name = "ReservationNotActiveError";
  }
}

// ─── Overlap check ────────────────────────────────────────────────────────────

/**
 * Returns true if [startTime, endTime) overlaps any ACTIVE reservation on the
 * same resource. Pass `excludeId` when checking an edit so the reservation
 * being edited does not conflict with itself.
 *
 * Overlap condition:
 *   existing.startTime < endTime  AND  existing.endTime > startTime
 *
 * Back-to-back bookings (one ends exactly when the next starts) are allowed.
 */
export async function checkOverlap(
  resourceId: string,
  startTime: Date,
  endTime: Date,
  excludeId?: string
): Promise<boolean> {
  const conflict = await prisma.reservation.findFirst({
    where: {
      resourceId,
      status: Status.ACTIVE,
      ...(excludeId ? { id: { not: excludeId } } : {}),
      AND: [{ startTime: { lt: endTime } }, { endTime: { gt: startTime } }],
    },
  });
  return conflict !== null;
}

// ─── Queries ──────────────────────────────────────────────────────────────────

export async function getReservations(
  resourceId?: string
): Promise<ReservationWithResource[]> {
  return prisma.reservation.findMany({
    where: {
      ...(resourceId ? { resourceId } : {}),
    },
    include: { resource: true },
    orderBy: { startTime: "asc" },
  });
}

export async function getReservation(
  id: string
): Promise<ReservationWithResource | null> {
  return prisma.reservation.findUnique({
    where: { id },
    include: { resource: true },
  });
}

// ─── Mutations ────────────────────────────────────────────────────────────────

export async function createReservation(
  input: CreateReservationInput
): Promise<Reservation> {
  if (input.startTime >= input.endTime) {
    throw new Error("startTime must be before endTime.");
  }

  const hasConflict = await checkOverlap(
    input.resourceId,
    input.startTime,
    input.endTime
  );
  if (hasConflict) throw new ReservationConflictError(input.resourceId, input.startTime, input.endTime);

  return prisma.reservation.create({ data: input });
}

export async function updateReservation(
  id: string,
  input: UpdateReservationInput
): Promise<Reservation> {
  const existing = await prisma.reservation.findUnique({ where: { id } });
  if (!existing) throw new ReservationNotFoundError(id);
  if (existing.status !== Status.ACTIVE) throw new ReservationNotActiveError();

  const newStart = input.startTime ?? existing.startTime;
  const newEnd = input.endTime ?? existing.endTime;

  if (newStart >= newEnd) {
    throw new Error("startTime must be before endTime.");
  }

  const hasConflict = await checkOverlap(
    existing.resourceId,
    newStart,
    newEnd,
    id // exclude self so it doesn't conflict with its own current slot
  );
  if (hasConflict) throw new ReservationConflictError(existing.resourceId, newStart, newEnd);

  return prisma.reservation.update({
    where: { id },
    data: { ...input, startTime: newStart, endTime: newEnd },
  });
}

export async function cancelReservation(id: string): Promise<Reservation> {
  const existing = await prisma.reservation.findUnique({ where: { id } });
  if (!existing) throw new ReservationNotFoundError(id);
  if (existing.status !== Status.ACTIVE) throw new ReservationNotActiveError();

  return prisma.reservation.update({
    where: { id },
    data: { status: Status.CANCELLED },
  });
}

// ─── Availability suggestions ─────────────────────────────────────────────────

/**
 * Returns up to 3 alternative time slots on the same calendar day (UTC) as
 * `requestedStart`, within working hours 09:00–18:00 UTC, that fit the same
 * duration as the requested slot and do not overlap any ACTIVE reservation on
 * the same resource.
 *
 * Only slots AFTER `requestedStart` are considered.
 * Pass `excludeId` in the edit flow so the reservation being edited is not
 * treated as a blocker.
 */
export async function suggestAlternatives(
  resourceId: string,
  requestedStart: Date,
  requestedEnd: Date,
  excludeId?: string
): Promise<Suggestion[]> {
  const duration = requestedEnd.getTime() - requestedStart.getTime();
  if (duration <= 0) return [];

  // Working window on the same calendar day (UTC)
  const day = requestedStart.toISOString().slice(0, 10); // "YYYY-MM-DD"
  const dayStart = new Date(`${day}T09:00:00.000Z`);
  const dayEnd = new Date(`${day}T18:00:00.000Z`);

  // Start searching from requestedStart, but never before working hours open
  let candidateStart = requestedStart > dayStart ? requestedStart : dayStart;

  // All ACTIVE blockers on this resource that overlap the working window today
  const blockers = await prisma.reservation.findMany({
    where: {
      resourceId,
      status: Status.ACTIVE,
      ...(excludeId ? { id: { not: excludeId } } : {}),
      AND: [{ startTime: { lt: dayEnd } }, { endTime: { gt: dayStart } }],
    },
    orderBy: { startTime: "asc" },
    select: { startTime: true, endTime: true },
  });

  const suggestions: Suggestion[] = [];

  while (suggestions.length < 3) {
    const candidateEnd = new Date(candidateStart.getTime() + duration);

    // Slot must fit entirely within working hours
    if (candidateEnd > dayEnd) break;

    // Find the first blocker that overlaps this candidate
    // (same condition as checkOverlap: blocker.start < candEnd AND blocker.end > candStart)
    const blocker = blockers.find(
      (b) => b.startTime < candidateEnd && b.endTime > candidateStart
    );

    if (!blocker) {
      suggestions.push({ startAt: candidateStart, endAt: candidateEnd });
      candidateStart = candidateEnd; // advance past this slot for the next search
    } else {
      candidateStart = blocker.endTime; // jump past the blocker
    }
  }

  return suggestions;
}
