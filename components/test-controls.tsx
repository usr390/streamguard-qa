"use client";

type TestControlsProps = {
  onLoadStream: () => void;
  onPause: () => void;
  onPlay: () => void;
  onResetMetrics: () => void;
  onSeekForward: (seconds: number) => void;
};

const buttonClassName =
  "h-10 rounded-md border border-slate-700 bg-slate-800 px-3 text-sm font-semibold text-slate-100 transition hover:border-cyan-400 hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-400/30";

export function TestControls({
  onLoadStream,
  onPause,
  onPlay,
  onResetMetrics,
  onSeekForward,
}: TestControlsProps) {
  return (
    <section className="rounded-lg border border-slate-800 bg-slate-900 p-4">
      <div className="mb-3">
        <h2 className="text-sm font-semibold text-white">Test Controls</h2>
        <p className="mt-1 text-xs text-slate-400">Stable actions for manual and automated playback checks.</p>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <button className={buttonClassName} data-testid="load-stream-button" onClick={onLoadStream}>
          Load Stream
        </button>
        <button className={buttonClassName} data-testid="play-button" onClick={onPlay}>
          Play
        </button>
        <button className={buttonClassName} data-testid="pause-button" onClick={onPause}>
          Pause
        </button>
        <button
          className={buttonClassName}
          data-testid="seek-forward-10-button"
          onClick={() => onSeekForward(10)}
        >
          Seek +10s
        </button>
        <button
          className={buttonClassName}
          data-testid="seek-forward-30-button"
          onClick={() => onSeekForward(30)}
        >
          Seek +30s
        </button>
        <button className={buttonClassName} data-testid="reset-metrics-button" onClick={onResetMetrics}>
          Reset Metrics
        </button>
      </div>
    </section>
  );
}
