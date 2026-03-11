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
    <main className="max-w-xl mx-auto px-6 py-8">
      <div className="mb-8">
        <Link
          href="/"
          className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          ← All Reservations
        </Link>
        <div className="flex items-center gap-3 mt-3">
          <h1 className="text-2xl font-bold text-gray-900">{reservation.title}</h1>
          <StatusBadge status={reservation.status} />
        </div>
      </div>

      <dl className="bg-white rounded-xl border border-gray-200 shadow-sm divide-y divide-gray-100 text-sm">
        <Row label="Resource" value={reservation.resource.name} />
        <Row label="Booked by" value={reservation.bookedBy} />
        <Row label="Start" value={new Date(reservation.startTime).toLocaleString()} />
        <Row label="End" value={new Date(reservation.endTime).toLocaleString()} />
        <Row label="Created" value={new Date(reservation.createdAt).toLocaleString()} />
      </dl>

      {active && (
        <div className="flex gap-3 mt-8">
          <Link
            href={`/reservations/${id}/edit`}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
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
    <div className="flex px-5 py-4 gap-6">
      <dt className="w-32 shrink-0 text-gray-500 font-medium">{label}</dt>
      <dd className="text-gray-900">{value}</dd>
    </div>
  );
}

