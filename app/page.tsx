import Link from "next/link";
import { getReservations } from "@/lib/reservations";
import StatusBadge from "@/app/components/StatusBadge";

export default async function HomePage() {
  const reservations = await getReservations();

  return (
    <main className="max-w-5xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">All Reservations</h1>
        <Link
          href="/reservations/new"
          className="bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          + New Reservation
        </Link>
      </div>

      {reservations.length === 0 ? (
        <p className="text-gray-500 text-sm">No reservations yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-gray-500 text-xs font-semibold uppercase tracking-wider">
              <tr>
                <th className="text-left px-5 py-3.5">Resource</th>
                <th className="text-left px-5 py-3.5">Title</th>
                <th className="text-left px-5 py-3.5">Booked by</th>
                <th className="text-left px-5 py-3.5">Start</th>
                <th className="text-left px-5 py-3.5">End</th>
                <th className="text-left px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {reservations.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-4 text-gray-700">{r.resource.name}</td>
                  <td className="px-5 py-4 font-medium text-gray-900">{r.title}</td>
                  <td className="px-5 py-4 text-gray-500">{r.bookedBy}</td>
                  <td className="px-5 py-4 text-gray-500">{fmt(r.startTime)}</td>
                  <td className="px-5 py-4 text-gray-500">{fmt(r.endTime)}</td>
                  <td className="px-5 py-4">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="px-5 py-4">
                    <Link
                      href={`/reservations/${r.id}`}
                      className="text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
                    >
                      View →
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
