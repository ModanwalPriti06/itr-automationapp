"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:5000";

type EventItem = {
  seq: number;
  phase: string;
  level?: string;
  message: string;
  createdAt?: string;
};

type Job = {
  jobId: string;
  panMasked: string;
  status: string;
  phase: string;
  result?: {
    userId?: string;
    password?: string;
  };
  updatedAt?: string;
};

export default function RunPage() {
  const params = useParams();
  const jobId = params?.id ?? "";
  const [events, setEvents] = useState<EventItem[]>([]);
  const [job, setJob] = useState<Job | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!jobId) return;

    fetch(`${BACKEND_URL}/jobs/${jobId}`, {
      cache: "no-store",
    })
      .then((res) => {
        if (!res.ok) throw new Error("Unable to load run details");
        return res.json();
      })
      .then(setJob)
      .catch((err) => setError(err.message));
  }, [jobId]);

  useEffect(() => {
    if (!jobId) return;

    const source = new EventSource(`${BACKEND_URL}/stream/${jobId}`);

    source.onmessage = (e) => {
      const event: EventItem = JSON.parse(e.data);
      setEvents((prev) => [...prev, event]);
    };

    source.onerror = () => {
      source.close();
    };

    return () => {
      source.close();
    };
  }, [jobId]);

  return (
    <main className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Run details</h1>
          <p className="text-slate-600">Live event stream for job {jobId}</p>
        </div>
        <Link href="/" className="text-sm text-blue-600 hover:underline">
          Back to dashboard
        </Link>
      </div>

      {error ? <p className="text-red-600">{error}</p> : null}

      {job ? (
        <div className="rounded-xl border border-slate-200 p-5 bg-slate-50">
          <p className="text-sm text-slate-500">PAN: {job.panMasked}</p>
          <p>Status: <strong>{job.status}</strong></p>
          <p>Phase: <strong>{job.phase}</strong></p>
          {job.result ? (
            <div className="mt-3 text-sm text-slate-700">
              <p className="font-semibold">Generated credentials</p>
              <p>User ID: {job.result.userId}</p>
              <p>Password: {job.result.password}</p>
            </div>
          ) : null}
        </div>
      ) : (
        <p className="text-slate-600">Loading run details…</p>
      )}

      <section className="rounded-xl border border-slate-200 p-5">
        <h2 className="text-2xl font-semibold mb-4">Live Events</h2>
        {events.length === 0 ? (
          <p className="text-slate-600">Waiting for live automation events…</p>
        ) : (
          <div className="space-y-3">
            {events.map((event) => (
              <div key={`${event.seq}-${event.phase}-${event.createdAt ?? ""}`} className="rounded-lg bg-white p-4 shadow-sm">
                <div className="text-sm text-slate-500">{event.level ?? "INFO"} • seq {event.seq}</div>
                <div className="font-medium">{event.phase}</div>
                <div className="text-slate-700">{event.message}</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
