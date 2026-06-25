import type { StreamSource } from "./types";

export const streams: StreamSource[] = [
  {
    id: "big-buck-bunny",
    name: "Big Buck Bunny - HLS",
    url: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
    type: "hls",
  },
  {
    id: "apple-bipbop",
    name: "Apple BipBop - HLS",
    url: "https://devstreaming-cdn.apple.com/videos/streaming/examples/bipbop_4x3/gear4/prog_index.m3u8",
    type: "hls",
  },
  {
    id: "invalid-stream",
    name: "Invalid Stream - Error Test",
    url: "https://example.com/broken-stream.m3u8",
    type: "hls",
  },
];
