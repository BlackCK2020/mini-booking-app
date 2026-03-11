import Link from "next/link";
import { getReservations } from "@/lib/reservations";
import StatusBadge from "@/app/components/StatusBadge";

export default async function HomePage() {
  const reservations = await getReservations();

  return (
    <main className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">All Reservations</h1>
        <Link
          href="/reservations/new"
          className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
        >
          + New Reservation
        </Link>
      </div>

      {reservations.length === 0 ? (
        <p className="text-gray-500 text-sm">No reservations yet.</p>
      ) : (
        <div className="overflow-x-auto rounded border bg-white">
          <table className="w-full text-sm">
            <thead className="border-b bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
              <tr>
                <th className="text-left px-4 py-3">Resource</th>
                <th className="text-left px-4 py-3">Title</th>
                <th className="text-left px-4 py-3">Booked by</th>
                <th className="text-left px-4 py-3">Start</th>
                <th className="text-left px-4 py-3">End</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {reservations.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">{r.resource.name}</td>
                  <td className="px-4 py-3 font-medium">{r.title}</td>
                  <td className="px-4 py-3 text-gray-600">{r.bookedBy}</td>
                  <td className="px-4 py-3 text-gray-600">{fmt(r.startTime)}</td>
                  <td className="px-4 py-3 text-gray-600">{fmt(r.endTime)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/reservations/${r.id}`}
                      className="text-blue-600 hover:underline"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

function fmt(date: Date) {
  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
