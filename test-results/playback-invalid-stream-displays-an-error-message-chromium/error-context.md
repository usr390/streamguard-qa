# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: playback.spec.ts >> invalid stream displays an error message
- Location: tests\playback.spec.ts:84:5

# Error details

```
Error: expect(locator).not.toContainText(expected) failed

Locator: getByTestId('error-message')
Expected substring: not "No player errors reported."
Received string: "No player errors reported."
Timeout: 20000ms

Call log:
  - Expect "not toContainText" with timeout 20000ms
  - waiting for getByTestId('error-message')
    43 × locator resolved to <p data-testid="error-message" class="mt-2 min-h-5 text-sm text-rose-100">No player errors reported.</p>
       - unexpected value "No player errors reported."

```

```yaml
- paragraph: No player errors reported.
```

# Test source

```ts
  1   | import { expect, type Page, test } from "@playwright/test";
  2   | 
  3   | async function mockMediaPlayback(page: Page) {
  4   |   await page.addInitScript(() => {
  5   |     const currentTimes = new WeakMap<HTMLMediaElement, number>();
  6   | 
  7   |     Object.defineProperty(HTMLMediaElement.prototype, "duration", {
  8   |       configurable: true,
  9   |       get: function getDuration() {
  10  |         return 120;
  11  |       },
  12  |     });
  13  | 
  14  |     Object.defineProperty(HTMLMediaElement.prototype, "currentTime", {
  15  |       configurable: true,
  16  |       get: function getCurrentTime(this: HTMLMediaElement) {
  17  |         return currentTimes.get(this) ?? 0;
  18  |       },
  19  |       set: function setCurrentTime(this: HTMLMediaElement, value: number) {
  20  |         currentTimes.set(this, Number(value));
  21  |         this.dispatchEvent(new Event("timeupdate"));
  22  |       },
  23  |     });
  24  | 
  25  |     HTMLMediaElement.prototype.play = function play(this: HTMLMediaElement) {
  26  |       this.dispatchEvent(new Event("play"));
  27  |       window.setTimeout(() => {
  28  |         this.dispatchEvent(new Event("playing"));
  29  |       }, 25);
  30  | 
  31  |       return Promise.resolve();
  32  |     };
  33  | 
  34  |     HTMLMediaElement.prototype.pause = function pause(this: HTMLMediaElement) {
  35  |       this.dispatchEvent(new Event("pause"));
  36  |     };
  37  |   });
  38  | }
  39  | 
  40  | test("app loads successfully", async ({ page }) => {
  41  |   await page.goto("/");
  42  | 
  43  |   await expect(page.getByRole("heading", { name: "StreamGuard QA" })).toBeVisible();
  44  |   await expect(page.getByTestId("metrics-panel")).toBeVisible();
  45  | });
  46  | 
  47  | test("stream selector and video player are visible", async ({ page }) => {
  48  |   await page.goto("/");
  49  | 
  50  |   await expect(page.getByTestId("stream-selector")).toBeVisible();
  51  |   await expect(page.getByTestId("video-player")).toBeVisible();
  52  | });
  53  | 
  54  | test("default stream can be loaded and records events", async ({ page }) => {
  55  |   await page.goto("/");
  56  | 
  57  |   await page.getByTestId("load-stream-button").click();
  58  | 
  59  |   await expect(page.getByTestId("playback-state")).toContainText(/loading|playing|paused|error/i);
  60  |   await expect(page.getByTestId("event-log")).toContainText("load stream");
  61  | });
  62  | 
  63  | test("play and pause controls update playback state", async ({ page }) => {
  64  |   await mockMediaPlayback(page);
  65  |   await page.goto("/");
  66  | 
  67  |   await page.getByTestId("play-button").click();
  68  |   await expect(page.getByTestId("playback-state")).toContainText("playing");
  69  | 
  70  |   await page.getByTestId("pause-button").click();
  71  |   await expect(page.getByTestId("playback-state")).toContainText("paused");
  72  |   await expect(page.getByTestId("event-log")).toContainText("pause request");
  73  | });
  74  | 
  75  | test("seek forward updates current time metric", async ({ page }) => {
  76  |   await mockMediaPlayback(page);
  77  |   await page.goto("/");
  78  | 
  79  |   await page.getByTestId("seek-forward-10-button").click();
  80  | 
  81  |   await expect(page.getByTestId("current-time")).toContainText("10.0s");
  82  | });
  83  | 
  84  | test("invalid stream displays an error message", async ({ page }) => {
  85  |   await page.route("**/broken-stream.m3u8", async (route) => {
  86  |     await route.abort("failed");
  87  |   });
  88  | 
  89  |   await page.goto("/");
  90  | 
  91  |   await page.getByTestId("stream-selector").selectOption("invalid-stream");
  92  | 
> 93  |   await expect(page.getByTestId("error-message")).not.toContainText("No player errors reported.", {
      |                                                       ^ Error: expect(locator).not.toContainText(expected) failed
  94  |     timeout: 20_000,
  95  |   });
  96  | });
  97  | 
  98  | test("metrics panel displays startup time", async ({ page }) => {
  99  |   await mockMediaPlayback(page);
  100 |   await page.goto("/");
  101 | 
  102 |   await page.getByTestId("play-button").click();
  103 | 
  104 |   await expect(page.getByTestId("startup-time")).toContainText(/\d+ ms/);
  105 | });
  106 | 
  107 | test("event log records playback events", async ({ page }) => {
  108 |   await mockMediaPlayback(page);
  109 |   await page.goto("/");
  110 | 
  111 |   await page.getByTestId("play-button").click();
  112 | 
  113 |   await expect(page.getByTestId("event-log")).toContainText("play request");
  114 | });
  115 | 
```