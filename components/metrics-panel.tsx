import type { PlaybackMetrics } from "../lib/types";

type MetricsPanelProps = {
  metrics: PlaybackMetrics;
};

const stateClassNames: Record<PlaybackMetrics["playbackState"], string> = {
  idle: "border-slate-600 bg-slate-800 text-slate-200",
  loading: "border-cyan-400/60 bg-cyan-400/10 text-cyan-100",
  playing: "border-emerald-400/60 bg-emerald-400/10 text-emerald-100",
  paused: "border-amber-400/60 bg-amber-400/10 text-amber-100",
  buffering: "border-orange-400/60 bg-orange-400/10 text-orange-100",
  ended: "border-violet-400/60 bg-violet-400/10 text-violet-100",
  error: "border-rose-400/60 bg-rose-400/10 text-rose-100",
};

function formatSeconds(value: number): string {
  return `${value.toFixed(1)}s`;
}

function formatMs(value: number | null): string {
  return value === null ? "Not captured" : `${value} ms`;
}

export function MetricsPanel({ metrics }: MetricsPanelProps) {
  const rows = [
    {
      label: "Startup Time",
      value: formatMs(metrics.startupTimeMs),
      testId: "startup-time",
    },
    {
      label: "Buffer Events",
      value: String(metrics.bufferCount),
      testId: "buffer-count",
    },
    {
      label: "Total Buffer Time",
      value: `${metrics.totalBufferTimeMs} ms`,
    },
    {
      label: "Current Time",
      value: formatSeconds(metrics.currentTime),
      testId: "current-time",
    },
    {
      label: "Duration",
      value: metrics.duration > 0 ? formatSeconds(metrics.duration) : "Unknown",
    },
    {
      label: "Current Quality",
      value: metrics.currentQuality ?? "Unknown",
    },
  ];

  return (
    <section className="rounded-lg border border-slate-800 bg-slate-900 p-4" data-testid="metrics-panel">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-white">Playback Metrics</h2>
        <span
          className={`rounded border px-2.5 py-1 text-xs font-semibold uppercase ${stateClassNames[metrics.playbackState]}`}
          data-testid="playback-state"
        >
          {metrics.playbackState}
        </span>
      </div>
      <div className="divide-y divide-slate-800">
        {rows.map((row) => (
          <div className="flex items-center justify-between gap-4 py-3" key={row.label}>
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">{row.label}</span>
            <span className="text-right font-mono text-sm text-slate-100" data-testid={row.testId}>
              {row.value}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-md border border-slate-800 bg-slate-950 p-3">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Latest Error</p>
        <p className="mt-2 min-h-5 text-sm text-rose-100" data-testid="error-message">
          {metrics.errorMessage ?? "No player errors reported."}
        </p>
      </div>
    </section>
  );
}
