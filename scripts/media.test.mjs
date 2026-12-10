// Gallery video detection: mp4 entries must not reach next/image.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// No typescript package needed: strip the two type annotations and eval.
const code = readFileSync(new URL("../src/lib/media.ts", import.meta.url), "utf8")
  .replace("export function isVideoSrc(src: string): boolean", "function isVideoSrc(src)");
const isVideoSrc = new Function(`${code}; return isVideoSrc;`)();

test("videos detected", () => {
  assert.equal(isVideoSrc("/photos/2024/IMG_0237.mp4"), true);
  assert.equal(isVideoSrc("/photos/2024/a.MOV"), true);
  assert.equal(isVideoSrc("/photos/2024/a.mp4?x=1"), true);
});
test("photos not videos", () => {
  assert.equal(isVideoSrc("/photos/2024/a.jpg"), false);
  assert.equal(isVideoSrc("https://golf-pass.brightspotcdn.com/dims4/x/?url=a.jpg"), false);
});
