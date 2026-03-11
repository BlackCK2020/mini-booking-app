import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getReservation } from "@/lib/reservations";
import EditForm from "./EditForm";

export default async function EditReservationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const reservation = await getReservation(id);

  if (!reservation) notFound();

  // Cancelled reservations cannot be edited — bounce back to detail
  if (reservation.status !== "ACTIVE") redirect(`/reservations/${id}`);

  return (
    <main className="max-w-lg mx-auto p-6">
      <div className="mb-6">
        <Link
          href={`/reservations/${id}`}
          className="text-sm text-gray-500 hover:underline"
        >
          ← Back
        </Link>
        <h1 className="text-2xl font-bold mt-2">Edit Reservation</h1>
        <p className="text-sm text-gray-500 mt-1">
          Resource: <span className="font-medium">{reservation.resource.name}</span>
        </p>
      </div>

      <EditForm
        id={id}
        defaults={{
          title: reservation.title,
          bookedBy: reservation.bookedBy,
          startTime: toDatetimeLocal(reservation.startTime),
          endTime: toDatetimeLocal(reservation.endTime),
        }}
      />
    </main>
  );
}

/** Convert a UTC Date to the YYYY-MM-DDTHH:mm format that datetime-local expects. */
function toDatetimeLocal(date: Date): string {
  const d = new Date(date);
  const offset = d.getTimezoneOffset() * 60_000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 16);
}
