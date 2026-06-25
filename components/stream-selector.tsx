"use client";

import type { StreamSource } from "../lib/types";

type StreamSelectorProps = {
  streams: StreamSource[];
  selectedStreamId: string;
  onSelectedStreamIdChange: (streamId: string) => void;
};

export function StreamSelector({
  streams,
  selectedStreamId,
  onSelectedStreamIdChange,
}: StreamSelectorProps) {
  const selectedStream = streams.find((stream) => stream.id === selectedStreamId);

  return (
    <section className="rounded-lg border border-slate-800 bg-slate-900 p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white">Stream Source</h2>
          <p className="mt-1 text-xs text-slate-400">Predefined HLS fixtures for repeatable checks.</p>
        </div>
        <span className="rounded bg-cyan-400/10 px-2 py-1 text-xs font-semibold text-cyan-200">
          HLS
        </span>
      </div>
      <label className="text-xs font-medium text-slate-300" htmlFor="stream-selector">
        Selected stream
      </label>
      <select
        className="mt-2 h-11 w-full rounded-md border border-slate-700 bg-slate-950 px-3 text-sm text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
        data-testid="stream-selector"
        id="stream-selector"
        value={selectedStreamId}
        onChange={(event) => onSelectedStreamIdChange(event.target.value)}
      >
        {streams.map((stream) => (
          <option key={stream.id} value={stream.id}>
            {stream.name}
          </option>
        ))}
      </select>
      <p className="mt-3 break-all text-xs leading-5 text-slate-400">
        {selectedStream?.url}
      </p>
    </section>
  );
}
