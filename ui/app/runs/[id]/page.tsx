"use client";

import { useEffect, useState } from "react";

type EventItem = {
  seq: number;
  phase: string;
  message: string;
};

type PageProps = {
  params: {
    id: string;
  };
};

export default function Run({ params }: PageProps) {
  const [events, setEvents] = useState<EventItem[]>([]);

  useEffect(() => {
    const source = new EventSource(
      `http://localhost:5000/stream/${params.id}`
    );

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
  }, [params.id]);

  return (
    <div>
      <h2>Live Events</h2>

      {events.map((event) => (
        <div key={event.seq}>
          {event.phase} — {event.message}
        </div>
      ))}
    </div>
  );
}