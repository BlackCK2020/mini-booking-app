import Link from "next/link";
import { notFound } from "next/navigation";
import { getReservation } from "@/lib/reservations";
import CancelButton from "./CancelButton";
import StatusBadge from "@/app/components/StatusBadge";

export default async function ReservationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const reservation = await getReservation(id);

  if (!reservation) notFound();

  const active = reservation.status === "ACTIVE"; // used as a plain boolean guard only

  return (
    <main className="max-w-lg mx-auto p-6">
      <div className="mb-6">
        <Link href="/" className="text-sm text-gray-500 hover:underline">
          ← All Reservations
        </Link>
        <div className="flex items-center gap-3 mt-2">
          <h1 className="text-2xl font-bold">{reservation.title}</h1>
          <StatusBadge status={reservation.status} />
        </div>
      </div>

      <dl className="bg-white border rounded divide-y text-sm">
        <Row label="Resource" value={reservation.resource.name} />
        <Row label="Booked by" value={reservation.bookedBy} />
        <Row label="Start" value={new Date(reservation.startTime).toLocaleString()} />
        <Row label="End" value={new Date(reservation.endTime).toLocaleString()} />
        <Row label="Created" value={new Date(reservation.createdAt).toLocaleString()} />
      </dl>

      {active && (
        <div className="flex gap-3 mt-6">
          <Link
            href={`/reservations/${id}/edit`}
            className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
          >
            Edit
          </Link>
          <CancelButton id={id} />
        </div>
      )}
    </main>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex px-4 py-3 gap-4">
      <dt className="w-28 shrink-0 text-gray-500">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

