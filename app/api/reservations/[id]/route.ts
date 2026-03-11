import { NextRequest, NextResponse } from "next/server";
import {
  getReservation,
  updateReservation,
  ReservationConflictError,
  suggestAlternatives,
} from "@/lib/reservations";
import { apiError, handleError } from "@/lib/api";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const reservation = await getReservation(id);
    if (!reservation) return apiError("Reservation not found.", 404);
    return NextResponse.json(reservation);
  } catch (err) {
    return handleError(err);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // Resolved outside try so `id` is available in the conflict catch block
  const { id } = await params;

  try {
    const body = await req.json();
    const { title, bookedBy, startTime, endTime } = body;

    const reservation = await updateReservation(id, {
      ...(title !== undefined && { title }),
      ...(bookedBy !== undefined && { bookedBy }),
      ...(startTime !== undefined && { startTime: new Date(startTime) }),
      ...(endTime !== undefined && { endTime: new Date(endTime) }),
    });

    return NextResponse.json(reservation);
  } catch (err) {
    if (err instanceof ReservationConflictError) {
      const suggestions = await suggestAlternatives(
        err.resourceId,
        err.startTime,
        err.endTime,
        id // exclude self — same slot is being edited away
      );
      return NextResponse.json(
        { error: err.message, code: "CONFLICT", suggestions },
        { status: 409 }
      );
    }
    return handleError(err);
  }
}
