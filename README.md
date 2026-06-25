# StreamGuard QA

StreamGuard QA is a video streaming QA test harness built with Next.js, React, TypeScript, Tailwind CSS, HLS.js, and Playwright. It demonstrates practical playback testing workflows for HLS streams without becoming a video upload or streaming platform.

## Why This Project Matters

Video streaming QA depends on more than checking whether a player appears on screen. StreamGuard QA focuses on behaviors a QA Engineer would validate during playback testing: startup, play and pause, seeking, buffering, stream errors, player state, and event logging.

## Tech Stack

- Next.js App Router
- React and TypeScript
- Tailwind CSS
- HLS.js
- Playwright

## Features

- Select from predefined public HLS test streams
- Load a stream into a standard video element
- Play, pause, and seek forward by 10 or 30 seconds
- Track playback state, startup time, buffering, current time, duration, and quality
- Display video and HLS.js errors without crashing the app
- Record recent playback and HLS events in an event log
- Run Playwright tests against stable test selectors

## Running Locally

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Running Playwright Tests

Install Playwright browsers if this is your first test run:

```bash
npx playwright install
```

Run the end-to-end suite:

```bash
npm run test:e2e
```

## Key Metrics Tracked

- Playback state: idle, loading, playing, paused, buffering, ended, or error
- Startup time from load or play request to first playing event
- Buffer event count
- Total buffering duration
- Current playback time and video duration
- Current quality from HLS level data when available
- Latest player or HLS error

## Future Improvements

- Paste a custom HLS URL
- Network throttling test mode
- Export metrics as JSON
- Visual regression snapshots
- Test report page
- Multiple browser testing
- DASH stream support
- GitHub Actions CI test run
- Mock stream failure scenarios
- Player comparison mode
