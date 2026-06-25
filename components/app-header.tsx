export function AppHeader() {
  return (
    <header className="border-b border-slate-800 bg-slate-950/95">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300">
            Video Streaming QA
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-white">
            StreamGuard QA
          </h1>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-medium text-slate-300">
          <span className="rounded border border-slate-700 px-2.5 py-1">HLS.js</span>
          <span className="rounded border border-slate-700 px-2.5 py-1">Playback Metrics</span>
          <span className="rounded border border-slate-700 px-2.5 py-1">Playwright Ready</span>
        </div>
      </div>
    </header>
  );
}
