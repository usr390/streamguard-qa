"use client";

import { useCallback, useRef, useState } from "react";
import type { PlaybackEvent, PlaybackMetrics, PlaybackState } from "../lib/types";

const initialMetrics: PlaybackMetrics = {
  playbackState: "idle",
  startupTimeMs: null,
  bufferCount: 0,
  totalBufferTimeMs: 0,
  currentTime: 0,
  duration: 0,
  errorMessage: null,
  currentQuality: "Unknown",
};

const stateByEvent: Partial<Record<string, PlaybackState>> = {
  loadstart: "loading",
  play: "loading",
  playing: "playing",
  pause: "paused",
  waiting: "buffering",
  ended: "ended",
  error: "error",
};

function formatTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function usePlaybackMetrics() {
  const [metrics, setMetrics] = useState<PlaybackMetrics>(initialMetrics);
  const [events, setEvents] = useState<PlaybackEvent[]>([]);
  const startupStartedAt = useRef<number | null>(null);
  const bufferStartedAt = useRef<number | null>(null);
  const eventSequence = useRef(0);

  const addEvent = useCallback((type: string, message: string) => {
    eventSequence.current += 1;
    const event: PlaybackEvent = {
      id: `${Date.now()}-${eventSequence.current}`,
      type,
      message,
      timestamp: formatTime(),
    };

    setEvents((currentEvents) => [event, ...currentEvents].slice(0, 40));
  }, []);

  const startStartupTimer = useCallback(() => {
    startupStartedAt.current = performance.now();
    setMetrics((currentMetrics) => ({
      ...currentMetrics,
      playbackState: "loading",
      startupTimeMs: null,
      errorMessage: null,
    }));
  }, []);

  const resetMetrics = useCallback(() => {
    startupStartedAt.current = null;
    bufferStartedAt.current = null;
    eventSequence.current = 0;
    setMetrics(initialMetrics);
    setEvents([]);
  }, []);

  const setError = useCallback(
    (message: string) => {
      startupStartedAt.current = null;
      bufferStartedAt.current = null;
      setMetrics((currentMetrics) => ({
        ...currentMetrics,
        playbackState: "error",
        errorMessage: message,
      }));
      addEvent("error", message);
    },
    [addEvent],
  );

  const setQuality = useCallback((quality: string) => {
    setMetrics((currentMetrics) => ({
      ...currentMetrics,
      currentQuality: quality,
    }));
  }, []);

  const recordVideoEvent = useCallback(
    (eventName: string, video?: HTMLVideoElement | null) => {
      const currentTime = video?.currentTime ?? 0;
      const duration = Number.isFinite(video?.duration) ? video?.duration ?? 0 : 0;

      setMetrics((currentMetrics) => {
        const nextMetrics: PlaybackMetrics = {
          ...currentMetrics,
          currentTime,
          duration,
          errorMessage:
            eventName === "loadstart" ? null : currentMetrics.errorMessage,
        };

        const nextState = stateByEvent[eventName];
        if (nextState) {
          nextMetrics.playbackState = nextState;
        }

        if (eventName === "waiting" && bufferStartedAt.current === null) {
          bufferStartedAt.current = performance.now();
          nextMetrics.bufferCount += 1;
        }

        if (eventName === "playing") {
          if (startupStartedAt.current !== null && nextMetrics.startupTimeMs === null) {
            nextMetrics.startupTimeMs = Math.round(performance.now() - startupStartedAt.current);
            startupStartedAt.current = null;
          }

          if (bufferStartedAt.current !== null) {
            nextMetrics.totalBufferTimeMs += Math.round(performance.now() - bufferStartedAt.current);
            bufferStartedAt.current = null;
          }
        }

        return nextMetrics;
      });

      const message =
        eventName === "timeupdate"
          ? `Playback time ${currentTime.toFixed(1)}s`
          : `Video event: ${eventName}`;
      addEvent(eventName, message);
    },
    [addEvent],
  );

  return {
    metrics,
    events,
    addEvent,
    recordVideoEvent,
    resetMetrics,
    setError,
    setQuality,
    startStartupTimer,
  };
}
