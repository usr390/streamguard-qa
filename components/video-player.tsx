"use client";

import { useEffect, type RefObject } from "react";
import type { StreamSource } from "../lib/types";

type HlsModule = typeof import("hls.js");
type HlsInstance = InstanceType<HlsModule["default"]>;

type VideoPlayerProps = {
  loadToken: number;
  stream: StreamSource;
  videoRef: RefObject<HTMLVideoElement | null>;
  onError: (message: string) => void;
  onHlsEvent: (type: string, message: string) => void;
  onQualityChange: (quality: string) => void;
  onVideoEvent: (eventName: string, video: HTMLVideoElement) => void;
};

const videoEvents = [
  "loadstart",
  "loadedmetadata",
  "play",
  "playing",
  "pause",
  "waiting",
  "seeking",
  "seeked",
  "ended",
  "error",
  "timeupdate",
];

function getVideoErrorMessage(video: HTMLVideoElement): string {
  const code = video.error?.code;

  if (code === MediaError.MEDIA_ERR_ABORTED) {
    return "Video loading was aborted.";
  }

  if (code === MediaError.MEDIA_ERR_NETWORK) {
    return "A network error interrupted video loading.";
  }

  if (code === MediaError.MEDIA_ERR_DECODE) {
    return "The browser could not decode this stream.";
  }

  if (code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED) {
    return "The selected stream is not supported or could not be loaded.";
  }

  return "The video player reported an unknown error.";
}

export function VideoPlayer({
  loadToken,
  onError,
  onHlsEvent,
  onQualityChange,
  onVideoEvent,
  stream,
  videoRef,
}: VideoPlayerProps) {
  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    const handlers = videoEvents.map((eventName) => {
      const handler = () => {
        onVideoEvent(eventName, video);

        if (eventName === "error") {
          onError(getVideoErrorMessage(video));
        }
      };

      video.addEventListener(eventName, handler);
      return { eventName, handler };
    });

    return () => {
      handlers.forEach(({ eventName, handler }) => {
        video.removeEventListener(eventName, handler);
      });
    };
  }, [onError, onVideoEvent, videoRef]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || loadToken === 0) {
      return;
    }

    let hls: HlsInstance | null = null;
    let cancelled = false;

    video.pause();
    video.removeAttribute("src");
    video.load();
    onQualityChange("Unknown");

    async function loadStream() {
      if (!video) {
        return;
      }

      try {
        const hlsModule = await import("hls.js");
        const Hls = hlsModule.default;

        if (cancelled) {
          return;
        }

        if (Hls.isSupported()) {
          hls = new Hls({ enableWorker: true });

          hls.on(Hls.Events.MANIFEST_PARSED, () => {
            onHlsEvent("manifest parsed", `Manifest loaded for ${stream.name}`);
            onQualityChange("Auto");
          });

          hls.on(Hls.Events.LEVEL_SWITCHED, (_event, data) => {
            const level = hls?.levels[data.level];
            const quality = level?.height ? `${level.height}p` : "Auto";
            onQualityChange(quality);
            onHlsEvent("level switched", `Quality switched to ${quality}`);
          });

          hls.on(Hls.Events.ERROR, (_event, data) => {
            const message = data?.details
              ? `HLS error: ${data.details}`
              : "HLS.js reported a stream error.";
            onHlsEvent("hls error", message);

            if (data?.fatal) {
              onError(message);
            }
          });

          hls.attachMedia(video);
          hls.loadSource(stream.url);
          onHlsEvent("hls attach", `HLS.js attached for ${stream.name}`);

          return;
        }

        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = stream.url;
          onHlsEvent("native hls", `Native HLS attached for ${stream.name}`);
          onQualityChange("Auto");
          return;
        }

        onError("This browser does not support HLS playback.");
      } catch {
        onError("HLS.js could not be loaded. Run npm install before testing playback.");
      }
    }

    loadStream();

    return () => {
      cancelled = true;
      hls?.destroy();
    };
  }, [loadToken, onError, onHlsEvent, onQualityChange, stream, videoRef]);

  return (
    <section className="rounded-lg border border-slate-800 bg-slate-900 p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white">Video Player</h2>
          <p className="mt-1 text-xs text-slate-400">{stream.name}</p>
        </div>
      </div>
      <video
        className="aspect-video w-full rounded-md border border-slate-800 bg-black"
        controls
        data-testid="video-player"
        playsInline
        preload="metadata"
        ref={videoRef}
      />
    </section>
  );
}
