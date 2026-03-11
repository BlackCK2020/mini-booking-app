"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Field from "@/app/components/Field";

type Defaults = {
  title: string;
  bookedBy: string;
  startTime: string; // datetime-local format: YYYY-MM-DDTHH:mm
  endTime: string;
};

export default function EditForm({ id, defaults }: { id: string; defaults: Defaults }) {
  const router = useRouter();
  const [form, setForm] = useState(defaults);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<{ startAt: string; endAt: string }[]>([]);
  const [submitting, setSubmitting] = useState(false);

  function set(field: keyof Defaults, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuggestions([]);
    setSubmitting(true);

    const res = await fetch(`/api/reservations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.title,
        bookedBy: form.bookedBy,
        startTime: new Date(form.startTime).toISOString(),
        endTime: new Date(form.endTime).toISOString(),
      }),
    });

    setSubmitting(false);

    if (res.ok) {
      router.push(`/reservations/${id}`);
      router.refresh();
    } else {
      const data = await res.json();
      setError(data.error ?? "Something went wrong.");
      setSuggestions(data.suggestions ?? []);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 bg-white rounded-xl border border-gray-200 shadow-sm p-8">
      <Field label="Title">
        <input
          required
          type="text"
          value={form.title}
          onChange={(e) => set("title", e.target.value)}
          className="input"
        />
      </Field>

      <Field label="Booked by">
        <input
          required
          type="text"
          value={form.bookedBy}
          onChange={(e) => set("bookedBy", e.target.value)}
          className="input"
        />
      </Field>

      <Field label="Start time">
        <input
          required
          type="datetime-local"
          value={form.startTime}
          onChange={(e) => set("startTime", e.target.value)}
          className="input"
        />
      </Field>

      <Field label="End time">
        <input
          required
          type="datetime-local"
          value={form.endTime}
          onChange={(e) => set("endTime", e.target.value)}
          className="input"
        />
      </Field>

      {error && (
        <div>
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            {error}
          </p>
          {suggestions.length > 0 && (
            <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm">
              <p className="font-medium text-amber-800 mb-1.5">Suggested alternatives</p>
              <ul className="space-y-1 text-amber-700">
                {suggestions.map((s, i) => (
                  <li key={i}>
                    {fmtSuggestion(s.startAt)} → {fmtSuggestion(s.endAt)}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          {submitting ? "Saving…" : "Save changes"}
        </button>
        <Link
          href={`/reservations/${id}`}
          className="px-5 py-2.5 text-sm font-medium border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}

function fmtSuggestion(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
