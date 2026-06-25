export type StreamSource = {
  id: string;
  name: string;
  url: string;
  type: "hls";
};

export type PlaybackState =
  | "idle"
  | "loading"
  | "playing"
  | "paused"
  | "buffering"
  | "ended"
  | "error";

export type PlaybackMetrics = {
  playbackState: PlaybackState;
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
