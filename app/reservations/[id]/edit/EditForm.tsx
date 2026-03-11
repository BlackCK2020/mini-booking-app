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
  const [submitting, setSubmitting] = useState(false);

  function set(field: keyof Defaults, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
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
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white border rounded p-6">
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
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
          {error}
        </p>
      )}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 disabled:opacity-50"
        >
          {submitting ? "Saving…" : "Save changes"}
        </button>
        <Link
          href={`/reservations/${id}`}
          className="px-4 py-2 text-sm border rounded hover:bg-gray-50"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}

