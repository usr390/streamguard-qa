"use client";

import { useMemo, useRef, useState } from "react";
import { EventLog } from "./event-log";
import { MetricsPanel } from "./metrics-panel";
import { StreamSelector } from "./stream-selector";
import { TestControls } from "./test-controls";
import { VideoPlayer } from "./video-player";
import { usePlaybackMetrics } from "../hooks/use-playback-metrics";
import { streams } from "../lib/streams";

export function Dashboard() {
  const [selectedStreamId, setSelectedStreamId] = useState(streams[0].id);
  const [loadedStreamId, setLoadedStreamId] = useState(streams[0].id);
  const [loadToken, setLoadToken] = useState(1);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const {
    addEvent,
    events,
    metrics,
    recordVideoEvent,
    resetMetrics,
    setError,
    setQuality,
    startStartupTimer,
  } = usePlaybackMetrics();

  const loadedStream = useMemo(
    () => streams.find((stream) => stream.id === loadedStreamId) ?? streams[0],
    [loadedStreamId],
  );

  function loadStream(streamId: string) {
    const stream = streams.find((candidate) => candidate.id === streamId);

    setLoadedStreamId(streamId);
    resetMetrics();
    startStartupTimer();
    setLoadToken((currentToken) => currentToken + 1);
    addEvent("load stream", `Requested ${stream?.name ?? "selected stream"}`);
  }

  function handleSelectedStreamChange(streamId: string) {
    setSelectedStreamId(streamId);
    loadStream(streamId);
  }

  function loadSelectedStream() {
    loadStream(selectedStreamId);
  }

  async function playVideo() {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    startStartupTimer();
    addEvent("play request", "Play command sent to video element");

    try {
      await video.play();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Playback could not be started.";
      setError(message);
    }
  }

  function pauseVideo() {
    videoRef.current?.pause();
    addEvent("pause request", "Pause command sent to video element");
  }

  function seekForward(seconds: number) {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    const duration = Number.isFinite(video.duration) ? video.duration : video.currentTime + seconds;
    video.currentTime = Math.min(video.currentTime + seconds, duration);
    addEvent("seek request", `Seeked forward ${seconds} seconds`);
    recordVideoEvent("timeupdate", video);
  }

  function resetDashboardMetrics() {
    resetMetrics();
    addEvent("reset", "Metrics and event log reset");
  }

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-4 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(360px,0.9fr)] lg:px-8">
      <div className="flex min-w-0 flex-col gap-4">
        <StreamSelector
          selectedStreamId={selectedStreamId}
          streams={streams}
          onSelectedStreamIdChange={handleSelectedStreamChange}
        />
        <TestControls
          onLoadStream={loadSelectedStream}
          onPause={pauseVideo}
          onPlay={playVideo}
          onResetMetrics={resetDashboardMetrics}
          onSeekForward={seekForward}
        />
        <VideoPlayer
          loadToken={loadToken}
          stream={loadedStream}
          videoRef={videoRef}
          onError={setError}
          onHlsEvent={addEvent}
          onQualityChange={setQuality}
          onVideoEvent={recordVideoEvent}
        />
      </div>
      <aside className="flex min-w-0 flex-col gap-4">
        <MetricsPanel metrics={metrics} />
        <EventLog events={events} />
      </aside>
    </main>
  );
}
