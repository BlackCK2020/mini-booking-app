import { NextRequest, NextResponse } from "next/server";
import {
  createReservation,
  getReservations,
  ReservationConflictError,
  suggestAlternatives,
} from "@/lib/reservations";
import { apiError, handleError } from "@/lib/api";

export async function GET(req: NextRequest) {
  try {
    const resourceId = req.nextUrl.searchParams.get("resourceId") ?? undefined;
    const reservations = await getReservations(resourceId);
    return NextResponse.json(reservations);
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { resourceId, title, bookedBy, startTime, endTime } = body;

    if (!resourceId || !title || !bookedBy || !startTime || !endTime) {
      return apiError(
        "resourceId, title, bookedBy, startTime, and endTime are required.",
        400
      );
    }

    const reservation = await createReservation({
      resourceId,
      title,
      bookedBy,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
    });

    return NextResponse.json(reservation, { status: 201 });
  } catch (err) {
    if (err instanceof ReservationConflictError) {
      const suggestions = await suggestAlternatives(
        err.resourceId,
        err.startTime,
        err.endTime
      );
      return NextResponse.json(
        { error: err.message, code: "CONFLICT", suggestions },
        { status: 409 }
      );
    }
    return handleError(err);
  }
}
