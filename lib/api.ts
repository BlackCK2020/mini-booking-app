import { NextResponse } from "next/server";
import {
  ReservationConflictError,
  ReservationNotActiveError,
  ReservationNotFoundError,
} from "./reservations";

export function apiError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export function handleError(err: unknown) {
  if (err instanceof ReservationNotFoundError) return apiError(err.message, 404);
  if (err instanceof ReservationConflictError) return apiError(err.message, 409);
  if (err instanceof ReservationNotActiveError) return apiError(err.message, 400);
  if (err instanceof Error) return apiError(err.message, 400);
  return apiError("An unexpected error occurred.", 500);
}
