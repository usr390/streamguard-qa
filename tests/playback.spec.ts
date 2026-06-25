import { expect, type Page, test } from "@playwright/test";

async function mockMediaPlayback(page: Page) {
  await page.addInitScript(() => {
    const currentTimes = new WeakMap<HTMLMediaElement, number>();

    Object.defineProperty(HTMLMediaElement.prototype, "duration", {
      configurable: true,
      get: function getDuration() {
        return 120;
      },
    });

    Object.defineProperty(HTMLMediaElement.prototype, "currentTime", {
      configurable: true,
      get: function getCurrentTime(this: HTMLMediaElement) {
        return currentTimes.get(this) ?? 0;
      },
      set: function setCurrentTime(this: HTMLMediaElement, value: number) {
        currentTimes.set(this, Number(value));
        this.dispatchEvent(new Event("timeupdate"));
      },
    });

    HTMLMediaElement.prototype.play = function play(this: HTMLMediaElement) {
      this.dispatchEvent(new Event("play"));
      window.setTimeout(() => {
        this.dispatchEvent(new Event("playing"));
      }, 25);

      return Promise.resolve();
    };

    HTMLMediaElement.prototype.pause = function pause(this: HTMLMediaElement) {
      this.dispatchEvent(new Event("pause"));
    };
  });
}

test("app loads successfully", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "StreamGuard QA" })).toBeVisible();
  await expect(page.getByTestId("metrics-panel")).toBeVisible();
});

test("stream selector and video player are visible", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByTestId("stream-selector")).toBeVisible();
  await expect(page.getByTestId("video-player")).toBeVisible();
});

test("default stream can be loaded and records events", async ({ page }) => {
  await page.goto("/");

  await page.getByTestId("load-stream-button").click();

  await expect(page.getByTestId("playback-state")).toContainText(/loading|playing|paused|error/i);
  await expect(page.getByTestId("event-log")).toContainText("load stream");
});

test("play and pause controls update playback state", async ({ page }) => {
  await mockMediaPlayback(page);
  await page.goto("/");

  await page.getByTestId("play-button").click();
  await expect(page.getByTestId("playback-state")).toContainText("playing");

  await page.getByTestId("pause-button").click();
  await expect(page.getByTestId("playback-state")).toContainText("paused");
  await expect(page.getByTestId("event-log")).toContainText("pause request");
});

test("seek forward updates current time metric", async ({ page }) => {
  await mockMediaPlayback(page);
  await page.goto("/");

  await page.getByTestId("seek-forward-10-button").click();

  await expect(page.getByTestId("current-time")).toContainText("10.0s");
});

test("invalid stream displays an error message", async ({ page }) => {
  await page.route("**/broken-stream.m3u8", async (route) => {
    await route.abort("failed");
  });

  await page.goto("/");

  await page.getByTestId("stream-selector").selectOption("invalid-stream");

  await expect(page.getByTestId("error-message")).not.toContainText("No player errors reported.", {
    timeout: 20_000,
  });
});

test("metrics panel displays startup time", async ({ page }) => {
  await mockMediaPlayback(page);
  await page.goto("/");

  await page.getByTestId("play-button").click();

  await expect(page.getByTestId("startup-time")).toContainText(/\d+ ms/);
});

test("event log records playback events", async ({ page }) => {
  await mockMediaPlayback(page);
  await page.goto("/");

  await page.getByTestId("play-button").click();

  await expect(page.getByTestId("event-log")).toContainText("play request");
});
