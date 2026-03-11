import { NextRequest, NextResponse } from "next/server";
import { cancelReservation } from "@/lib/reservations";
import { handleError } from "@/lib/api";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const reservation = await cancelReservation(id);
    return NextResponse.json(reservation);
  } catch (err) {
    return handleError(err);
  }
}
