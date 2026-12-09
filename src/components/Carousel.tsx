'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface CarouselProps {
  images: string[];
  /** Accessible description prefix for slides, e.g. "Chapter photo". */
  altPrefix?: string;
  intervalMs?: number;
}

const Carousel: React.FC<CarouselProps> = ({ images, altPrefix = 'Chapter photo', intervalMs = 5000 }) => {
  const [index, setIndex] = useState<number>(0);
  const count = images.length;

  const prev = useCallback(() => setIndex((i) => (i - 1 + count) % count), [count]);
  const next = useCallback(() => setIndex((i) => (i + 1) % count), [count]);

  // Auto-advance after each index change (manual navigation restarts the timer).
  useEffect(() => {
    if (count < 2) return;
    const timer = window.setTimeout(next, intervalMs);
    return () => window.clearTimeout(timer);
  }, [index, count, next, intervalMs]);

  if (count === 0) return null;

  return (
    <div className="relative w-full max-w-2xl mx-auto overflow-hidden shadow-lg">
      {/* image and arrows in the same container */}
      <div className="relative aspect-[3/2] w-full bg-black/20">
        <AnimatePresence mode="wait">
          <motion.img
            key={images[index]}
            src={images[index]}
            alt={`${altPrefix} ${index + 1} of ${count}`}
            className="absolute inset-0 w-full h-full object-cover"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            draggable={false}
          />
        </AnimatePresence>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white text-lg rounded-full w-10 h-10 flex items-center justify-center transition cursor-pointer"
              aria-label="Previous slide"
            >
              ←
            </button>
            <button
              type="button"
              onClick={next}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white text-lg rounded-full w-10 h-10 flex items-center justify-center transition cursor-pointer"
              aria-label="Next slide"
            >
              →
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default Carousel;
