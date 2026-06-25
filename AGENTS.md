<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->
# AGENTS.md

## Project Overview

StreamGuard QA is a video streaming QA test harness built as a portfolio project for a QA Engineer role focused on video playback, streaming reliability, and automation.

The app demonstrates how to test HLS video playback behavior using a clean Next.js dashboard, HLS.js, playback metrics, and Playwright automation.

This is **not** a video upload platform. The MVP uses predefined public HLS test streams and one intentionally invalid stream for error testing.

## Primary Goal

Build a professional QA dashboard where a user can:

* Select a predefined HLS stream
* Load the stream into a video player
* Play and pause playback
* Seek forward
* Observe live playback state and metrics
* View player errors
* View a playback event log
* Run Playwright tests against core playback behavior

The project should clearly show practical QA automation skill around video playback.

## Tech Stack

Use the following technologies:

* Next.js
* React
* TypeScript
* Tailwind CSS
* shadcn/ui
* HLS.js
* Playwright
* GitHub Actions, optional for CI

## Architecture Rules

Use the Next.js App Router.

Prefer this structure:

```text
src/
  app/
    page.tsx
  components/
    app-header.tsx
    stream-selector.tsx
    video-player.tsx
    metrics-panel.tsx
    test-controls.tsx
    event-log.tsx
  hooks/
    use-playback-metrics.ts
  lib/
    streams.ts
    types.ts
tests/
  playback.spec.ts
```

If the project does not currently use a `src/` directory, keep the existing structure unless there is a good reason to migrate.

Keep pages thin. Move reusable UI into components. Move stream data and shared types into `lib/`. Move playback metric logic into hooks when practical.

## UI Guidelines

The app should feel like a clean QA dashboard:

* Minimal
* Technical
* Professional
* Dark mode friendly
* Easy to scan
* Clear playback status badges
* Concise metric cards or metric rows

Use shadcn/ui components where appropriate:

* Card
* Button
* Select
* Badge
* Separator
* Alert
* ScrollArea
* Table or simple metric rows
* Tabs, optional
* Progress, optional

Do not over-design the app. Prioritize clarity and testability.

## Layout

Desktop layout:

* Header at top
* Main content in a two-column dashboard grid
* Left column: stream selector, video player, test controls
* Right column: metrics panel and event log

Mobile layout:

* Single-column stacked layout
* Video player near the top
* Metrics below
* Event log below metrics

## Stream Data

Use hardcoded public HLS test streams.

Include at least:

```ts
export const streams = [
  {
    id: "big-buck-bunny",
    name: "Big Buck Bunny - HLS",
    url: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
    type: "hls"
  },
  {
    id: "apple-bipbop",
    name: "Apple BipBop - HLS",
    url: "https://devstreaming-cdn.apple.com/videos/streaming/examples/bipbop_4x3/gear4/prog_index.m3u8",
    type: "hls"
  },
  {
    id: "invalid-stream",
    name: "Invalid Stream - Error Test",
    url: "https://example.com/broken-stream.m3u8",
    type: "hls"
  }
];
```

Do not add video uploads, cloud storage, encoding, user accounts, or database persistence for the MVP.

## Types

Create and use shared types.

```ts
export type StreamSource = {
  id: string;
  name: string;
  url: string;
  type: "hls";
};

export type PlaybackMetrics = {
  playbackState: "idle" | "loading" | "playing" | "paused" | "buffering" | "ended" | "error";
  startupTimeMs: number | null;
  bufferCount: number;
  totalBufferTimeMs: number;
  currentTime: number;
  duration: number;
  errorMessage: string | null;
  currentQuality: string | null;
};

export type PlaybackEvent = {
  id: string;
  type: string;
  message: string;
  timestamp: string;
};
```

## Video Player Behavior

The video player should:

* Use a standard `<video>` element
* Use HLS.js to load `.m3u8` streams
* Fall back to native HLS support when available
* Clean up the HLS.js instance when the stream changes
* Emit metrics through callbacks or shared hook state
* Handle video and HLS.js errors gracefully
* Avoid crashing the app on invalid streams

Track these video events:

* `loadstart`
* `loadedmetadata`
* `play`
* `playing`
* `pause`
* `waiting`
* `seeking`
* `seeked`
* `ended`
* `error`
* `timeupdate`

Track these HLS.js events:

* manifest parsed
* level switched
* error

## Metrics Logic

Startup time:

* Start timing when the user clicks Load Stream or Play
* Stop timing when the video first fires `playing`

Buffer count:

* Increment when the video fires `waiting`

Total buffer time:

* Start a buffer timer on `waiting`
* Stop the timer on `playing`

Playback state:

* Update state based on video events

Current time and duration:

* Update from `timeupdate` and `loadedmetadata`

Errors:

* Display a clear error message from video or HLS.js failures

Current quality:

* Use HLS.js level data when available
* Display values like `720p`, `1080p`, `Auto`, or `Unknown`

## Test Controls

Include buttons for:

* Load selected stream
* Play
* Pause
* Seek forward 10 seconds
* Seek forward 30 seconds
* Reset metrics

All important controls must have stable `data-testid` attributes for Playwright.

Required examples:

```tsx
<Button data-testid="load-stream-button">Load Stream</Button>
<Button data-testid="play-button">Play</Button>
<Button data-testid="pause-button">Pause</Button>
<Button data-testid="seek-forward-10-button">Seek +10s</Button>
<Button data-testid="seek-forward-30-button">Seek +30s</Button>
```

## Playwright Requirements

Create tests in:

```text
tests/playback.spec.ts
```

The test suite should cover:

* App loads successfully
* Stream selector is visible
* Default stream can be loaded
* Video player is visible
* Play button changes playback state
* Pause button changes playback state
* Seek forward updates current time
* Invalid stream displays an error message
* Metrics panel displays startup time
* Event log records playback events

Use stable selectors with `data-testid`.

Required selectors include:

```text
stream-selector
load-stream-button
video-player
play-button
pause-button
seek-forward-10-button
seek-forward-30-button
metrics-panel
playback-state
startup-time
buffer-count
error-message
event-log
```

Tests should prefer user-visible behavior over implementation details.

## Code Quality Rules

* Use TypeScript.
* Keep types explicit for shared data and component props.
* Avoid unnecessary dependencies.
* Do not use Redux for this MVP.
* Keep state local unless shared state is genuinely needed.
* Prefer readable code over clever code.
* Use descriptive component and variable names.
* Avoid large components when logic can be split cleanly.
* Do not hardcode test-only hacks into production UI.
* Keep the app easy to explain in a job interview.

## Non-Goals

Do not build the following for the MVP:

* User accounts
* Video uploads
* Video encoding
* Cloud storage
* Payment features
* Admin dashboard
* Complex analytics backend
* Database persistence
* Full streaming platform behavior

## README Expectations

Keep `README.md` updated with:

* Project overview
* Why this project is relevant to video streaming QA
* Tech stack
* How to run locally
* How to run Playwright tests
* Key metrics tracked
* Future improvements

## Future Improvement Ideas

Possible V2 features:

* Paste custom HLS URL
* Network throttling test mode
* Export metrics as JSON
* Visual regression snapshots
* Test report page
* Multiple browser testing
* DASH stream support
* CI test run with GitHub Actions
* Mock stream failure scenarios
* Player comparison mode

Do not build V2 features unless specifically requested.

## Resume Positioning

This project should support the following resume bullet:

Built a Next.js video streaming QA test harness using HLS.js, shadcn/ui, and Playwright to validate HLS playback startup, pause/resume, seeking, buffering behavior, error handling, and player-state metrics.
