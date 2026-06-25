import type { PlaybackEvent } from "../lib/types";

type EventLogProps = {
  events: PlaybackEvent[];
};

export function EventLog({ events }: EventLogProps) {
  return (
    <section className="rounded-lg border border-slate-800 bg-slate-900 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">Event Log</h2>
        <span className="font-mono text-xs text-slate-500">{events.length}</span>
      </div>
      <div
        className="max-h-[360px] min-h-[220px] overflow-y-auto rounded-md border border-slate-800 bg-slate-950"
        data-testid="event-log"
      >
        {events.length === 0 ? (
          <p className="p-4 text-sm text-slate-500">No playback events recorded yet.</p>
        ) : (
          <ol className="divide-y divide-slate-800">
            {events.map((event) => (
              <li className="grid grid-cols-[72px_96px_1fr] gap-3 px-3 py-2 text-xs" key={event.id}>
                <time className="font-mono text-slate-500">{event.timestamp}</time>
                <span className="truncate font-semibold text-cyan-200">{event.type}</span>
                <span className="text-slate-300">{event.message}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
