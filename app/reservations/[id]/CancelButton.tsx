"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CancelButton({ id }: { id: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCancel() {
    if (!confirm("Cancel this reservation? This cannot be undone.")) return;
    setLoading(true);
    setError(null);

    const res = await fetch(`/api/reservations/${id}/cancel`, {
      method: "POST",
    });

    setLoading(false);

    if (res.ok) {
      router.refresh();
    } else {
      const data = await res.json();
      setError(data.error ?? "Failed to cancel.");
    }
  }

  return (
    <div>
      <button
        onClick={handleCancel}
        disabled={loading}
        className="border border-red-300 text-red-600 px-4 py-2 rounded text-sm hover:bg-red-50 disabled:opacity-50"
      >
        {loading ? "Cancelling…" : "Cancel Reservation"}
      </button>
      {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
    </div>
  );
}
