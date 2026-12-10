"use client";

import Image from "next/image";
import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import FadeIn from "./FadeIn";
import { isVideoSrc } from "@/lib/media";

interface GalleryProps {
  images: string[];
}

export default function Gallery({ images }: GalleryProps) {
  const [selected, setSelected] = useState<number | null>(null);

  const close = useCallback(() => setSelected(null), []);
  const prev = useCallback(
    () =>
      setSelected((s) => (s !== null ? (s - 1 + images.length) % images.length : null)),
    [images.length]
  );
  const next = useCallback(
    () => setSelected((s) => (s !== null ? (s + 1) % images.length : null)),
    [images.length]
  );

  useEffect(() => {
    if (selected === null) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
    };
  }, [selected, close, prev, next]);

  return (
    <>
      <div className="columns-2 md:columns-3 gap-4 space-y-4">
        {images.map((src, i) => {
          const aspects = ["aspect-[4/3]", "aspect-[3/4]", "aspect-[1/1]", "aspect-[4/3]", "aspect-[3/2]", "aspect-[4/5]"];
          const aspect = aspects[i % aspects.length];

          return (
            <FadeIn key={i} delay={Math.min(i * 0.03, 0.5)} className="break-inside-avoid">
              <button
                onClick={() => setSelected(i)}
                className="relative w-full overflow-hidden rounded-2xl group cursor-pointer block"
              >
                <div className={`bg-bg-alt animate-pulse ${aspect}`} />
                {isVideoSrc(src) ? (
                  <>
                    <video
                      src={`${src}#t=0.1`}
                      muted
                      playsInline
                      preload="metadata"
                      aria-label={`Trip video ${i + 1}`}
                      className="object-cover absolute inset-0 w-full h-full"
                    />
                    <span className="absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden="true">
                      <span className="w-12 h-12 rounded-full bg-black/50 text-white flex items-center justify-center text-lg">&#9654;</span>
                    </span>
                  </>
                ) : (
                  <Image
                    src={src}
                    alt={`Trip photo ${i + 1}`}
                    fill
                    sizes="(max-width: 768px) 50vw, 33vw"
                    className="object-cover absolute inset-0 transition-transform duration-700 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-500" />
              </button>
            </FadeIn>
          );
        })}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {selected !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
            onClick={close}
          >
            <button
              onClick={close}
              className="absolute top-6 right-6 text-white/60 hover:text-white transition-colors z-10"
              aria-label="Close"
            >
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <button
              onClick={(e) => { e.stopPropagation(); prev(); }}
              className="absolute left-4 md:left-8 text-white/40 hover:text-white transition-colors z-10"
              aria-label="Previous"
            >
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <button
              onClick={(e) => { e.stopPropagation(); next(); }}
              className="absolute right-4 md:right-8 text-white/40 hover:text-white transition-colors z-10"
              aria-label="Next"
            >
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            <motion.div
              key={selected}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="relative w-[90vw] h-[80vh] md:w-[80vw] md:h-[85vh]"
              onClick={(e) => e.stopPropagation()}
            >
              {isVideoSrc(images[selected]) ? (
                <video
                  src={images[selected]}
                  controls
                  muted
                  playsInline
                  autoPlay
                  aria-label={`Trip video ${selected + 1}`}
                  className="absolute inset-0 w-full h-full object-contain"
                />
              ) : (
                <Image
                  src={images[selected]}
                  alt={`Trip photo ${selected + 1}`}
                  fill
                  sizes="90vw"
                  className="object-contain"
                  priority
                />
              )}
            </motion.div>

            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/50 text-sm tracking-wide font-body">
              {selected + 1} / {images.length}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
