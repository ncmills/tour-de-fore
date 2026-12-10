// Gallery entries may be photos or short clips. next/image cannot optimize
// video files (the optimizer returns 400), so callers render videos natively.
export function isVideoSrc(src: string): boolean {
  return /\.(mp4|mov|webm|m4v)(?:[?#].*)?$/i.test(src);
}
