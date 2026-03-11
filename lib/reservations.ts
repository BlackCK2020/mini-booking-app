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

// ─── Errors ───────────────────────────────────────────────────────────────────

export class ReservationConflictError extends Error {
  constructor() {
    super("This time slot conflicts with an existing reservation.");
    this.name = "ReservationConflictError";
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
  if (hasConflict) throw new ReservationConflictError();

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
  if (hasConflict) throw new ReservationConflictError();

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
