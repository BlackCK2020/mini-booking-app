"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Field from "@/app/components/Field";

type Resource = { id: string; name: string };

type FormState = {
  resourceId: string;
  title: string;
  bookedBy: string;
  startTime: string;
  endTime: string;
};

export default function NewReservationPage() {
  const router = useRouter();
  const [resources, setResources] = useState<Resource[]>([]);
  const [form, setForm] = useState<FormState>({
    resourceId: "",
    title: "",
    bookedBy: "",
    startTime: "",
    endTime: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<{ startAt: string; endAt: string }[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/resources")
      .then((r) => r.json())
      .then((data: Resource[]) => {
        setResources(data);
        if (data.length > 0) setForm((f) => ({ ...f, resourceId: data[0].id }));
      });
  }, []);

  function set(field: keyof FormState, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuggestions([]);
    setSubmitting(true);

    const res = await fetch("/api/reservations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resourceId: form.resourceId,
        title: form.title,
        bookedBy: form.bookedBy,
        startTime: new Date(form.startTime).toISOString(),
        endTime: new Date(form.endTime).toISOString(),
      }),
    });

    setSubmitting(false);

    if (res.ok) {
      router.push("/");
      router.refresh();
    } else {
      const data = await res.json();
      setError(data.error ?? "Something went wrong.");
      setSuggestions(data.suggestions ?? []);
    }
  }

  return (
    <main className="max-w-xl mx-auto px-6 py-8">
      <div className="mb-8">
        <Link
          href="/"
          className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          ← Back
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-3">New Reservation</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 bg-white rounded-xl border border-gray-200 shadow-sm p-8">
        <Field label="Resource">
          <select
            required
            value={form.resourceId}
            onChange={(e) => set("resourceId", e.target.value)}
            className="input"
          >
            {resources.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Title">
          <input
            required
            type="text"
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
            placeholder="e.g. Team standup"
            className="input"
          />
        </Field>

        <Field label="Booked by">
          <input
            required
            type="text"
            value={form.bookedBy}
            onChange={(e) => set("bookedBy", e.target.value)}
            placeholder="Your name"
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
            {submitting ? "Booking…" : "Book"}
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 text-sm font-medium border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </main>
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
